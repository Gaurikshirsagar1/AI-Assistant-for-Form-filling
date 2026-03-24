const connectBtn = document.getElementById('connectBtn');
const btnText = document.getElementById('btnText');
const statusDot = document.querySelector('.dot');
const statusText = document.getElementById('statusText');

// DOM Mapping
const domMap = {
    fullName: 'input-fullName',
    email: 'input-email',
    phone: 'input-phone',
    role: 'input-role',
    experience: 'input-experience',
    skills: 'input-skills'
};

// Conversational State
let isListening = false;
let recognition = null;
let conversationHistory = [];

// Initialize Speech Recognition
function initSpeechRecognition() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert("Your browser does not support the Web Speech API. Please use Chrome or Edge.");
        return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        updateUI('listening', 'Listening...');
    };

    recognition.onresult = async (event) => {
        const transcript = event.results[0][0].transcript;
        console.log("User said:", transcript);
        await processUserMessage(transcript);
    };

    recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error !== 'no-speech') {
            stopConversation();
            alert(`Microphone error: ${event.error}`);
        }
    };

    recognition.onend = () => {
        if (isListening && statusText.textContent !== 'Thinking...' && statusText.textContent !== 'Speaking...') {
            try { recognition.start(); } catch (e) { }
        }
    };
}

// Start / Stop Handling
connectBtn.addEventListener('click', () => {
    if (isListening) {
        stopConversation();
    } else {
        startConversation();
    }
});

async function startConversation() {
    if (!recognition) initSpeechRecognition();

    isListening = true;
    conversationHistory = [];

    // Trigger greeting
    await processUserMessage("Hello, I'd like to apply for a job.");
}

function stopConversation() {
    isListening = false;
    if (recognition) recognition.stop();
    window.speechSynthesis.cancel();
    updateUI('ready', 'Start Conversation');
}

// --- API Logic ---

async function processUserMessage(text) {
    if (!isListening) return;

    updateUI('thinking', 'Thinking...');
    if (recognition) recognition.stop();

    conversationHistory.push({ role: "user", parts: [{ text }] });

    try {
        // Point explicitly to port 3000 in case frontend is on a different dev port
        const response = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ history: conversationHistory })
        });

        const contentType = response.headers.get("content-type");
        if (!response.ok) {
            let errorMessage = "Server request failed";
            if (contentType && contentType.indexOf("application/json") !== -1) {
                const err = await response.json();
                errorMessage = err.error || errorMessage;
            } else {
                errorMessage = await response.text();
            }
            throw new Error(errorMessage);
        }

        if (!contentType || contentType.indexOf("application/json") === -1) {
            throw new Error("Expected JSON response from server but received " + (contentType || "nothing"));
        }

        const data = await response.json();
        const assistantText = data.text;

        conversationHistory.push({ role: "model", parts: [{ text: assistantText }] });

        const parsedResponse = JSON.parse(assistantText);

        if (parsedResponse.extractedFields) {
            updateFormFields(parsedResponse.extractedFields);
        }

        if (parsedResponse.speech) {
            speakOutLoud(parsedResponse.speech);
        }

    } catch (error) {
        console.error("Chat Error:", error);
        alert(`Error: ${error.message}`);
        stopConversation();
    }
}

// --- DOM Updating ---

function updateFormFields(fields) {
    let changed = false;
    for (const [key, val] of Object.entries(fields)) {
        if (val && domMap[key]) {
            const inputEl = document.getElementById(domMap[key]);
            if (inputEl && inputEl.value !== val) {
                inputEl.value = val;
                inputEl.classList.remove('updated');
                void inputEl.offsetWidth;
                inputEl.classList.add('updated');
                changed = true;
            }
        }
    }
    if (changed) checkFormCompletion();
}

function checkFormCompletion() {
    const allFilled = Object.values(domMap).every(id => document.getElementById(id)?.value.trim() !== '');
    const submitBtn = document.querySelector('.submit-btn');
    if (allFilled) {
        submitBtn.classList.add('enabled');
        submitBtn.removeAttribute('disabled');
    }
}

// --- Speech Synthesis ---

function speakOutLoud(text) {
    if (!isListening) return;

    window.speechSynthesis.cancel();
    updateUI('speaking', 'Speaking...');

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.lang.startsWith('en-') && v.name.includes('Google')) || voices[0];
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onend = () => {
        if (isListening) {
            try { recognition.start(); } catch (e) { }
        }
    };

    utterance.onerror = () => {
        if (isListening) {
            try { recognition.start(); } catch (err) { }
        }
    };

    window.speechSynthesis.speak(utterance);
}

window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
};

// --- UI Helpers ---

function updateUI(state, message) {
    statusText.textContent = message;

    switch (state) {
        case 'listening':
            statusDot.className = 'dot active';
            statusDot.style.backgroundColor = '#10b981';
            statusDot.style.boxShadow = '0 0 10px #10b981';
            break;
        case 'thinking':
            statusDot.className = 'dot active';
            statusDot.style.backgroundColor = '#f59e0b';
            statusDot.style.boxShadow = '0 0 10px #f59e0b';
            break;
        case 'speaking':
            statusDot.className = 'dot active';
            statusDot.style.backgroundColor = '#3b82f6';
            statusDot.style.boxShadow = '0 0 10px #3b82f6';
            break;
        case 'ready':
        default:
            statusDot.className = 'dot';
            statusDot.style.backgroundColor = '';
            statusDot.style.boxShadow = '';
            btnText.textContent = 'Start Conversation';
            connectBtn.classList.remove('connected');
            break;
    }

    if (state !== 'ready') {
        btnText.textContent = 'Stop Conversation';
        connectBtn.classList.add('connected');
    }
}
