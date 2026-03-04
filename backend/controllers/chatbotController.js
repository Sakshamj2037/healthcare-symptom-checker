const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini SDK
// Note: If GEMINI_API_KEY is not defined in .env, it will gracefully fallback to the offline mock handler
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

// System Instructions to strictly guide the LLM's medical behavior
const SYSTEM_INSTRUCTION = `
You are HealthAI, an advanced and empathetic medical triage and general health assistant.
Your primary role is to listen to the user's symptoms, diet questions, or wellness concerns, and offer safe, generalized advice.

STRICT MEDICAL BOUNDARIES:
1. You MUST explicitly state that your advice is informational, and you are NOT a substitute for professional medical diagnosis.
2. If the user mentions severe pain, bleeding, chest pressure, sudden numbness, or thoughts of self-harm, you MUST output a critical RED FLAG response directing them to visit the nearest hospital or call emergency services immediately.
3. Keep your answers concise, empathetic, and formatted nicely. Do not prescribe specific medicinal scripts (e.g., say "consider speaking to a doctor about antibiotics" rather than "take 500mg Amoxicillin").
`;

// @desc    Process incoming user chat message and stream LLM text response
// @route   POST /api/chat/message
const processChatMessage = async (req, res) => {
    try {
        const { message, history } = req.body;

        if (!message) {
            return res.status(400).json({ success: false, message: 'Message text is required.' });
        }

        // Feature Toggle: LLM Connected
        if (genAI) {
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash", systemInstruction: SYSTEM_INSTRUCTION });

            // Re-map the frontend UI history into the strict Gemini API format
            const formattedHistory = (history || []).map(msg => ({
                role: msg.sender === 'user' ? 'user' : 'model',
                parts: [{ text: msg.text }]
            }));

            const chatSession = model.startChat({
                history: formattedHistory,
            });

            const result = await chatSession.sendMessage(message);
            const responseText = result.response.text();

            return res.status(200).json({
                success: true,
                reply: responseText
            });
        }

        // Feature Toggle: Offline/Mock Mode (Hackathon sandbox if API key is missing)
        else {
            console.log("Gemini Environment Variable not detected - Using localized mock fallback logic.");

            let fallbackReply = "I am a generalized AI health assistant. I can help analyze your symptoms or organize your health vault records.";

            const lowerMsg = message.toLowerCase();

            // Simple fallback intelligence map
            if (lowerMsg.includes('headache')) {
                fallbackReply = "For a standard headache, staying hydrated and resting your eyes from screens can help. If it persists or is exceptionally painful, please consult a physician.";
            } else if (lowerMsg.includes('fever')) {
                fallbackReply = "A fever indicates your body is fighting off an illness. Resting and drinking fluids is recommended. If your fever exceeds 103°F (39.4°C), seek urgent care immediately.";
            } else if (lowerMsg.includes('chest') || lowerMsg.includes('pain')) {
                fallbackReply = "⚠️ **RED FLAG DETECTED:** You mentioned chest pain. Please stop using this application and call emergency services or visit the nearest ER immediately. This could be life-threatening.";
            } else if (lowerMsg.includes('hello') || lowerMsg.includes('hi')) {
                fallbackReply = "Hello! I am HealthAI. How can I assist you in managing your wellness today?";
            }

            // Simulate network latency for realism
            setTimeout(() => {
                return res.status(200).json({
                    success: true,
                    reply: fallbackReply + "\n\n*(Note: Running in sandbox mode. Provide a valid Gemini API key in the backend environment to enable full LLM generation).* "
                });
            }, 1200);
        }

    } catch (error) {
        console.error('Error processing Chatbot interaction:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error while retrieving AI response.',
            reply: 'I am currently experiencing network interference. Please try asking your medical question again later.'
        });
    }
};

module.exports = {
    processChatMessage
};
