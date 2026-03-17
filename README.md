# 🎤 Voice Form Assistant

A secure, real-time, voice-activated recruitment form assistant powered by **Gemini 2.5 Flash**. This application allows users to fill out a job application form entirely through a natural voice conversation.

## 🚀 Key Features

- **Real-time Voice Interaction**: Uses the browser's Web Speech API (`SpeechRecognition`) for listening and (`speechSynthesis`) for talking back.
- **Intelligent Form Filling**: Powered by Gemini 2.5 Flash to parse conversational input and accurately map it to specific form fields.
- **Secure Architecture**: Your Gemini API key is stored securely on the backend (`.env`) and never exposed to the frontend.
- **Modern UI**: A premium, dark-themed glassmorphism design with responsive layouts and micro-animations for field updates.

## 🛠️ Project Structure

```text
d:\Form Asistant\
├── server.js          # Node.js Express server (Secure Gemini Proxy)
├── index.html         # Main recruitment form UI
├── script.js          # Frontend conversational logic & STT/TTS
├── style.css          # Modern dark-theme styles
├── .env               # Configuration (API Keys)
└── package.json       # Dependencies
```

## ⚙️ Setup & Installation

### 1. Prerequisites
- [Node.js](https://nodejs.org/) installed on your machine.
- A **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/).

### 2. Configure Environment
Create a `.env` file in the root directory (or edit the existing one) and add your API key:
```env
GEMINI_API_KEY=your_actual_api_key_here
PORT=3000
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run the Application
```bash
node server.js
```

### 5. Start Chatting
Open your browser and navigate to:
**[http://localhost:3000](http://localhost:3000)**

Click **"Start Conversation"**, allow microphone access, and introduce yourself!

## 🧪 How It Works

1. **Listening**: The frontend uses `SpeechRecognition` to transcribe your voice to text.
2. **Analysis**: The text is sent to the backend `/api/chat` endpoint.
3. **Gemini Proxy**: The server-side proxy sends the message + system instructions to Gemini. Gemini returns a structured JSON containing the next thing to say and any fields it extracted.
4. **Action**: The frontend receives the JSON, updates the DOM fields instantly, and uses `speechSynthesis` to speak the assistant's response.
