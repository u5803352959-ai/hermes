const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const voiceBtn = document.getElementById('voice-btn');
const voiceInputBtn = document.getElementById('voice-input-btn');
const toggleSpeakBtn = document.getElementById('toggle-speak-btn');

let isListening = false;
let speakEnabled = true;
let recognition = null;

if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = 'fr-FR';

  recognition.onstart = () => {
    isListening = true;
    voiceBtn.classList.add('active');
    voiceInputBtn.classList.add('active');
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    userInput.value = transcript;
    sendMessage();
  };

  recognition.onerror = (event) => {
    console.error('Erreur de reconnaissance vocale:', event.error);
    stopListening();
  };

  recognition.onend = () => {
    stopListening();
  };
}

function stopListening() {
  isListening = false;
  voiceBtn.classList.remove('active');
  voiceInputBtn.classList.remove('active');
}

function toggleListening() {
  if (!recognition) {
    alert('La reconnaissance vocale n\'est pas prise en charge par votre navigateur.');
    return;
  }

  if (isListening) {
    recognition.stop();
  } else {
    recognition.start();
  }
}

function speak(text) {
  if (!speakEnabled || !('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'fr-FR';
  utterance.rate = 1;
  utterance.pitch = 1;

  const voices = window.speechSynthesis.getVoices();
  const frenchVoice = voices.find(voice => voice.lang.includes('fr'));
  if (frenchVoice) {
    utterance.voice = frenchVoice;
  }

  window.speechSynthesis.speak(utterance);
}

function toggleSpeak() {
  speakEnabled = !speakEnabled;
  toggleSpeakBtn.classList.toggle('muted', !speakEnabled);
  toggleSpeakBtn.querySelector('.speaker-icon').textContent = speakEnabled ? '🔊' : '🔇';
}

function addMessage(content, isUser) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${isUser ? 'user' : 'agent'}`;
  messageDiv.innerHTML = `<div class="message-content">${content}</div>`;
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  if (!isUser && speakEnabled) {
    speak(content);
  }
}

function addTypingIndicator() {
  const typingDiv = document.createElement('div');
  typingDiv.className = 'message agent';
  typingDiv.id = 'typing-indicator';
  typingDiv.innerHTML = `
    <div class="typing-indicator">
      <span></span>
      <span></span>
      <span></span>
    </div>
  `;
  chatMessages.appendChild(typingDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
  const typingIndicator = document.getElementById('typing-indicator');
  if (typingIndicator) {
    typingIndicator.remove();
  }
}

async function sendMessage() {
  const message = userInput.value.trim();
  if (!message) return;

  addMessage(message, true);
  userInput.value = '';
  addTypingIndicator();

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: message })
    });

    const data = await response.json();
    removeTypingIndicator();

    if (data.response) {
      addMessage(data.response, false);
    } else {
      addMessage('Désolé, une erreur est survenue.', false);
    }
  } catch (e) {
    removeTypingIndicator();
    addMessage('Désolé, impossible de contacter le serveur.', false);
    console.error('Erreur:', e);
  }
}

sendBtn.addEventListener('click', sendMessage);
voiceBtn.addEventListener('click', toggleListening);
voiceInputBtn.addEventListener('click', toggleListening);
toggleSpeakBtn.addEventListener('click', toggleSpeak);

userInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') sendMessage();
});

addMessage('Bonjour ! Je suis l\'assistant virtuel de votre PME. Comment puis-je vous aider aujourd\'hui ?', false);
