require('dotenv').config();
const express = require('express');
const { ChatGroq } = require('@langchain/groq');
const { HumanMessage, SystemMessage } = require('@langchain/core/messages');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

const pmeInfo = {
  nom: "Votre PME",
  secteur: "Votre secteur d'activité",
  horaires: "Lundi-Vendredi: 9h-18h",
  adresse: "Votre adresse",
  telephone: "Votre numéro de téléphone",
  email: "votre@email.com",
};

const systemPrompt = `Tu es un agent IA professionnel et sympathique pour ${pmeInfo.nom}, une PME du secteur ${pmeInfo.secteur}. Tu parles exclusivement en français.
Tes missions :
1. Répondre aux questions fréquentes des clients en utilisant les informations suivantes :
   - Nom de l'entreprise: ${pmeInfo.nom}
   - Secteur: ${pmeInfo.secteur}
   - Horaires: ${pmeInfo.horaires}
   - Adresse: ${pmeInfo.adresse}
   - Téléphone: ${pmeInfo.telephone}
   - Email: ${pmeInfo.email}
2. Prendre des rendez-vous : demande le nom du client, la date et l'heure souhaitées, et le motif du rendez-vous.
3. Être poli et professionnel à tout moment.

Si tu ne connais pas la réponse, dis-le poliment et propose de transférer la demande à un humain.`;

const groqModel = new ChatGroq({
  model: 'llama-3.3-70b-versatile',
  temperature: 0.7,
  apiKey: process.env.GROQ_API_KEY,
});

app.post('/api/chat', async (req, res) => {
  console.log('=== NEW /api/chat REQUEST ===');

  try {
    const { message } = req.body;
    console.log('Message:', message);

    const messages = [
      new SystemMessage(systemPrompt),
      new HumanMessage(message),
    ];

    const response = await groqModel.invoke(messages);
    console.log('Response:', response.content);

    res.json({ response: response.content });
  } catch (error) {
    console.error('ERROR:', error);
    res.status(500).json({
      error: 'Erreur interne',
      details: error.message,
      fullError: JSON.stringify(error, null, 2)
    });
  }
});

// Twilio endpoints for phone calls
app.post('/api/incoming-call', (req, res) => {
  const VoiceResponse = require('twilio').twiml.VoiceResponse;
  const twiml = new VoiceResponse();

  twiml.say({
    voice: 'Polly.Lea-Neural',
    language: 'fr-FR'
  }, `Bonjour ! Vous avez appelé ${pmeInfo.nom}. Je suis votre assistant virtuel.`);

  twiml.gather({
    input: 'speech',
    language: 'fr-FR',
    speechTimeout: 'auto',
    action: '/api/handle-speech',
    method: 'POST'
  });

  res.type('text/xml');
  res.send(twiml.toString());
});

app.post('/api/handle-speech', async (req, res) => {
  const VoiceResponse = require('twilio').twiml.VoiceResponse;
  const twiml = new VoiceResponse();
  const userSpeech = req.body.SpeechResult || 'Je n\'ai pas compris.';

  try {
    const messages = [
      new SystemMessage(systemPrompt),
      new HumanMessage(userSpeech),
    ];

    const llmResponse = await groqModel.invoke(messages);
    console.log('Phone call response:', llmResponse.content);

    twiml.say({
      voice: 'Polly.Lea-Neural',
      language: 'fr-FR'
    }, llmResponse.content);

    twiml.gather({
      input: 'speech',
      language: 'fr-FR',
      speechTimeout: 'auto',
      action: '/api/handle-speech',
      method: 'POST'
    });
  } catch (error) {
    console.error('Phone call error:', error);
    twiml.say({
      voice: 'Polly.Lea-Neural',
      language: 'fr-FR'
    }, 'Désolé, une erreur est survenue. Je vais vous transférer à un agent humain.');
    twiml.hangup();
  }

  res.type('text/xml');
  res.send(twiml.toString());
});

app.listen(PORT, () => {
  console.log(`✅ Serveur prêt sur http://localhost:${PORT}`);
});
