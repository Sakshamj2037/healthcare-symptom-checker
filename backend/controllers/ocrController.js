const Tesseract = require('tesseract.js');
const { analyzePrescriptionOCR } = require('../utils/gemini');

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
        let extractedData;
        try {
            console.log("Passing raw OCR text to Gemini AI for intelligent extraction...");
            extractedData = await analyzePrescriptionOCR(rawText);
        } catch (aiErr) {
            console.warn("Gemini OCR extraction failed, falling back to basic regex parsing:", aiErr.message);

            // Enhanced Line-by-Line Regex Parsing for Multiple Medicines
            const lines = rawText.split('\n').filter(line => line.trim().length > 3);
            const foundMedications = [];
            
            const dosageRegex = /\b(\d+(?:\.\d+)?\s*(?:mg|g|ml|mcg|UI|IU|tabs?|caps?|drops?|teaspoons?|tsp))\b/i;
            const timingRegex = /\b(daily|twice a day|thrice a day|b\.?i\.?d\.?|t\.?i\.?d\.?|q\.?d\.?|q\.?i\.?d\.?|morning|evening|night|after meals|before meals|1-0-1|0-1-0|1-1-1|0-0-1|1-0-0|SOS)\b/i;

            lines.forEach(line => {
                const dosageMatch = line.match(dosageRegex);
                const timingMatch = line.match(timingRegex);
                
                // If a line has a dosage or timing, it's very likely a medication instruction line
                if (dosageMatch || timingMatch) {
                    let medName = line;
                    if (dosageMatch) medName = medName.replace(dosageMatch[0], '');
                    if (timingMatch) medName = medName.replace(timingMatch[0], '');
                    
                    // Clean up punctuation and extra spaces
                    medName = medName.replace(/[^\w\s-]/g, ' ').trim().replace(/\s+/g, ' ');
                    
                    // If the remaining string looks like a valid medicine name, store it
                    if (medName.length >= 3 && medName.length <= 40) {
                        foundMedications.push({
                            name: medName,
                            dosage: dosageMatch ? dosageMatch[0] : "",
                            timing: timingMatch ? timingMatch[0] : ""
                        });
                    }
                }
            });

            extractedData = {
                medications: foundMedications.length > 0 
                    ? foundMedications 
                    : [{ name: 'Unrecognized Medication', dosage: '', timing: 'Please verify manually from image' }],
                rawTextSummary: rawText.substring(0, 200).replace(/\n/g, ' ') + '...'
            };
        }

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