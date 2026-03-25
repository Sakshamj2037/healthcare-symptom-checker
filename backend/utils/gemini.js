const axios = require("axios");

const SYSTEM_INSTRUCTION = `
You are a preliminary symptom checker AI.
Return ONLY JSON in this format:
{
  "conditions": [
    {
      "name": "Name of the condition",
      "confidence": Math percentage integer from 0 to 100 based on the symptoms relevance,
      "severity": "low, medium, or high"
    }
  ],
  "severity": "Overall severity of the situation (low, medium, high)",
  "precautions": [],
  "redFlags": [],
  "disclaimer": "This is a preliminary assessment. Always consult a healthcare professional."
}
Make sure confidence is a number, not a string. Severity should accurately reflect the symptoms you are instructed to analyze.
`;

async function analyzeSymptomsWithGemini(symptomsText) {
    const API_KEY = process.env.GEMINI_API_KEY;
    if (!API_KEY) throw new Error("GEMINI_API_KEY is missing.");

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`;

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

const HOSPITAL_INSTRUCTION = `
You are a medical facility recommendation AI.
Given a medical condition or symptom, return ONLY a valid JSON object in this format:
{
  "amenity": "string (choose one: hospital, clinic, dentist, doctors)",
  "specialty": "string (e.g. Cardiology, Dentistry, General Practice)"
}
Only output the JSON object without markdown formatting. Choose the most appropriate amenity type.
`;

async function analyzeHospitalRequirement(condition) {
    const API_KEY = process.env.GEMINI_API_KEY;
    if (!API_KEY) throw new Error("GEMINI_API_KEY is missing.");

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`;

        const response = await axios.post(
            url,
            {
                contents: [
                    {
                        parts: [
                            { text: HOSPITAL_INSTRUCTION },
                            { text: `Analyze the following condition/symptom and recommend the facility: ${condition}` }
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
        console.error("Gemini Hospital AI Error:", err.response?.data || err.message);
        throw new Error("Hospital analysis failed");
    }
}

const RANKING_INSTRUCTION = `
You are a medical facility ranking AI.
Given a medical condition and a list of nearby hospitals or clinics, identify the best 3 to 5 facilities most suited to treat this condition. Priority should be given to specialized clinics or hospitals whose name suggests they focus on the required specialty (e.g. Heart Center for chest pain, Eye Clinic for eye issues). If no specific specialty center exists, prioritize the largest or most prominent general hospitals.

Return ONLY a valid JSON array of objects in this format:
[
  { "id": 12345, "reason": "Specific reason why this facility is highly recommended for this condition." }
]
Do not include any markdown styling or extra text.
`;

async function rankHospitalsForCondition(condition, hospitals) {
    const API_KEY = process.env.GEMINI_API_KEY;
    if (!API_KEY) throw new Error("GEMINI_API_KEY is missing.");

    if (!hospitals || hospitals.length === 0) return [];

    const simplifiedList = hospitals.slice(0, 30).map(h => ({
        id: h.id,
        name: h.name,
        address: h.address
    }));

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`;

        const response = await axios.post(
            url,
            {
                contents: [
                    {
                        parts: [
                            { text: RANKING_INSTRUCTION },
                            { text: `Condition: ${condition}\n\nHospitals:\n${JSON.stringify(simplifiedList, null, 2)}` }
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
        console.error("Gemini Hospital Ranking Error:", err.response?.data || err.message);
        throw new Error("Hospital ranking failed");
    }
}
const STATUS_INSTRUCTION = `
You are a medical facility operational status AI.
Given a list of hospitals/clinics, return a JSON array predicting their real-time operational status. For example, major specialist hospitals and ERs are typically open 24/7, whereas small clinics might be closed late at night.
Return ONLY a valid JSON array of objects strictly matching this format for every facility provided:
[
  { "id": 12345, "isOpen": true, "operatingHours": "Open 24/7" }
]
Do not include any markdown formatting.
`;

async function analyzeHospitalStatus(hospitalsList) {
    const API_KEY = process.env.GEMINI_API_KEY;
    if (!API_KEY) throw new Error("GEMINI_API_KEY is missing.");

    if (!hospitalsList || hospitalsList.length === 0) return [];

    const simplifiedList = hospitalsList.map(h => ({
        id: h.id,
        name: h.name,
        specialty: h.specialty || "Hospital"
    }));

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`;

        const response = await axios.post(
            url,
            {
                contents: [
                    {
                        parts: [
                            { text: STATUS_INSTRUCTION },
                            { text: `Evaluate the status for these facilities:\n${JSON.stringify(simplifiedList, null, 2)}` }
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
        console.error("Gemini Hospital Status Error:", err.response?.data || err.message);
        return []; // Graceful fail
    }
}
const OCR_INSTRUCTION = `
You are a medical data extraction AI.
Given the raw, messy text output from an OCR scan of a medical prescription, your task is to intelligently extract the list of prescribed medicines along with their specific dosages and timings/frequencies.
CRITICAL REQUIREMENT: You MUST extract EVERY SINGLE medicine listed in the text. Do not stop at the first one. Prescriptions typically contain multiple medicines (3-5+). Ensure you capture all of them as separate objects.
Return ONLY a valid JSON object strictly matching this format:
{
  "medications": [
    { "name": "Medicine A", "dosage": "500mg", "timing": "morning, night" },
    { "name": "Medicine B", "dosage": "10ml", "timing": "twice a day" },
    { "name": "Medicine C", "dosage": "1 tablet", "timing": "after meals" }
  ],
  "rawTextSummary": "A brief, clean 1-2 sentence summary of what the prescription appears to be."
}
If the text is unreadable or no medicines are found, return the "medications" array as empty, but you must return the valid JSON structure.
Do not include any markdown formatting.
`;

async function analyzePrescriptionOCR(rawText) {
    const API_KEY = process.env.GEMINI_API_KEY;
    if (!API_KEY) throw new Error("GEMINI_API_KEY is missing.");

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`;

        const response = await axios.post(
            url,
            {
                contents: [
                    {
                        parts: [
                            { text: OCR_INSTRUCTION },
                            { text: `Extract prescription data from the following OCR text:\n\n${rawText}` }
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
        console.error("Gemini OCR Analysis Error:", err.response?.data || err.message);
        throw new Error("OCR AI parsing failed");
    }
}

module.exports = { analyzeSymptomsWithGemini, analyzeHospitalRequirement, rankHospitalsForCondition, analyzeHospitalStatus, analyzePrescriptionOCR };