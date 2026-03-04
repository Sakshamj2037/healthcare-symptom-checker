# 📡 HealthAI Backend API Documentation

The Node.js Express Backend runs on `http://localhost:5000` defaulting JSON responses arrays. It relies heavily on Mongoose but features a secondary **Offline Mock-Array Mechanism** ensuring APIs will not timeout or crash if local MongoDB daemons are unbound during hackathon presentations.

---

## 📁 1. Unified Health Vault (`/api/vault`)

| Method | Endpoint | Description | Payload Form |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/vault/upload` | Extracts files into `backend/uploads` | `multipart/form-data` |
| **GET** | `/api/vault/list` | Returns mapped MongoDB vault objects | N/A |
| **DELETE** | `/api/vault/:id` | Cascades Mongo IDs + physical `fs.unlinkSync()` | N/A |

---

## 💊 2. Symptom Checker (`/api/symptoms`)

| Method | Endpoint | Description | Payload Form |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/symptoms/analyze` | Generates diagnostic inference arrays | `application/json` |

*Body Parameters:*
- `symptoms` (String): Free text description.

---

## 🏥 3. Hospital Mapping (`/api/hospitals`)

| Method | Endpoint | Description | Payload Form |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/hospitals/nearby` | Validates Geolocation against Google API/Mock | Query |

*Query Parameters:*
- `lat` (Float): Browser latitude.
- `lng` (Float): Browser longitude.

---

## 🔍 4. Prescription OCR (`/api/ocr`)

| Method | Endpoint | Description | Payload Form |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/ocr/extract` | Strips drug names/dosage via `Tesseract.js` | `multipart/form-data` |

---

## ⏰ 5. Reminder Engine (`/api/reminders`)

| Method | Endpoint | Description | Payload Form |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/reminders/add` | Mounts active pill regimes to the DB | `application/json` |
| **GET** | `/api/reminders/list` | Pulls formatted pill schedules arrays | N/A |
| **DELETE** | `/api/reminders/:id` | Purges explicit reminder hooks | N/A |

---

## 💻 6. WebRTC Teleconsultation (`/api/tele`)

| Method | Endpoint | Description | Payload Form |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/tele/doctors` | Retrieves active physician list mapped to Avatars | N/A |
| **POST** | `/api/tele/book` | Routes dynamic Jitsi Peer-to-Peer meeting URLs | `application/json` |

---

## 🤖 7. Generative Chatbot (`/api/chat`)

| Method | Endpoint | Description | Payload Form |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/chat/message` | Securely queries Gemini SDK LLM | `application/json` |

*Body Parameters:*
- `message` (String): Current prompt string.
- `history` (Array): Tracks previous conversation roles for context parsing.
