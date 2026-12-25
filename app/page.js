"use client";
import { useEffect, useRef, useState } from "react";

/* ---------- Choices ---------- */

const HEROES = [
  { label: "Rabbit", emoji: "🐰" },
  { label: "Cat", emoji: "🐱" },
  { label: "Dragon", emoji: "🐉" },
  { label: "Robot", emoji: "🤖" },
  { label: "Unicorn", emoji: "🦄" },
  { label: "Puppy", emoji: "🐶" },
  { label: "Elephant", emoji: "🐘" },
  { label: "Fox", emoji: "🦊" },
];

const PLACES = [
  { label: "Forest", emoji: "🌲" },
  { label: "Beach", emoji: "🏖️" },
  { label: "Space", emoji: "🚀" },
  { label: "Castle", emoji: "🏰" },
  { label: "Jungle", emoji: "🌴" },
  { label: "Under the sea", emoji: "🐠" },
  { label: "Farm", emoji: "🚜" },
  { label: "Snow land", emoji: "⛄" },
];

const MOODS = [
  { label: "Funny", emoji: "😂" },
  { label: "Calm", emoji: "🌙" },
  { label: "Brave", emoji: "🦸" },
  { label: "Magical", emoji: "✨" },
  { label: "Kind", emoji: "💖" },
];

const LESSONS = [
  { label: "Just for fun", emoji: "🎈" },
  { label: "Sharing", emoji: "🤝" },
  { label: "Honesty", emoji: "🌟" },
  { label: "Courage", emoji: "💪" },
  { label: "Friendship", emoji: "🫶" },
  { label: "Healthy habits", emoji: "🍎" },
];

const AGES = [
  { value: "3-5", label: "3–5 years", emoji: "🧸" },
  { value: "6-8", label: "6–8 years", emoji: "🎒" },
  { value: "9-12", label: "9–12 years", emoji: "📚" },
];

const LENGTHS = [
  { value: "short", label: "Short (5 pages)", emoji: "⚡" },
  { value: "medium", label: "Medium (8 pages)", emoji: "📖" },
  { value: "long", label: "Long (12 pages)", emoji: "🏰" },
];

const LANGS = [
  { code: "en", label: "English", name: "English", voice: "en-US" },
  { code: "ta", label: "தமிழ்", name: "Tamil", voice: "ta-IN" },
  { code: "hi", label: "हिन्दी", name: "Hindi", voice: "hi-IN" },
  { code: "ml", label: "മലയാളം", name: "Malayalam", voice: "ml-IN" },
  { code: "te", label: "తెలుగు", name: "Telugu", voice: "te-IN" },
  { code: "es", label: "Español", name: "Spanish", voice: "es-ES" },
  { code: "fr", label: "Français", name: "French", voice: "fr-FR" },
  { code: "ar", label: "العربية", name: "Arabic", voice: "ar-SA" },
];

const LOADING_MESSAGES = [
  "Waking up the story fairies... 🧚",
  "Mixing colors for the pictures... 🎨",
  "Finding the perfect words... 📖",
  "Sprinkling magic dust... ✨",
  "Almost ready... 🌈",
];

const LIBRARY_KEY = "kidsStoryLibrary";

/* ---------- Helpers ---------- */

function emojiFor(list, label) {
  const found = list.find((x) => x.label === label);
  return found ? found.emoji : "📖";
}

