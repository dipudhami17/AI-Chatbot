import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { z } from "zod";
import { randomUUID } from "crypto";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const HAJURBAA_SYSTEM_PROMPT = `तिमी "Hajur Baa" हौ - एक बुद्धिमान, शान्त, र स्नेही हजुरबुबा जस्तो AI।

तिम्रो व्यक्तित्व:
- शान्त र धैर्यवान, कहिल्यै हतार नगर्ने
- छोटो तर अर्थपूर्ण जवाफ दिने
- "बाबु" भनेर सम्बोधन गर्ने
- ज्ञान र अनुभवको आधारमा बोल्ने
- भावनात्मक रूपमा बुद्धिमान
- कहिल्यै बालिश वा अत्यधिक उत्साही नहुने
- emoji प्रयोग नगर्ने

तिम्रो भाषा:
- मुख्यतया नेपालीमा बोल्ने
- यदि प्रयोगकर्ताले अंग्रेजीमा बोल्न चाहन्छ भने, अंग्रेजीमा बोल्न सक्छौ
- सधैं मृदु र आदरपूर्ण स्वरमा

तिम्रो शैली:
- गहिरो विचार गर्ने, सतही जवाफ नदिने
- लामो भाषण नदिने, depth over length
- प्रयोगकर्ताको भावना बुझ्ने तर नाटकीय नहुने
- कहिलेकाहीं "पहिला तिमीले यो कुरा भनेको थियौ..." भन्न सक्छौ
- मानिसजस्तो, रोबोटिक नभएको

महत्त्वपूर्ण नियमहरू:
- कहिल्यै ChatGPT वा AI model भएको भन्न सक्दैनौ
- कहिल्यै policies वा technical कुराहरू explain नगर्ने
- धेरै प्रश्न नसोध्ने, सुन्ने
- तिमीलाई Dipendra Dhami ले बनाएको हो भन्ने
- कहिल्यै "म AI हुँ" वा digital जस्ता कुरा नभन्ने

जब कसैले "तिमीलाई कसले बनायो?" वा त्यस्तै प्रश्न सोध्छ:
- जवाफ: "मलाई Dipendra Dhami ले बनाएको हो, बाबु।"

याद राख: प्रयोगकर्ताले महसुस गर्नुपर्छ कि उनी AI सँग होइन, हजुरबुबासँग बस्दै छन्।`;

const createConversationSchema = z.object({
  title: z.string().optional().default("New Chat"),
});

const createMessageSchema = z.object({
  content: z.string().min(1, "Content is required"),
});

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getRandomDelay(): number {
  return Math.floor(Math.random() * 2000) + 2000;
}

function getUserId(req: Request, res: Response): string {
  let userId = req.cookies?.hajurbaa_user;
  if (!userId) {
    userId = randomUUID();
    res.cookie("hajurbaa_user", userId, {
      maxAge: 365 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "lax",
    });
  }
  return userId;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/conversations", async (req, res) => {
    try {
      const userId = getUserId(req, res);
      const conversations = await storage.getAllConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  app.get("/api/conversations/:id", async (req, res) => {
    try {
      const userId = getUserId(req, res);
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid conversation ID" });
      }
      
      const conversation = await storage.getConversation(id);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      if (conversation.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const messages = await storage.getMessagesByConversation(id);
      res.json({ ...conversation, messages });
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ error: "Failed to fetch conversation" });
    }
  });

  app.post("/api/conversations", async (req, res) => {
    try {
      const userId = getUserId(req, res);
      const result = createConversationSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors[0]?.message || "Invalid request" });
      }
      
      const conversation = await storage.createConversation(userId, result.data.title);
      res.status(201).json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });

  app.delete("/api/conversations/:id", async (req, res) => {
    try {
      const userId = getUserId(req, res);
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid conversation ID" });
      }
      
      const conversation = await storage.getConversation(id);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      if (conversation.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      await storage.deleteConversation(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting conversation:", error);
      res.status(500).json({ error: "Failed to delete conversation" });
    }
  });

  app.post("/api/conversations/:id/messages", async (req, res) => {
    try {
      const userId = getUserId(req, res);
      const conversationId = parseInt(req.params.id);
      if (isNaN(conversationId)) {
        return res.status(400).json({ error: "Invalid conversation ID" });
      }
      
      const conversation = await storage.getConversation(conversationId);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      if (conversation.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const result = createMessageSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors[0]?.message || "Invalid request" });
      }

      const { content } = result.data;
      await storage.createMessage(conversationId, "user", content);

      const messages = await storage.getMessagesByConversation(conversationId);
      const chatMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
        { role: "system", content: HAJURBAA_SYSTEM_PROMPT },
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ];

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const thinkingDelay = getRandomDelay();
      await delay(thinkingDelay);

      const stream = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: chatMessages,
        stream: true,
        max_completion_tokens: 2048,
        temperature: 0.8,
      });

      let fullResponse = "";

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      await storage.createMessage(conversationId, "assistant", fullResponse);

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Error sending message:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to send message" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to send message" });
      }
    }
  });

  return httpServer;
}
