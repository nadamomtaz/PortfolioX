const { httpError } = require('./httpError');

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';

const callGemini = async ({ system, contents, schema, temperature = 0.4 }) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;

  if (!apiKey || !model) {
    throw httpError(
      503,
      'AI is not configured. Add GEMINI_API_KEY and GEMINI_MODEL to the backend .env file.'
    );
  }

  const send = (name) =>
    fetch(`${GEMINI_URL}/${encodeURIComponent(name)}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: {
          temperature,
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      }),
      signal: AbortSignal.timeout(90000),
    });

  let res;
  try {
    res = await send(model);
    // لو الموديل الأساسي عليه ضغط، نجرب الاحتياطي
    if (res.status === 503) res = await send(FALLBACK_MODEL);
  } catch {
    throw httpError(504, 'The AI took too long to respond. Please try again.');
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    console.error('Gemini error:', res.status, body?.error?.message);

    if (res.status === 429) {
      throw httpError(429, 'The AI quota is used up for now. Please wait a minute and try again.');
    }
    if (res.status === 404) {
      throw httpError(503, 'The model name in GEMINI_MODEL was not found. Check your .env file.');
    }
    if (res.status === 400 || res.status === 403) {
      throw httpError(503, 'The AI request was rejected. Check GEMINI_API_KEY and GEMINI_MODEL in your .env file.');
    }
    throw httpError(502, 'The AI service failed. Please try again.');
  }

  const data = await res.json();
  const text = (data?.candidates?.[0]?.content?.parts || [])
    .filter((p) => !p.thought)
    .map((p) => p.text || '')
    .join('');

  if (!text) {
    throw httpError(502, 'The AI returned an empty answer. Please try again.');
  }

  try {
    return JSON.parse(text);
  } catch {
    throw httpError(502, 'The AI returned an invalid answer. Please try again.');
  }
};

module.exports = { callGemini };