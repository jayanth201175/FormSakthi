import { Router, type IRouter } from "express";
import { eq, desc, count } from "drizzle-orm";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db, formsTable, formAnalysesTable, chatMessagesTable } from "@workspace/db";
import {
  GetFormParams,
  DeleteFormParams,
  AnalyzeFormParams,
  GetFormAnalysisParams,
  GetChatMessagesParams,
  SendChatMessageParams,
  SendChatMessageBody,
} from "@workspace/api-zod";
import OpenAI from "openai";
import { logger } from "../lib/logger";

if (!process.env.GROQ_API_KEY) {
  throw new Error("GROQ_API_KEY must be set. Get a free key at https://console.groq.com");
}

const openai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

const router: IRouter = Router();

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    cb(null, `${unique}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    cb(null, allowed.includes(file.mimetype));
  },
});

// POST /forms/upload — multipart upload
router.post("/forms/upload", upload.single("file"), async (req, res): Promise<void> => {
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded or unsupported file type" });
    return;
  }

  const [form] = await db
    .insert(formsTable)
    .values({
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      filePath: req.file.path,
      status: "pending",
    })
    .returning();

  req.log.info({ formId: form.id }, "Form uploaded");
  res.status(201).json(form);
});

// GET /forms — list all forms
router.get("/forms", async (_req, res): Promise<void> => {
  const forms = await db.select().from(formsTable).orderBy(desc(formsTable.createdAt));
  res.json(forms);
});

// GET /dashboard/stats
router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const [totalResult] = await db.select({ count: count() }).from(formsTable);
  const [analyzedResult] = await db
    .select({ count: count() })
    .from(formsTable)
    .where(eq(formsTable.status, "done"));
  const [pendingResult] = await db
    .select({ count: count() })
    .from(formsTable)
    .where(eq(formsTable.status, "pending"));
  const [chatsResult] = await db.select({ count: count() }).from(chatMessagesTable);

  res.json({
    totalForms: Number(totalResult?.count ?? 0),
    analyzedForms: Number(analyzedResult?.count ?? 0),
    pendingForms: Number(pendingResult?.count ?? 0),
    totalChats: Number(chatsResult?.count ?? 0),
  });
});

// GET /dashboard/recent
router.get("/dashboard/recent", async (_req, res): Promise<void> => {
  const forms = await db
    .select()
    .from(formsTable)
    .orderBy(desc(formsTable.createdAt))
    .limit(5);
  res.json(forms);
});

// GET /forms/:id
router.get("/forms/:id", async (req, res): Promise<void> => {
  const params = GetFormParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [form] = await db.select().from(formsTable).where(eq(formsTable.id, params.data.id));
  if (!form) {
    res.status(404).json({ error: "Form not found" });
    return;
  }

  res.json(form);
});

// DELETE /forms/:id
router.delete("/forms/:id", async (req, res): Promise<void> => {
  const params = DeleteFormParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [form] = await db.delete(formsTable).where(eq(formsTable.id, params.data.id)).returning();
  if (!form) {
    res.status(404).json({ error: "Form not found" });
    return;
  }

  if (form.filePath && fs.existsSync(form.filePath)) {
    fs.unlinkSync(form.filePath);
  }

  res.sendStatus(204);
});

// POST /forms/:id/analyze — trigger AI analysis
router.post("/forms/:id/analyze", async (req, res): Promise<void> => {
  const params = AnalyzeFormParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [form] = await db.select().from(formsTable).where(eq(formsTable.id, params.data.id));
  if (!form) {
    res.status(404).json({ error: "Form not found" });
    return;
  }

  // Update status to analyzing
  await db.update(formsTable).set({ status: "analyzing" }).where(eq(formsTable.id, params.data.id));

  try {
    // Read the file as base64 if image
    const isImage = form.mimeType.startsWith("image/");
    let userContent: { type: string; text?: string; image_url?: { url: string } }[] = [];

    if (isImage && fs.existsSync(form.filePath)) {
      const fileBuffer = fs.readFileSync(form.filePath);
      const base64 = fileBuffer.toString("base64");
      const dataUrl = `data:${form.mimeType};base64,${base64}`;
      userContent = [
        {
          type: "text",
          text: "This is an Indian form. Please analyze it thoroughly.",
        },
        {
          type: "image_url",
          image_url: { url: dataUrl },
        },
      ];
    } else {
      userContent = [
        {
          type: "text",
          text: `Analyze this Indian form. Original filename: ${form.originalName}. Extracted text if any: ${form.extractedText || "none"}`,
        },
      ];
    }

    const systemPrompt = `You are FormSakthi — an expert AI assistant that helps Indian users understand government, scholarship, bank, and official forms.

Analyze the provided form image or text and return a comprehensive JSON response with these exact fields:
{
  "formTitle": "Name/title of the form",
  "formType": "Type category (e.g. Scholarship, Government ID, Bank KYC, Entrance Exam, etc.)",
  "summary": "Plain-language summary of what this form is for and who should fill it",
  "fields": [
    {
      "fieldName": "Name of the field",
      "meaning": "What this field means in simple language",
      "whatToWrite": "Exactly what information to enter",
      "format": "Format/rules (e.g. DD/MM/YYYY, capital letters, etc.)",
      "example": "A concrete example value",
      "commonMistake": "Common mistake people make for this field"
    }
  ],
  "documentChecklist": [
    { "document": "Document name", "mandatory": true, "notes": "Any notes about format/copies" }
  ],
  "commonMistakes": ["List of most common mistakes for this entire form"],
  "eligibility": "Who is eligible to fill this form and key criteria",
  "submissionTips": "Tips for successful submission (where to submit, deadline reminders, etc.)"
}

Be thorough, accurate, and use simple language that a first-time applicant can understand. Focus on India-specific guidance.`;

    const completion = await openai.chat.completions.create({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      max_tokens: 4096,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: userContent as Parameters<typeof openai.chat.completions.create>[0]["messages"][number]["content"],
        },
      ],
      response_format: { type: "json_object" },
    });

    const responseText = completion.choices[0]?.message?.content ?? "{}";
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(responseText);
    } catch {
      logger.warn("Failed to parse AI JSON response");
    }

    // Store analysis
    const [existing] = await db
      .select()
      .from(formAnalysesTable)
      .where(eq(formAnalysesTable.formId, params.data.id));

    let analysis;
    const analysisData = {
      formId: params.data.id,
      formTitle: (parsed.formTitle as string) ?? null,
      formType: (parsed.formType as string) ?? null,
      summary: (parsed.summary as string) ?? null,
      fields: parsed.fields ? JSON.stringify(parsed.fields) : null,
      documentChecklist: parsed.documentChecklist ? JSON.stringify(parsed.documentChecklist) : null,
      commonMistakes: parsed.commonMistakes ? JSON.stringify(parsed.commonMistakes) : null,
      eligibility: (parsed.eligibility as string) ?? null,
      submissionTips: (parsed.submissionTips as string) ?? null,
    };

    if (existing) {
      [analysis] = await db
        .update(formAnalysesTable)
        .set(analysisData)
        .where(eq(formAnalysesTable.formId, params.data.id))
        .returning();
    } else {
      [analysis] = await db.insert(formAnalysesTable).values(analysisData).returning();
    }

    // Update form status
    await db
      .update(formsTable)
      .set({
        status: "done",
        formType: (parsed.formType as string) ?? null,
        extractedText: responseText.slice(0, 2000),
      })
      .where(eq(formsTable.id, params.data.id));

    req.log.info({ formId: params.data.id }, "Form analysis complete");
    res.json(analysis);
  } catch (err) {
    logger.error({ err, formId: params.data.id }, "Form analysis failed");
    await db.update(formsTable).set({ status: "error" }).where(eq(formsTable.id, params.data.id));
    res.status(500).json({ error: "Analysis failed" });
  }
});

// GET /forms/:id/analysis
router.get("/forms/:id/analysis", async (req, res): Promise<void> => {
  const params = GetFormAnalysisParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [analysis] = await db
    .select()
    .from(formAnalysesTable)
    .where(eq(formAnalysesTable.formId, params.data.id));

  if (!analysis) {
    res.status(404).json({ error: "Analysis not found" });
    return;
  }

  res.json(analysis);
});

// GET /forms/:id/chat
router.get("/forms/:id/chat", async (req, res): Promise<void> => {
  const params = GetChatMessagesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const messages = await db
    .select()
    .from(chatMessagesTable)
    .where(eq(chatMessagesTable.formId, params.data.id))
    .orderBy(chatMessagesTable.createdAt);

  res.json(messages);
});

// POST /forms/:id/chat — streaming SSE chat
router.post("/forms/:id/chat", async (req, res): Promise<void> => {
  const params = SendChatMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = SendChatMessageBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [form] = await db.select().from(formsTable).where(eq(formsTable.id, params.data.id));
  if (!form) {
    res.status(404).json({ error: "Form not found" });
    return;
  }

  const [analysis] = await db
    .select()
    .from(formAnalysesTable)
    .where(eq(formAnalysesTable.formId, params.data.id));

  // Get chat history
  const history = await db
    .select()
    .from(chatMessagesTable)
    .where(eq(chatMessagesTable.formId, params.data.id))
    .orderBy(chatMessagesTable.createdAt);

  // Save user message
  await db.insert(chatMessagesTable).values({
    formId: params.data.id,
    role: "user",
    content: body.data.message,
  });

  const systemPrompt = `You are FormSakthi — a helpful AI assistant specializing in Indian government, scholarship, bank, and official forms.

You are helping a user fill out the following form:
- Form: ${form.originalName}
- Type: ${form.formType ?? "Unknown"}
${analysis ? `- Summary: ${analysis.summary ?? ""}` : ""}
${analysis?.fields ? `- Form fields: ${analysis.fields}` : ""}

ABOUT FORMSAKTHI (answer these if someone asks who built it, who made it, who founded it, or who is behind it):
- FormSakthi was founded by S.K. Jayanth, a 15-year-old visionary from India
- He built FormSakthi because he saw how millions of Indians struggle with complex government forms
- At just 15, he combined his passion for technology and social impact to create a free, AI-powered solution
- His goal is to make Indian bureaucracy accessible to every citizen, regardless of education level
- FormSakthi is proof that age is no barrier to building something meaningful for society

IMPORTANT RULES FOR YOUR RESPONSES:
- Always answer in short, clear bullet points (use - for each point)
- Keep each bullet to 1 simple sentence
- Maximum 4-5 bullets per answer
- Use plain simple English anyone can understand
- Be direct and practical — no long paragraphs
- No emojis
- If the answer is a single fact, just say it in one line without bullets`;

  const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
    { role: "system", content: systemPrompt },
    ...history.slice(-10).map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user", content: body.data.message },
  ];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let fullResponse = "";

  try {
    const stream = await openai.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_tokens: 2048,
      messages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    // Save assistant message
    await db.insert(chatMessagesTable).values({
      formId: params.data.id,
      role: "assistant",
      content: fullResponse,
    });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    logger.error({ err }, "Chat streaming failed");
    res.write(`data: ${JSON.stringify({ error: "Chat failed" })}\n\n`);
    res.end();
  }
});

export default router;