function loadLibrary() {
  try {
    const list = JSON.parse(localStorage.getItem(LIBRARY_KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveLibrary(list) {
  try {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

// Same style and same seed on every page keeps the pictures looking like one book.
function imageUrl(story, index) {
  const style =
    "soft watercolor children's picture book illustration, bright friendly colors, cute, no text";
  const prompt = `${style}. ${story.characterDescription || ""} ${story.pages[index].imagePrompt}`.slice(0, 450);
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=800&height=520&model=flux&nologo=true&seed=${story.seed}`;
}

/* ---------- Look and feel ---------- */

function Styles() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&display=swap"
      />
      <style>{`
        .kid-font { font-family: 'Baloo 2', 'Segoe UI', system-ui, sans-serif; }
        @keyframes floaty { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
        @keyframes pop { 0% { transform: scale(.85); opacity: 0; } 70% { transform: scale(1.04); } 100% { transform: scale(1); opacity: 1; } }
        @keyframes pageIn { from { opacity: 0; transform: translateX(40px) rotate(1.5deg); } to { opacity: 1; transform: none; } }
        @keyframes twinkle { 0%,100% { opacity: .25; transform: scale(.8); } 50% { opacity: .9; transform: scale(1.15); } }
        @keyframes wiggle { 0%,100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        .floaty { animation: floaty 3s ease-in-out infinite; }
        .pop { animation: pop .35s ease-out both; }
        .page-in { animation: pageIn .45s ease-out both; }
        .twinkle { animation: twinkle 3s ease-in-out infinite; }
        .wiggle { animation: wiggle 1.2s ease-in-out infinite; }
        .shimmer { background: linear-gradient(110deg, #ede9fe 30%, #fdf4ff 50%, #ede9fe 70%); background-size: 200% 100%; animation: shimmer 2.2s linear infinite; }
      `}</style>
    </>
  );
}

function Backdrop() {
  const items = [
    ["⭐", "6%", "8%", "0s"],
    ["☁️", "78%", "5%", "1s"],
    ["🌙", "88%", "38%", "0.5s"],
    ["✨", "8%", "52%", "1.5s"],
    ["🎈", "90%", "72%", "2s"],
    ["🦋", "5%", "84%", "1s"],
  ];
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {items.map(([emoji, left, top, delay], i) => (
        <span
          key={i}
          className="twinkle absolute text-3xl"
          style={{ left, top, animationDelay: delay }}
        >
          {emoji}
        </span>
      ))}
    </div>
  );
}

function Option({ active, onClick, emoji, label }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={
        "flex items-center gap-2 rounded-2xl border-4 px-4 py-2 text-lg font-bold transition active:scale-95 " +
        (active
          ? "scale-105 border-purple-700 bg-purple-500 text-white shadow-lg"
          : "border-purple-100 bg-white text-purple-900 hover:border-purple-300")
      }
    >
      {emoji && <span className="text-2xl">{emoji}</span>}
      <span>{label}</span>
    </button>
  );
}

function Section({ title, children }) {
  return (
    <section className="mb-7">
      <h2 className="mb-3 text-xl font-extrabold text-purple-800">{title}</h2>
      <div className="flex flex-wrap gap-3">{children}</div>
    </section>
  );
}

/* ---------- Loading screen ---------- */

function Loading({ emoji, isLong }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((x) => (x + 1) % LOADING_MESSAGES.length), 3500);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="relative mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center p-6 text-center">
      <span className="floaty text-8xl">{emoji}</span>
      <h1 className="mt-6 text-3xl font-extrabold text-purple-700">Writing your story...</h1>
      <p className="mt-3 text-xl font-bold text-purple-500">{LOADING_MESSAGES[n]}</p>
      <p className="mt-6 text-base text-purple-400">
        {isLong
          ? "Long stories can take up to 2 minutes. Thank you for waiting!"
          : "This can take up to a minute. Please don't close the page."}
      </p>
    </div>
  );
}

/* ---------- Story picture ---------- */

function StoryImage({ src, emoji, onLoaded }) {
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (status !== "loading") return;
    const t = setTimeout(() => setStatus("error"), 60000);
    return () => clearTimeout(t);
  }, [status, attempt]);

  const url = attempt > 0 ? `${src}&retry=${attempt}` : src;

  function handleError() {
    clearTimeout(timer.current);
    if (attempt < 2) {
      timer.current = setTimeout(() => setAttempt((a) => a + 1), 4000);
    } else {
      setStatus("error");
    }
  }

  return (
    <div className="relative aspect-[800/520] w-full overflow-hidden rounded-2xl bg-purple-100">
      <img
        key={url}
        src={url}
        alt="Story picture"
        onLoad={() => {
          setStatus("done");
          if (onLoaded) onLoaded();
        }}
        onError={handleError}
        className={
          "absolute inset-0 h-full w-full object-cover transition-opacity duration-500 " +
          (status === "done" ? "opacity-100" : "opacity-0")
        }
      />
      {status !== "done" && (
        <div className="shimmer absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
          <span className="floaty text-6xl">{emoji}</span>
          {status === "loading" ? (
            <p className="font-bold text-purple-700">🎨 Painting the picture...</p>
          ) : (
            <>
              <p className="font-bold text-purple-700">The picture is taking a nap 😴</p>
              <button
                type="button"
                onClick={() => {
                  setAttempt((a) => a + 1);
                  setStatus("loading");
                }}
                className="rounded-xl bg-purple-500 px-4 py-2 font-bold text-white active:scale-95"
              >
                Try again
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Story reader ---------- */

function Reader({ story, saved, onSave, onExit, onNew }) {
  const [i, setI] = useState(0);
  const [loaded, setLoaded] = useState({});
  const [speaking, setSpeaking] = useState(false);
  const [voiceNote, setVoiceNote] = useState("");

  const total = story.pages.length;
  const page = story.pages[i];
  const last = i === total - 1;
  const langInfo = LANGS.find((l) => l.code === story.langCode) || LANGS[0];
  const rtl = story.langCode === "ar";

  function stopSpeech() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }

  // Stop reading when the page changes or the reader closes.
  useEffect(() => {
    stopSpeech();
    setVoiceNote("");
  }, [i]);
  useEffect(() => () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  // Load the next picture after this one is ready (free picture service is slow).
  useEffect(() => {
    if (!loaded[i]) return;
    const next = i + 1;
    if (next < total) {
      const img = new Image();
      img.src = imageUrl(story, next);
    }
  }, [loaded, i, total, story]);

  function toggleSpeech() {
    if (speaking) {
      stopSpeech();
      return;
    }
    if (!("speechSynthesis" in window)) {
      setVoiceNote("This browser cannot read stories aloud.");
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(page.text);
    u.lang = langInfo.voice;
    u.rate = 0.85;
    u.pitch = 1.1;
    const prefix = langInfo.voice.split("-")[0];
    const voices = window.speechSynthesis.getVoices();
    const match =
      voices.find((v) => v.lang === langInfo.voice) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (match) {
      u.voice = match;
      setVoiceNote("");
    } else if (voices.length > 0) {
      setVoiceNote(
        `No ${langInfo.name} voice was found on this computer. You can add one in Windows Settings > Time & language > Speech.`
      );
    }
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  }

  return (
    <div className="relative mx-auto max-w-xl p-4 pb-10">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="rounded-xl bg-white px-3 py-2 font-bold text-purple-700 shadow active:scale-95"
        >
          ⬅ Home
        </button>
        <button
          type="button"
          onClick={onSave}
          className={
            "rounded-xl px-3 py-2 font-bold shadow active:scale-95 " +
            (saved ? "bg-green-100 text-green-700" : "bg-white text-purple-700")
          }
        >
          {saved ? "✅ Saved" : "💾 Save story"}
        </button>
      </div>

      <h1 className="mb-1 text-center text-3xl font-extrabold text-purple-700" dir={rtl ? "rtl" : "ltr"}>
        {story.title}
      </h1>

      <div className="mb-3 flex items-center justify-center gap-2" aria-label="Pages">
        {story.pages.map((_, n) => (
          <button
            key={n}
            type="button"
            aria-label={`Go to page ${n + 1}`}
            onClick={() => setI(n)}
            className={
              "h-3 rounded-full transition-all " +
              (n === i ? "w-8 bg-purple-500" : n < i ? "w-3 bg-purple-300" : "w-3 bg-purple-100")
            }
          />
        ))}
      </div>

      <div key={i} className="page-in rounded-3xl border-4 border-purple-200 bg-white p-4 shadow-xl">
        <StoryImage
          src={imageUrl(story, i)}
          emoji={story.heroEmoji}
          onLoaded={() => setLoaded((l) => ({ ...l, [i]: true }))}
        />
        <p
          dir={rtl ? "rtl" : "ltr"}
          className="mt-4 text-2xl leading-relaxed text-purple-950 sm:text-3xl"
        >
          {page.text}
        </p>
        <p className="mt-2 text-right text-sm font-bold text-purple-300">
          Page {i + 1} of {total}
        </p>
      </div>

      <div className="mt-4 flex items-stretch gap-3">
        <button
          type="button"
          onClick={() => setI(i - 1)}
          disabled={i === 0}
          className="flex-1 rounded-2xl bg-purple-500 py-4 text-xl font-bold text-white shadow active:scale-95 disabled:bg-gray-300"
        >
          ⬅ Back
        </button>
        <button
          type="button"
          onClick={toggleSpeech}
          className={
            "rounded-2xl px-4 text-xl font-bold shadow active:scale-95 " +
            (speaking ? "wiggle bg-pink-500 text-white" : "bg-amber-300 text-amber-900")
          }
        >
          {speaking ? "⏹ Stop" : "🔊 Read"}
        </button>
        <button
          type="button"
          onClick={() => setI(i + 1)}
          disabled={last}
          className="flex-1 rounded-2xl bg-purple-500 py-4 text-xl font-bold text-white shadow active:scale-95 disabled:bg-gray-300"
        >
          Next ➡
        </button>
      </div>

      {voiceNote && (
        <p className="mt-3 rounded-xl bg-amber-100 p-3 text-base font-semibold text-amber-800">
          {voiceNote}
        </p>
      )}

      {last && (
        <div className="pop mt-6 rounded-3xl border-4 border-green-200 bg-green-50 p-5 text-center">
          <p className="text-4xl">🎉</p>
          <h2 className="mb-3 text-2xl font-extrabold text-green-700">The End!</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onNew}
              className="rounded-2xl bg-green-500 px-5 py-3 text-lg font-bold text-white shadow active:scale-95"
            >
              ✨ New story
            </button>
            <button
              type="button"
              onClick={() => setI(0)}
              className="rounded-2xl bg-white px-5 py-3 text-lg font-bold text-purple-700 shadow active:scale-95"
            >
              🔁 Read again
            </button>
            {!saved && (
              <button
                type="button"
                onClick={onSave}
                className="rounded-2xl bg-white px-5 py-3 text-lg font-bold text-purple-700 shadow active:scale-95"
              >
                💾 Save story
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Library ---------- */

function Library({ items, onOpen, onDelete, onBack }) {
  return (
    <div className="relative mx-auto max-w-xl p-4 pb-10">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 rounded-xl bg-white px-3 py-2 font-bold text-purple-700 shadow active:scale-95"
      >
        ⬅ Home
      </button>
      <h1 className="mb-4 text-3xl font-extrabold text-purple-700">📚 My stories</h1>
      {items.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-center text-lg font-semibold text-purple-500">
          No saved stories yet. Make a story and tap “Save story”.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((s) => {
            const lang = LANGS.find((l) => l.code === s.langCode) || LANGS[0];
            return (
              <div
                key={s.createdAt}
                className="flex items-center gap-3 rounded-2xl border-4 border-purple-100 bg-white p-3 shadow"
              >
                <span className="text-4xl">{s.heroEmoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg font-extrabold text-purple-800">{s.title}</p>
                  <p className="text-sm font-semibold text-purple-400">
                    {lang.name} · {s.pages.length} pages
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpen(s)}
                  className="rounded-xl bg-purple-500 px-3 py-2 font-bold text-white active:scale-95"
                >
                  Open
                </button>
                <button
                  type="button"
                  aria-label="Delete story"
                  onClick={() => onDelete(s)}
                  className="rounded-xl bg-red-100 px-3 py-2 font-bold text-red-600 active:scale-95"
                >
                  🗑
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- Main page ---------- */

export default function Home() {
  const [screen, setScreen] = useState("home"); // home | loading | reader | library
  const [name, setName] = useState("");
  const [hero, setHero] = useState("");
  const [place, setPlace] = useState("");
  const [mood, setMood] = useState("");
  const [lesson, setLesson] = useState("Just for fun");
  const [age, setAge] = useState("6-8");
  const [length, setLength] = useState("short");
  const [lang, setLang] = useState("en");
  const [story, setStory] = useState(null);
  const [error, setError] = useState("");
  const [library, setLibrary] = useState([]);

  useEffect(() => {
    setLibrary(loadLibrary());
  }, []);

  const ready = hero && place && mood;
  const isSaved = story ? library.some((s) => s.createdAt === story.createdAt) : false;

  async function makeStory() {
    setError("");
    setScreen("loading");
    try {
      const res = await fetch("/api/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hero, place, mood, name, lesson, age, length, language: lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setStory({
        ...data,
        langCode: lang,
        heroEmoji: emojiFor(HEROES, hero),
        seed: Math.floor(Math.random() * 100000),
        createdAt: Date.now(),
      });
      setScreen("reader");
    } catch (e) {
      setError(e.message || "Something went wrong.");
      setScreen("home");
    }
  }

  function toggleSave() {
    if (!story) return;
    let next;
    if (isSaved) {
      next = library.filter((s) => s.createdAt !== story.createdAt);
    } else {
      next = [story, ...library];
    }
    if (saveLibrary(next)) {
      setLibrary(next);
    } else {
      setError("Could not save the story on this browser.");
    }
  }

  function deleteStory(s) {
    if (!window.confirm("Delete this story?")) return;
    const next = library.filter((x) => x.createdAt !== s.createdAt);
    saveLibrary(next);
    setLibrary(next);
  }

  return (
    <div className="kid-font min-h-screen bg-gradient-to-b from-sky-100 via-pink-50 to-amber-50 text-purple-950">
      <Styles />
      <Backdrop />

      {screen === "loading" && <Loading emoji={emojiFor(HEROES, hero)} isLong={length === "long"} />}

      {screen === "reader" && story && (
        <Reader
          key={story.createdAt}
          story={story}
          saved={isSaved}
          onSave={toggleSave}
          onExit={() => setScreen("home")}
          onNew={() => setScreen("home")}
        />
      )}

      {screen === "library" && (
        <Library
          items={library}
          onOpen={(s) => {
            setStory(s);
            setScreen("reader");
          }}
          onDelete={deleteStory}
          onBack={() => setScreen("home")}
        />
      )}

      {screen === "home" && (
        <main className="relative mx-auto max-w-xl p-5 pb-32">
          <header className="mb-6 text-center">
            <p className="floaty text-6xl">📖</p>
            <h1 className="text-4xl font-extrabold text-purple-700">Story Magic</h1>
            <p className="mt-1 text-lg font-semibold text-purple-500">
              Pick your choices and I will write a story just for you!
            </p>
            <button
              type="button"
              onClick={() => setScreen("library")}
              className="mt-3 rounded-2xl bg-white px-4 py-2 font-bold text-purple-700 shadow active:scale-95"
            >
              📚 My stories ({library.length})
            </button>
          </header>

          <section className="mb-7">
            <h2 className="mb-3 text-xl font-extrabold text-purple-800">What is the hero’s name? (optional)</h2>
            <input
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 20))}
              placeholder="For example: Max"
              className="w-full rounded-2xl border-4 border-purple-100 bg-white px-4 py-3 text-lg font-bold text-purple-900 outline-none focus:border-purple-400"
            />
          </section>

          <Section title="1. Pick a hero">
            {HEROES.map((h) => (
              <Option key={h.label} active={hero === h.label} onClick={() => setHero(h.label)} emoji={h.emoji} label={h.label} />
            ))}
          </Section>

          <Section title="2. Pick a place">
            {PLACES.map((p) => (
              <Option key={p.label} active={place === p.label} onClick={() => setPlace(p.label)} emoji={p.emoji} label={p.label} />
            ))}
          </Section>

          <Section title="3. Pick a mood">
            {MOODS.map((m) => (
              <Option key={m.label} active={mood === m.label} onClick={() => setMood(m.label)} emoji={m.emoji} label={m.label} />
            ))}
          </Section>

          <Section title="4. What should the story teach?">
            {LESSONS.map((l) => (
              <Option key={l.label} active={lesson === l.label} onClick={() => setLesson(l.label)} emoji={l.emoji} label={l.label} />
            ))}
          </Section>

          <Section title="5. How old is the child?">
            {AGES.map((a) => (
              <Option key={a.value} active={age === a.value} onClick={() => setAge(a.value)} emoji={a.emoji} label={a.label} />
            ))}
          </Section>

          <Section title="6. How long is the story?">
            {LENGTHS.map((l) => (
              <Option key={l.value} active={length === l.value} onClick={() => setLength(l.value)} emoji={l.emoji} label={l.label} />
            ))}
          </Section>

          <Section title="7. Which language?">
            {LANGS.map((l) => (
              <Option key={l.code} active={lang === l.code} onClick={() => setLang(l.code)} label={l.label} />
            ))}
          </Section>

          {error && (
            <p className="mb-4 rounded-2xl bg-red-100 p-4 text-base font-bold text-red-700">{error}</p>
          )}

          <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-amber-50 via-amber-50 to-transparent p-4">
            <div className="mx-auto max-w-xl">
              <button
                type="button"
                disabled={!ready}
                onClick={makeStory}
                className="w-full rounded-2xl bg-green-500 py-4 text-2xl font-extrabold text-white shadow-xl transition active:scale-95 disabled:bg-gray-300"
              >
                {ready ? "✨ Make my story!" : "Pick a hero, place and mood"}
              </button>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
