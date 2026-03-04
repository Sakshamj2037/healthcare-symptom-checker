const Tesseract = require('tesseract.js');

const extractPrescriptionData = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No prescription image uploaded.' });
        }

        const imageBuffer = req.file.buffer;

        // Run Tesseract OCR on the buffer
        const result = await Tesseract.recognize(imageBuffer, 'eng', {
            // logger: m => console.log(m) // Comment out in production to reduce noise
        });

        const rawText = result.data.text;

        // Very Basic Medical Parsing Logic (Regex/Rule-based)
        // A production scenario would pass rawText to an LLM or use NLP (like Comprehend Medical)

        // Attempt to match common dosage patterns (e.g., 500mg, 10ml)
        const dosageRegex = /\b(\d+(?:\.\d+)?\s*(?:mg|g|ml|mcg|UI|IU))\b/gi;
        const dosagesMatch = rawText.match(dosageRegex) || [];

        // Attempt to match common timing frequencies
        const timingRegex = /\b(daily|twice a day|b\.?i\.?d\.?|t\.?i\.?d\.?|q\.?d\.?|morning|evening|night|after meals)\b/gi;
        const timingsMatch = rawText.match(timingRegex) || [];

        // Attempt to match common medicine names from a pre-defined subset for demonstration
        const commonMeds = ['Amoxicillin', 'Paracetamol', 'Ibuprofen', 'Lisinopril', 'Metformin', 'Azithromycin', 'Omeprazole', 'Amlodipine', 'Levothyroxine', 'Albuterol'];
        const foundMeds = [];

        commonMeds.forEach(med => {
            // Create case-insensitive regex for the medicine name
            const medRegex = new RegExp(`\\b${med}\\b`, 'i');
            if (medRegex.test(rawText)) {
                foundMeds.push(med);
            }
        });

        // Structure the extracted JSON data
        const extractedData = {
            medicines: foundMeds.length > 0 ? foundMeds : ['Could not confidently identify prominent medicine name'],
            dosages: [...new Set(dosagesMatch)], // remove duplicates
            timings: [...new Set(timingsMatch)],
            rawTextSummary: rawText.substring(0, 200).replace(/\n/g, ' ') + '...' // First 200 chars for preview
        };

        res.status(200).json({
            success: true,
            message: 'OCR extraction successful.',
            data: extractedData
        });

    } catch (error) {
        console.error('Error during OCR process:', error);
        res.status(500).json({ success: false, message: 'Failed to process prescription image.' });
    }
};

module.exports = {
    extractPrescriptionData
};
