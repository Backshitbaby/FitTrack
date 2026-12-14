# FITTRACK 2.0

Dark, lime-accented fitness PWA for gym, badminton, food logging, hydration and creatine routines. Data is stored locally in the browser and can be exported/imported as JSON.

## Frontend on GitHub Pages
Upload the contents of this folder to the root of your `fittrack` repository (not the enclosing folder and not the ZIP). GitHub Pages serves `index.html`.

## AI features require a backend
The food photo scanner and AI coach are included in the interface, but they will not make live AI calls until the backend is deployed. GitHub Pages is static hosting and cannot safely store an OpenAI API key.

1. Deploy this folder's Node backend on a Node hosting service that supports environment variables.
2. Set environment variable `OPENAI_API_KEY` to your own OpenAI API key. Optionally set `OPENAI_MODEL` (default `gpt-4.1-mini`), `FRONTEND_ORIGIN` (for example `https://backshitbaby.github.io`) and `PORT`.
3. Install dependencies with `npm install`, then start with `npm start`.
4. Confirm `https://YOUR-BACKEND/health` returns `{ "ok": true, ... }`.
5. In FITTRACK open **Mer → AI-anslutning**, enter the backend base URL (without a trailing slash), and save.

Never put the OpenAI API key in `index.html`, GitHub, or the app's settings. API usage may incur charges. Keep an eye on usage limits. The scanner estimates visible foods and portions from a photo; estimates can be wrong, especially with hidden ingredients, oils, sauces and portion sizes. Review and edit the values before saving.

## Privacy and data
Workout and meal logs are stored in the browser's local storage on that device. The photo is sent to your configured backend for analysis when you press the AI scan button. The coach sends the question and a short summary of recent app data to the backend. Do not upload sensitive images or information.

## PWA
`manifest.webmanifest`, `sw.js` and `icon.svg` enable installability/offline caching on supported browsers. After updates, the service worker cache version should be bumped in `sw.js` if stale files persist.
