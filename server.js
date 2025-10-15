// server.js
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const axios = require("axios");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.post("/api/gemini-stream", async (req, res) => {
  const userPrompt = req.body.prompt;
  if (!userPrompt) return res.status(400).json({ error: "Prompt is required" });

  try {
    console.log("📡 Sending prompt to Gemini:", userPrompt);

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;

    // Correct payload for Gemini API
    const payload = {
      contents: [
        {
          parts: [
            { text: userPrompt }
          ]
        }
      ]
    };

    const response = await axios.post(url, payload, {
      headers: { "Content-Type": "application/json" }
    });

    console.log("✅ Gemini response received:", response.data);

    // Merge all text parts from candidates
    let fullText = "";
    if (response.data?.[0]?.candidates) {
      response.data[0].candidates.forEach(candidate => {
        if (candidate.content?.parts) {
          candidate.content.parts.forEach(part => {
            fullText += part.text;
          });
        }
      });
    }
const text = response.data.candidates[0].content.parts[0].text;
    //res.json({ text: fullText });
// res.json(response.data);
 res.json({ text });
  } catch (err) {
    console.error("❌ Request failed:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to call Gemini API" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Gemini server running at http://localhost:${PORT}`);
});
