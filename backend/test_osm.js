const axios = require('axios');
const fetch = require('node-fetch'); // Let's see if require works for v2

async function testFetch() {
    try {
        const fetchModule = (await import('node-fetch')).default || (await import('node-fetch'));
        const fetchFunc = typeof fetchModule === 'function' ? fetchModule : fetchModule.default;
        console.log("Fetch function type:", typeof fetchFunc);
        const url = `https://overpass-api.de/api/interpreter?data=[out:json];node(around:5000,28.7041,77.1025)["amenity"="hospital"];out;`;

        console.log("Trying node-fetch...");
        const response = await fetchFunc(url);
        console.log("Status:", response.status);
        const text = await response.text();
        console.log("Response text length:", text.length);
        console.log("Snippet:", text.substring(0, 100));
    } catch (e) {
        console.error("node-fetch Error:", e.message);
    }
}

async function testAxios() {
    try {
        console.log("\nTrying axios...");
        const url = `https://overpass-api.de/api/interpreter?data=[out:json];node(around:5000,28.7041,77.1025)["amenity"="hospital"];out;`;
        const response = await axios.get(url);
        console.log("Status:", response.status);
        console.log("Response data length:", JSON.stringify(response.data).length);
    } catch (e) {
        console.error("axios Error:", e.message);
    }
}

async function run() {
    await testFetch();
    await testAxios();
}

run();
