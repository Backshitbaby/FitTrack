// FITTRACK AI backend. Keep OPENAI_API_KEY on the server; never put it in index.html.
// Run: npm install express cors dotenv openai && node server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const OpenAI = require('openai');
const app = express();
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || true }));
app.use(express.json({ limit: '12mb' }));
app.get('/health', (_req, res) => res.json({ ok: true, service: 'FITTRACK AI' }));
app.post('/api/analyze-food', async (req, res) => {
  try {
    const { image, notes = '' } = req.body || {};
    if (!image || !/^data:image\/(jpeg|jpg|png|webp);base64,/.test(image)) return res.status(400).json({ error: 'Skicka en JPG-, PNG- eller WebP-bild.' });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
      input: [{ role: 'user', content: [
        { type: 'input_text', text: `Analysera maten på bilden för en tränings- och kostdagbok. ${notes ? 'Användarens extra information: ' + notes : ''} Uppskatta synliga livsmedel och portionsstorlekar. Gissa inte dolda ingredienser; markera osäkerhet. Returnera ENDAST giltig JSON med exakt denna struktur: {"name":"kort måltidsnamn på svenska","items":[{"food":"livsmedel","portion_g":0,"calories":0,"protein_g":0,"carbs_g":0,"fat_g":0}],"total":{"calories":0,"protein_g":0,"carbs_g":0,"fat_g":0},"confidence":"låg|medel|hög","notes":"kort förklaring av uppskattningen"}. Näringsvärden ska vara rimliga uppskattningar, inte exakta mätningar. Alla totaler ska summera items.` },
        { type: 'input_image', image_url: image }
      ] }],
      text: { format: { type: 'json_object' } }
    });
    const raw = response.output_text;
    res.json(JSON.parse(raw));
  } catch (e) { console.error(e); res.status(500).json({ error: 'AI-analysen misslyckades. Försök igen.' }); }
});
app.post('/api/coach', async (req, res) => {
  try {
    const { message, context = {} } = req.body || {};
    if (!message || typeof message !== 'string') return res.status(400).json({ error: 'Skriv ett meddelande.' });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
      instructions: 'Du är FITTRACK, en vänlig och ansvarsfull träningscoach på svenska. Hjälp med gym, badminton, matvanor, återhämtning och rimliga mål. Var tydlig med osäkerhet. Uppmuntra inte extrema dieter, överträning eller kosttillskott som ersättning för mat. Ge inte medicinska diagnoser.',
      input: `Användarens sammanfattning från FitTrack: ${JSON.stringify(context)}\n\nFråga: ${message}`
    });
    res.json({ reply: response.output_text });
  } catch (e) { console.error(e); res.status(500).json({ error: 'AI-coachen kunde inte svara just nu.' }); }
});
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`FITTRACK AI backend listening on ${port}`));
