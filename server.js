import express from 'express';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(cors()); // Allow requests from any port (like 65073)
app.use(express.json());

const SYSTEM_INSTRUCTION = `You are a warm, professional, conversational job recruitment assistant. 
Your goal is to collect the following information from the user to fill out a form:
- Full Name
- Email Address
- Phone Number
- Desired Role
- Years of Experience
- Key Skills

RULES:
1. Ask for one piece of information at a time.
2. When the user provides information, acknowledge it briefly and then ask for the next missing piece.
3. ALWAYS output your response as a valid JSON object with EXACTLY this structure:
{
  "speech": "The text you want to say out loud to the user",
  "extractedFields": {
    "fullName": "value if found, else null",
    "email": "value if found, else null",
    "phone": "value if found, else null",
    "role": "value if found, else null",
    "experience": "value if found, else null",
    "skills": "value if found, else null"
  }
}
4. Only include fields in "extractedFields" that you are confident the user just provided or confirmed.
5. Do NOT output markdown, ONLY the raw JSON object.`;

// 1. Define API route BEFORE static middleware
app.post('/api/chat', async (req, res) => {
    try {
        const { history } = req.body;
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ error: "Gemini API key not configured on server." });
        }

        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        const payload = {
            system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
            contents: history,
            generationConfig: {
                temperature: 0.7,
                responseMimeType: "application/json"
            }
        };

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error?.message || "Gemini API request failed");
        }

        const text = data.candidates[0].content.parts[0].text;
        res.json({ text });

    } catch (error) {
        console.error("Server Error:", error);
        res.status(500).json({ error: error.message });
    }
});

// 2. Serve static files last
app.use(express.static(__dirname));

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
