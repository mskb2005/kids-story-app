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
  const ready = hero && place && mood;

  return (
    <main className="min-h-screen bg-yellow-50 text-gray-800 p-6 max-w-xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-6 text-purple-700">
        ✨ Make my story
      </h1>
      <Choice title="Pick a hero" options={heroes} value={hero} onPick={setHero} />
      <Choice title="Pick a place" options={places} value={place} onPick={setPlace} />
      <Choice title="Pick a mood" options={moods} value={mood} onPick={setMood} />
      <button
        disabled={!ready}
        onClick={() => alert(`Story: ${hero} in ${place}, ${mood}`)}
        className="w-full py-4 rounded-2xl text-2xl font-bold bg-green-500 text-white disabled:bg-gray-300"
      >
        Make my story!
      </button>
    </main>
  );
}

