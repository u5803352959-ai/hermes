# Agent IA pour PME

Un agent IA intelligent avec interface web, capacités vocales et intégration téléphonique (via Twilio) pour répondre aux questions des clients et prendre des rendez-vous pour votre PME.

## Fonctionnalités principales

- 🌐 Interface web moderne et responsive
- 🤖 IA avec système de fallback: utilise Groq (llama-3.3-70b-versatile)
- 📞 Réponse aux appels téléphoniques (via Twilio - configuration requise)
- 📅 Prendre des rendez-vous
- 🇫🇷 Parle exclusivement en français
- 🎤 Reconnaissance vocale (web et téléphone)
- 🔊 Synthèse vocale (web et téléphone)
- ✨ Indicateur de saisie en temps réel
- 📱 Design mobile-friendly

## Installation

1. Clonez le projet
2. Installez les dépendances :
   ```bash
   npm install
   ```

## Configuration

1. Les clés API sont déjà configurées dans le fichier `.env`
2. Personnalisez les informations de votre PME dans le fichier `index.js` (objet `pmeInfo`) :
   - nom
   - secteur
   - horaires
   - adresse
   - téléphone
   - email

## Utilisation

### Interface web

1. Lancez le serveur :
   ```bash
   npm start
   ```
2. Ouvrez votre navigateur et allez sur http://localhost:3000

### Appels téléphoniques (Twilio)

Pour que l'agent réponde aux appels téléphoniques :

1. Créez un compte sur [Twilio](https://www.twilio.com/)
2. Achetez un numéro de téléphone Twilio
3. Installez [ngrok](https://ngrok.com/) pour exposer votre serveur local
4. Lancez ngrok :
   ```bash
   ngrok http 3000
   ```
5. Dans la console Twilio, configurez votre numéro :
   - "A Call Comes In" → "Webhook"
   - URL : `https://[votre-ngrok-id].ngrok.io/api/incoming-call`
   - Méthode : HTTP POST
6. Appelez votre numéro Twilio et parlez à l'agent !

## Technologies utilisées

- Node.js
- Express.js
- LangChain
- Groq API (llama-3.3-70b-versatile)
- Twilio (pour les appels téléphoniques - optionnel)
- HTML/CSS/JavaScript
- Web Speech API (pour la voix web)
