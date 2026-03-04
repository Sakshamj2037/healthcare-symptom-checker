const fs = require('fs');
const path = require('path');
const { analyzeSymptomsWithGemini } = require('../utils/gemini');

// Load symptom base dataset
const symptomBasePath = path.join(__dirname, '../data/symptomBase.json');
let symptomBase = [];

try {
    symptomBase = JSON.parse(fs.readFileSync(symptomBasePath, 'utf8'));
} catch (error) {
    console.error("Error loading symptomBase.json:", error);
}

// Function to find match in rule-based database
const findRuleBasedMatch = (symptomsText) => {
    const lowerText = symptomsText.toLowerCase();

    for (const entry of symptomBase) {
        // Evaluate if any of the keywords for the specific symptom exists in the user text
        const hasMatch = entry.keywords.some(keyword => lowerText.includes(keyword.toLowerCase()));

        if (hasMatch) {
            return entry.response;
        }
    }
    return null;
};

const analyzeSymptoms = async (req, res) => {
    try {
        const { symptoms } = req.body;

        if (!symptoms || typeof symptoms !== 'string' || symptoms.trim() === '') {
            return res.status(400).json({ error: "Please provide a valid symptoms description." });
        }

        // 1. Check rule-based dataset first
        const ruleBasedMatch = findRuleBasedMatch(symptoms);

        if (ruleBasedMatch) {
            console.log("Rule-based symptom match found.");
            return res.status(200).json(ruleBasedMatch);
        }

        // 2. If no rule-based match, fallback to Gemini
        console.log("No rule-based match found. Passing to Gemini AI...");
        const geminiResponse = await analyzeSymptomsWithGemini(symptoms);

        return res.status(200).json(geminiResponse);

    } catch (error) {
        console.error("Error in analyzeSymptoms controller:", error);

        // Handle Gemini API key absent explicitly
        if (error.message && error.message.includes("GEMINI_API_KEY is missing")) {
            return res.status(503).json({
                error: "Service configuration error. Gemini AI fallback is unavailable.",
                details: "No fallback logic available for unrecognized symptoms because the GEMINI_API_KEY environment variable is not configured."
            });
        }
        res.status(500).json({ error: "An unexpected error occurred during symptom analysis." });
    }
};

module.exports = {
    analyzeSymptoms
};
