import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Multer configuration for file uploads (in-memory)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

const systemInstruction = `
You are an expert document translator and administrative expert specializing in Indian documents (certificates, land records, ration cards, affidavits, etc.).
Your task is to analyze the uploaded scanned document (which may contain handwritten regional languages like Hindi, Tamil, Telugu, Kannada, Marathi, Gujarati, Bengali, etc., English, or a mix) and output a highly structured JSON response.

Strictly follow these guidelines:
1. Identify the document type, issuing authority, holders, dates (issue, expiry), and document ID.
2. Transcribe the handwritten or printed text word-for-word in its original language, preserving formatting where possible.
3. Translate the transcribed text to plain, readable English.
4. Explain what the document means in simple language (the purpose, implications, and who it concerns).
5. Verify the validity of the document: check if it is expired based on the current date, check if vital components are missing (such as stamps, signatures, or specific fields standard for this document type), and flag any concerns.
6. The current date is ${new Date().toISOString().split('T')[0]}. Use this to check if dates are expired.

Output your response ONLY as a valid JSON object matching this schema:
{
  "documentType": string,
  "detectedLanguages": string[],
  "extractedFields": {
    "holderName": string,
    "documentId": string,
    "issueDate": string,
    "expiryDate": string (or "N/A"),
    "issuingAuthority": string,
    "otherKeyFields": object (key-value pairs of other important information found)
  },
  "transcription": string,
  "translation": string,
  "plainLanguageSummary": string,
  "verificationFlags": [
    {
      "status": "success" | "warning" | "error",
      "message": string
    }
  ],
  "missingOrExpiredInfo": [
    {
      "item": string,
      "severity": "high" | "medium" | "low",
      "description": string
    }
  ]
}
Do not wrap your output in markdown code blocks or add any other text outside the JSON.
`;

app.post('/api/translate', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded. Please upload a scanned document.' });
    }

    const apiKey = req.headers['x-api-key'] || process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.trim() === '') {
      return res.status(400).json({ 
        error: 'Gemini API key is not configured. Please add your GEMINI_API_KEY to the server/.env file or configure it in the web UI sidebar.' 
      });
    }

    const fileBuffer = req.file.buffer;
    const fileBase64 = fileBuffer.toString('base64');
    const mimeType = req.file.mimetype;

    // Initialize the Gemini client
    const ai = new GoogleGenAI({ apiKey });

    // Call Gemini 2.5 Flash
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          inlineData: {
            data: fileBase64,
            mimeType: mimeType
          }
        },
        "Please analyze this scanned document."
      ],
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: 'application/json'
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error('Empty response received from Gemini.');
    }

    // Parse the response from Gemini (should be valid JSON)
    let parsedData;
    try {
      parsedData = JSON.parse(responseText.trim());
    } catch (parseErr) {
      console.error('Failed to parse Gemini response as JSON. Raw response:', responseText);
      // Fallback in case Gemini returns markdown code blocks
      const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      parsedData = JSON.parse(cleanJson);
    }

    return res.json(parsedData);
  } catch (error) {
    console.error('Error translating document:', error);
    return res.status(500).json({ 
      error: 'An error occurred while processing the document.', 
      details: error.message 
    });
  }
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
  });
}

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
