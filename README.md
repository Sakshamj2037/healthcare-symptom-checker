# ⚕️ HealthAI - Comprehensive Healthcare Assistant

A Next-Generation full-stack web application designed to unify and simplify personal healthcare management. 
Built using **React (Vite), Node.js, Express, and MongoDB**, HealthAI integrates advanced APIs like Google Places, external LLMs, and Tesseract OCR to deliver a seamless medical ecosystem.

---

## 📸 Application Gallery

<div align="center">
  <img src="screenshots/health_vault_page_1772482923372.png" width="400" />
  <img src="screenshots/symptom_checker_page_1772482953285.png" width="400" />
  <img src="screenshots/teleconsultation_page_1772482981272.png" width="400" />
  <img src="screenshots/ai_chatbot_page_1772482995118.png" width="400" />
</div>

---

## 🚀 Key Features
1. **Unified Health Vault**
   - Securely upload, categorize, and store medical records (PDF/Images) directly to the server.
   - Instantly fetch, view, and download your local health files safely using Multer and Express static endpoints.

2. **AI Symptom Checker**
   - A rapid triage engine mapping input symptoms to known condition patterns.
   - Outputs severity levels, calculates confidence scores natively, and highlights critical Medical Red Flags.

3. **Nearby Hospital Finder**
   - Built with the native browser Geolocation API.
   - Dynamically searches for active hospitals and pharmacies via Google Places mapping, returning distance loops and live "Open Now" business trackers.

4. **Prescription OCR Engine**
   - Utilizes `Tesseract.js` computer vision loops to rip text directly from uploaded prescription images.
   - Smart-parses dosages, medicine timings, and chemical markers into structured data grids.

5. **Medication Reminders Engine**
   - Attach OCR parsed objects or manually inject complex scheduling rules.
   - MongoDB-backed infrastructure supporting active regimen tracking arrays.

6. **WebRTC Teleconsultation System**
   - Discover online physicians based on ratings and specializations.
   - Dynamically synthesizes and routes instant Jitsi Meet WebRTC peer-to-peer virtual meeting URLs upon booking.

7. **Generative AI Chatbot**
   - Securely tunnels `gemini-1.5-flash` natively onto a responsive chat interface using the Google Generative SDK. 
   - Engineered with strict context limits acting as a generalized symptom listener with a hardcoded fail-safe ER logic map.

---

## 🛠 Tech Stack

- **Frontend:** React 18, Vite, React Router DOM, Vanila CSS (Glassmorphism), Lucide React (Icons), React Markdown.
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB (Mongoose), Multer (Disk Buffering).
- **Integrations:** Tesseract.js (OCR), Google Places SDK, Gemini SDK (Generative LLM).

---

## 💻 Run Locally

**1. Clone the repository**
```bash
git clone <repository-url>
cd hackathon-healthcare-ai
```

**2. Configure the Backend**
```bash
cd backend
npm install
```
*Create a `.env` file inside the `/backend` folder containing:*
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/healthai
GOOGLE_PLACES_API_KEY=your_api_key_here
GEMINI_API_KEY=your_gemini_key_here
```
*Start the server:*
```bash
node server.js
```

**3. Configure the Frontend**
```bash
cd ../frontend
npm install
npm run dev
```

Your app should now be running cleanly on `http://localhost:5173`.
