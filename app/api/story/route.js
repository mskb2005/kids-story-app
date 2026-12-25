// This file runs on the server, so your secret key is never sent to the browser.

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "Missing GEMINI_API_KEY. Add it to the .env.local file." },
      { status: 500 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }

  // Keep inputs short and simple.
  const hero = String(body.hero || "").slice(0, 40);
  const place = String(body.place || "").slice(0, 40);
  const mood = String(body.mood || "").slice(0, 40);
  if (!hero || !place || !mood) {
    return Response.json({ error: "Please pick a hero, place and mood." }, { status: 400 });
  }

  // First choice model, then a backup if the first one is busy.
  // You can change them in .env.local with GEMINI_MODEL and GEMINI_FALLBACK_MODEL.
  const primary = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const fallback = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash";
  const models = [primary, fallback].filter((m, i, all) => m && all.indexOf(m) === i);

  const prompt = `You are a gentle children's storyteller for ages 4 to 8.
Safety rules: no violence, no scary or sad endings, no adult topics, no real people or brands. Always a happy, kind ending.
Write a short story with these choices:
- Hero: ${hero}
- Place: ${place}
- Mood: ${mood}

Use very simple words and short sentences.
Return ONLY JSON in exactly this shape:
{"title": "story title", "pages": [{"text": "2 or 3 short sentences", "imagePrompt": "a short picture description in soft watercolor children's book style"}]}
Write exactly 5 pages.`;

  let res = null;

  for (const model of models) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json" },
            }),
          }
        );
      } catch {
        res = null;
      }

      if (res && res.ok) break;

      if (res) {
        const detail = await res.text();
        console.error(`Gemini error (${model}, try ${attempt + 1}):`, res.status, detail);
      }

      // Only try again when the service is busy. Other errors will not fix themselves.
      const busy = !res || [429, 500, 503].includes(res.status);
      if (!busy) break;
      await wait(2000 * (attempt + 1));
    }
    if (res && res.ok) break;
  }

  if (!res || !res.ok) {
    return Response.json(
      { error: "The AI is busy right now. Please wait a minute and try again." },
      { status: 502 }
    );
  }

  try {
    const data = await res.json();
    let text = data.candidates[0].content.parts[0].text;
    text = text.replace(/```json|```/g, "").trim();
    const story = JSON.parse(text);
    if (!story.title || !Array.isArray(story.pages) || story.pages.length === 0) {
      throw new Error("Story shape is wrong");
    }
    return Response.json(story);
  } catch (e) {
    console.error("Parse error:", e);
    return Response.json({ error: "The story came back broken. Please try again." }, { status: 502 });
  }
}
