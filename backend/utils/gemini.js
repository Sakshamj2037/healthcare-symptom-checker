const axios = require("axios");

const SYSTEM_INSTRUCTION = `
You are a preliminary symptom checker AI.
Return ONLY JSON in this format:
{
  "conditions": [],
  "severity": "",
  "precautions": [],
  "redFlags": [],
  "disclaimer": "This is a preliminary assessment. Always consult a healthcare professional."
}
`;

async function analyzeSymptomsWithGemini(symptomsText) {
    const API_KEY = process.env.GEMINI_API_KEY;
    if (!API_KEY) throw new Error("GEMINI_API_KEY is missing.");

    try {
        const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

        const response = await axios.post(
            url,
            {
                contents: [
                    {
                        parts: [
                            { text: SYSTEM_INSTRUCTION },
                            { text: `Analyze the following symptoms:\n${symptomsText}` }
                        ]
                    }
                ]
            },
            { headers: { "Content-Type": "application/json" } }
        );

        const text = response.data.candidates[0].content.parts[0].text;
        const clean = text.replace(/```json|```/g, "").trim();

        return JSON.parse(clean);
    } catch (err) {
        console.error("Gemini REST API Error:", err.response?.data || err.message);
        throw new Error("Gemini analysis failed");
    }
}

module.exports = { analyzeSymptomsWithGemini };