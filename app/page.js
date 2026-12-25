"use client";
import { useState } from "react";

const heroes = ["🐰 Rabbit", "🐱 Cat", "🐉 Dragon", "🤖 Robot"];
const places = ["🌲 Forest", "🏖️ Beach", "🚀 Space", "🏰 Castle"];
const moods = ["😂 Funny", "🌙 Calm", "🦸 Brave"];

function Choice({ title, options, value, onPick }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-bold mb-2">{title}</h2>
      <div className="flex flex-wrap gap-3">
        {options.map((o) => (
          <button
            key={o}
            onClick={() => onPick(o)}
            className={
              "px-4 py-3 rounded-2xl text-lg font-semibold border-4 " +
              (value === o
                ? "bg-purple-500 text-white border-purple-700"
                : "bg-white border-purple-200")
            }
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [hero, setHero] = useState("");
  const [place, setPlace] = useState("");
  const [mood, setMood] = useState("");
  const [story, setStory] = useState(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const ready = hero && place && mood;

  async function makeStory() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hero, place, mood }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setStory(data);
      setPageIndex(0);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function startOver() {
    setStory(null);
    setPageIndex(0);
    setError("");
  }

  // Story screen
  if (story) {
    const page = story.pages[pageIndex];
    const last = pageIndex === story.pages.length - 1;
    return (
      <main className="min-h-screen bg-yellow-50 text-gray-800 p-6 max-w-xl mx-auto">
        <h1 className="text-3xl font-extrabold mb-2 text-purple-700">
          {story.title}
        </h1>
        <p className="mb-4 text-purple-500 font-semibold">
          Page {pageIndex + 1} of {story.pages.length}
        </p>
        <div className="bg-white rounded-3xl border-4 border-purple-200 p-6 mb-6 min-h-48">
          <p className="text-2xl leading-relaxed">{page.text}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setPageIndex(pageIndex - 1)}
            disabled={pageIndex === 0}
            className="flex-1 py-4 rounded-2xl text-xl font-bold bg-purple-500 text-white disabled:bg-gray-300"
          >
            ⬅ Back
          </button>
          {last ? (
            <button
              onClick={startOver}
              className="flex-1 py-4 rounded-2xl text-xl font-bold bg-green-500 text-white"
            >
              🎉 New story
            </button>
          ) : (
            <button
              onClick={() => setPageIndex(pageIndex + 1)}
              className="flex-1 py-4 rounded-2xl text-xl font-bold bg-purple-500 text-white"
            >
              Next ➡
            </button>
          )}
        </div>
      </main>
    );
  }

  // Form screen
  return (
    <main className="min-h-screen bg-yellow-50 text-gray-800 p-6 max-w-xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-6 text-purple-700">
        ✨ Make my story
      </h1>
      <Choice title="Pick a hero" options={heroes} value={hero} onPick={setHero} />
      <Choice title="Pick a place" options={places} value={place} onPick={setPlace} />
      <Choice title="Pick a mood" options={moods} value={mood} onPick={setMood} />
      {error && (
        <p className="mb-4 p-3 rounded-xl bg-red-100 text-red-700 font-semibold">
          {error}
        </p>
      )}
      <button
        disabled={!ready || loading}
        onClick={makeStory}
        className="w-full py-4 rounded-2xl text-2xl font-bold bg-green-500 text-white disabled:bg-gray-300"
      >
        {loading ? "✨ Writing your story..." : "Make my story!"}
      </button>
    </main>
  );
}
