// This file runs on the server, so your secret key is never sent to the browser.

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const LANGUAGES = {
  en: "English",
  ta: "Tamil",
  hi: "Hindi",
  ml: "Malayalam",
  te: "Telugu",
  es: "Spanish",
  fr: "French",
  ar: "Arabic",
};

const PAGE_COUNTS = { short: 5, medium: 8, long: 12 };

const AGE_RULES = {
  "3-5": "children aged 3 to 5. Use very simple words. Each page has 1 or 2 very short sentences.",
  "6-8": "children aged 6 to 8. Use simple words. Each page has 2 or 3 short sentences.",
  "9-12": "children aged 9 to 12. Use richer words and more detail. Each page has 3 to 5 sentences.",
};

// Keep short text safe: no new lines, quotes or brackets.
function clean(value, max = 40) {
  return String(value || "")
    .replace(/[\r\n\t{}<>"`\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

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

  const hero = clean(body.hero);
  const place = clean(body.place);
  const mood = clean(body.mood);
  const name = clean(body.name, 20);
  const lesson = clean(body.lesson);
  if (!hero || !place || !mood) {
    return Response.json({ error: "Please pick a hero, place and mood." }, { status: 400 });
  }

  const langCode = LANGUAGES[body.language] ? body.language : "en";
  const language = LANGUAGES[langCode];
  const pageCount = PAGE_COUNTS[body.length] || 5;
  const ageRule = AGE_RULES[body.age] || AGE_RULES["6-8"];
  const wantsLesson = lesson && lesson.toLowerCase() !== "just for fun";

  // First choice model, then a backup if the first one is busy.
  // You can change them in .env.local with GEMINI_MODEL and GEMINI_FALLBACK_MODEL.
  const primary = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const fallback = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash";
  const models = [primary, fallback].filter((m, i, all) => m && all.indexOf(m) === i);

  const prompt = `You are a gentle, creative children's storyteller. Write for ${ageRule}
Safety rules: no violence, nothing scary, no sad endings, no adult topics, no real people, no brands. Always a happy, kind ending.

Story choices:
- Hero: a ${hero}${name ? ` called ${name}` : ""}
- Place: ${place}
- Mood: ${mood}${wantsLesson ? `\n- Gentle lesson to weave in naturally, without preaching: ${lesson}` : ""}

Language rule: write the title and all page text in ${language}. Write "characterDescription" and every "imagePrompt" in English only.

The story has exactly ${pageCount} pages with a clear beginning, middle and a happy ending. Every page moves the story forward.
"characterDescription": one English sentence that says how the hero looks (colors, clothes). It is used in every picture so the hero looks the same.
"imagePrompt": one short English sentence that says what the picture on that page shows. Do not put any text or words inside the picture.

Return ONLY JSON in exactly this shape:
{"title": "story title", "characterDescription": "how the hero looks", "pages": [{"text": "page text", "imagePrompt": "what the picture shows"}]}`;

  let story = null;
  let lastProblem = "";

  for (const model of models) {
    for (let attempt = 0; attempt < 3; attempt++) {
      let res = null;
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
              generationConfig: {
                responseMimeType: "application/json",
                maxOutputTokens: 12000,
              },
            }),
          }
        );
      } catch {
        res = null;
      }

      if (res && res.ok) {
        try {
          const data = await res.json();
          let text = data.candidates[0].content.parts[0].text;
          text = text.replace(/```json|```/g, "").trim();
          const parsed = JSON.parse(text);
          if (parsed.title && Array.isArray(parsed.pages) && parsed.pages.length > 0) {
            story = {
              title: String(parsed.title),
              characterDescription: String(parsed.characterDescription || ""),
              language: langCode,
              pages: parsed.pages.slice(0, pageCount).map((p) => ({
                text: String(p.text || ""),
                imagePrompt: String(p.imagePrompt || ""),
              })),
            };
            break;
          }
          lastProblem = "shape";
        } catch (e) {
          lastProblem = "parse";
          console.error(`Could not read the story (${model}, try ${attempt + 1}):`, e.message);
        }
        await wait(1000);
        continue;
      }

      if (res) {
        const detail = await res.text();
        lastProblem = String(res.status);
        console.error(`Gemini error (${model}, try ${attempt + 1}):`, res.status, detail);
      }

      // Only try again when the service is busy. Other errors will not fix themselves.
      const busy = !res || [429, 500, 503].includes(res.status);
      if (!busy) break;
      await wait(2000 * (attempt + 1));
    }
    if (story) break;
  }

  if (!story) {
    const message =
      lastProblem === "parse" || lastProblem === "shape"
        ? "The story came back broken. Please try again."
        : "The AI is busy right now. Please wait a minute and try again.";
    return Response.json({ error: message }, { status: 502 });
  }

  return Response.json(story);
}
