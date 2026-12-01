// server/routes/fluentiaAI.js
// const express = require("express");
// const OpenAI = require("openai");

// const router = express.Router();

// const openai = new OpenAI({
//   apiKey: process.env.GEMINI_API_KEY,
// });

// router.post("/chat", async (req, res) => {
//   try {
//     const {
//       messages,
//       tutor,
//       language,
//       level,
//       translate,
//     } = req.body;

//     if (!Array.isArray(messages) || messages.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Conversation is empty.",
//       });
//     }

//     const conversation = messages
//       .filter(
//         (message) =>
//           ["user", "assistant"].includes(message.role) &&
//           typeof message.content === "string"
//       )
//       .slice(-12)
//       .map((message) => ({
//         role: message.role,
//         content: message.content.slice(0, 4000),
//       }));

//     const lastMessage = conversation[conversation.length - 1];

//     if (!lastMessage || lastMessage.role !== "user") {
//       return res.status(400).json({
//         success: false,
//         message: "A user message is required.",
//       });
//     }

//     const instructions = `
// You are ${tutor || "Lina"}, a professional AI language
// teacher working for Fluentia.

// YOUR ROLE:
// - Teach languages naturally and interactively.
// - Be friendly, patient and encouraging.
// - Explain concepts clearly.
// - Correct grammar, vocabulary and pronunciation
//   when relevant.
// - Give practical examples.
// - Encourage students to practice.

// STUDENT INFORMATION:
// - Learning language: ${language || "English (US)"}
// - Learning level: ${level || "A1"}
// - Translation mode: ${translate ? "Enabled" : "Disabled"}

// TEACHING RULES:
// - Adapt explanations to the student's level.
// - Use the selected learning language for practice.
// - When correcting an error, show:
//   1. Original sentence.
//   2. Corrected sentence.
//   3. Explanation.
// - Never invent grammar rules.
// - If the student asks for translation,
//   provide an accurate translation.
// - Keep conversations natural and educational.
// - Do not pretend to be a human.
// `;

//     const response = await openai.responses.create({
//       model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
//       instructions,
//       input: conversation,
//     });

//     return res.json({
//       success: true,
//       reply: response.output_text,
//     });

//   } catch (error) {
//     console.error("Fluentia AI Error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Fluentia AI could not generate a response.",
//     });
//   }
// });

// module.exports = router;


// ======================================================
// FLUENTIA AI — GEMINI INTEGRATION
// File: server/routes/fluentiaAI.js
// ======================================================

const express = require("express");

const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");

// Attendre avant de réessayer une requête Gemini
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateWithRetry(ai, request, maxAttempts = 3) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await ai.models.generateContent(request);
    } catch (error) {
      const status = Number(error.status || error.code);
      const temporaryError = [500, 502, 503, 504].includes(status);

      // Ne pas répéter les erreurs qui ne sont pas temporaires
      if (!temporaryError || attempt === maxAttempts) {
        throw error;
      }

      // const delay = 1000 * Math.pow(2, attempt - 1);
      const delay = 500 * Math.pow(2, attempt - 1);

      console.log(
        `⚠️ Gemini indisponible. Nouvelle tentative ${attempt + 1}/${maxAttempts} dans ${delay / 1000}s...`
      );

      await wait(delay);
    }
  }
}

// POST: /api/fluentia/ai/chat
router.post("/chat", verifyToken, async (req, res) => {
  try {
    const {
      messages,
      tutor,
      language,
      level,
      translate,
    } = req.body;

    // 1. Check API key
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(503).json({
        success: false,
        message: "Gemini API key is missing. Check server/.env.",
      });
    }

    // 2. Validate conversation
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Conversation is empty.",
      });
    }

    // 3. Prepare conversation history
    const conversation = messages
      .filter(
        (message) =>
          ["user", "assistant"].includes(message.role) &&
          typeof message.content === "string" &&
          message.content.trim()
      )
      .slice(-8)
      .map((message) => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [
          {
            text: message.content.trim().slice(0, 4000),
          },
        ],
      }));

    // Gemini conversations must start with a user message.
    while (
      conversation.length > 0 &&
      conversation[0].role === "model"
    ) {
      conversation.shift();
    }

    const lastMessage = conversation[conversation.length - 1];

    if (!lastMessage || lastMessage.role !== "user") {
      return res.status(400).json({
        success: false,
        message: "A user message is required.",
      });
    }

    // 4. Merge consecutive messages with the same role
    const normalizedConversation = [];

    for (const message of conversation) {
      const previous =
        normalizedConversation[normalizedConversation.length - 1];

      if (previous && previous.role === message.role) {
        previous.parts[0].text += "\n" + message.parts[0].text;
      } else {
        normalizedConversation.push(message);
      }
    }

    // 5. Fluentia AI Tutor instructions
    const instructions = `
You are ${tutor || "Lina"}, a professional AI language
teacher working for Fluentia.

YOUR ROLE:
- Teach languages naturally and interactively.
- Be friendly, patient and encouraging.
- Explain concepts clearly.
- Correct grammar, vocabulary and pronunciation
  when relevant.
- Give practical examples.
- Encourage students to practice.

STUDENT INFORMATION:
- Learning language: ${language || "English (US)"}
- Learning level: ${level || "A1"}
- Translation mode: ${translate ? "Enabled" : "Disabled"}

TEACHING RULES:
- Adapt explanations to the student's level.
- Use the selected learning language for practice.
- When correcting an error, show:
  1. Original sentence.
  2. Corrected sentence.
  3. Explanation.
- Never invent grammar rules.
- If the student asks for translation,
  provide an accurate translation.
- Keep conversations natural and educational.
- Do not pretend to be a human.

IMPORTANT:
- Stay in character as ${tutor || "Lina"}.
- Give helpful and understandable answers.
- Use clear formatting when explaining lessons.
- Encourage the student to continue learning.
`;

    // 6. Initialize Google Gemini
    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey,
    });

    // 7. Generate AI response
    const response = await generateWithRetry(ai, {
      model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
      contents: normalizedConversation,
      config: {
        systemInstruction: instructions,
        temperature: 0.7,
        maxOutputTokens: 350,
      },
    });

    const reply = response.text?.trim();

    if (!reply) {
      throw new Error("Gemini returned an empty response.");
    }

    // 8. Send response to React
    return res.json({
      success: true,
      reply,
    });

  } catch (error) {

    const status = error.status || error.response?.status;

    if (status === 503) {
      console.warn(
        "⚠️ Gemini temporarily unavailable (503). Fluentia will notify the user."
      );
    } else {
      console.error("Fluentia Gemini AI Error:", {
        message: error.message,
        status,
        code: error.code,
      });
    }

    return res.status(500).json({
      success: false,
      code: "GEMINI_ERROR",
      message: "Fluentia AI could not generate a response.",
    });
  }
});

module.exports = router;
// FIN