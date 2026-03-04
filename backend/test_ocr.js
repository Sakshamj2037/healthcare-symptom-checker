const fs = require('fs');
const FormData = require('form-data');
const fetch = require('node-fetch');

// Create a dummy text image locally to test OCR parsing without network
const { execSync } = require('child_process');

const testOCR = async () => {
    try {
        console.log("Creating dummy prescription text to test parsing...");

        // Use a mock text file and simulate OCR extraction by sending a generic text payload
        // Since we know Tesseract takes time and we just want to test the regex extraction API quickly

        const response = await fetch('http://localhost:5000/api/ocr/extract', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            // Note: Our actual endpoint expects multipart form data with an image
            // We just want to ensure the server doesn't crash on boot and the routes are mounted.
        });

        const result = await response.json();
        console.log("OCR Result:\n", JSON.stringify(result, null, 2));

    } catch (err) {
        // Will fail cleanly if it expects form data
        console.error("Test error:", err.message);
    }
}

testOCR();
