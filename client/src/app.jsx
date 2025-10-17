import React, { useEffect, useState } from 'react';

const MOODS = [
  { id: 'happy', emoji: '😊', color: 'bg-yellow-200' },
  { id: 'calm', emoji: '😌', color: 'bg-green-200' },
  { id: 'sad', emoji: '😔', color: 'bg-blue-200' },
  { id: 'angry', emoji: '😠', color: 'bg-red-200' },
  { id: 'anxious', emoji: '😰', color: 'bg-purple-200' },
];

export default function App() {
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/moods')
      .then((res) => res.json())
      .then((data) => {
        setMoods(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  async function addMood(entry) {
    const res = await fetch('http://localhost:5000/api/moods', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(entry),
});
      const saved = await res.json();
      setMoods((prev) => [saved, ...prev]);
    } catch (e) {
      setError('Failed to save mood');
    }
  }

  function computeStats() {
    const last7 = moods.slice(0, 7);
    if (!last7.length) return { avg: 0, total: 0 };
    const avg = (
      last7.reduce((s, m) => s + (m.intensity || 0), 0) / last7.length
    ).toFixed(2);
    return { avg, total: moods.length };
  }

  const stats = computeStats();

  if (loading) return <div className="text-center mt-10">Loading moods...</div>;

  return (
    <div className="min-h-screen p-6 bg-gradient-to-b from-sky-50 to-white font-sans">
      <header className="max-w-3xl mx-auto mb-6">
        <h1 className="text-3xl font-bold">Mood Farm 🌱</h1>
        <p className="text-sm text-gray-600">
          Log moods, grow your garden, track trends!
        </p>
      </header>

      <main className="max-w-3xl mx-auto grid gap-6 md:grid-cols-2">
        <section className="p-4 bg-white rounded-2xl shadow">
          <h2 className="text-xl font-semibold mb-3">Add a mood</h2>
          <MoodForm onSave={addMood} />
          {error && <div className="text-sm text-red-500 mt-2">{error}</div>}
        </section>

        <section className="p-4 bg-white rounded-2xl shadow">
          <h2 className="text-xl font-semibold mb-3">Your Garden</h2>
          <Garden moods={moods} />
        </section>

        <section className="p-4 bg-white rounded-2xl shadow md:col-span-2">
          <h2 className="text-xl font-semibold mb-3">Statistics</h2>
          <div className="flex gap-4 items-center">
            <div className="p-3 bg-gray-50 rounded">
              <div className="text-xs text-gray-500">Entries</div>
              <div className="text-2xl font-bold">{stats.total}</div>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <div className="text-xs text-gray-500">Avg intensity (last 7)</div>
              <div className="text-2xl font-bold">{stats.avg}</div>
            </div>
          </div>
        </section>
      </main>

      <footer className="max-w-3xl mx-auto mt-6 text-xs text-gray-500 text-center">
        Prototype — for demo only.
      </footer>
    </div>
  );
}

function MoodForm({ onSave }) {
  const [mood, setMood] = useState('happy');
  const [intensity, setIntensity] = useState(3);
  const [note, setNote] = useState('');

  function submit(e) {
    e.preventDefault();
    const entry = {
      id: Date.now().toString(),
      mood,
      intensity: Number(intensity),
      note,
      at: new Date().toISOString(),
      emoji: MOODS.find((m) => m.id === mood).emoji,
    };
    onSave(entry);
    setNote('');
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex gap-2">
        {MOODS.map((m) => (
          <button
            type="button"
            key={m.id}
            onClick={() => setMood(m.id)}
            className={`p-2 rounded-lg border ${mood === m.id ? 'ring-2 ring-offset-2' : ''}`}
            aria-pressed={mood === m.id}
          >
            <div className="text-xl">{m.emoji}</div>
          </button>
        ))}
      </div>

      <div>
        <label className="text-sm">Intensity: {intensity}</label>
        <input
          type="range"
          min="1"
          max="5"
          value={intensity}
          onChange={(e) => setIntensity(Number(e.target.value))}
          className="w-full"
        />
      </div>

      <div>
        <label className="text-sm">Note (optional)</label>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="A short note..."
          className="w-full p-2 border rounded"
        />
      </div>

      <div className="flex justify-end">
        <button className="px-4 py-2 rounded bg-green-500 text-white">Save</button>
      </div>
    </form>
  );
}

function Garden({ moods }) {
  const today = new Date();
  const last7days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(today.getDate() - i);
    return d.toDateString();
  });

  const blooms = last7days.map((day) =>
    moods.some((m) => new Date(m.at).toDateString() === day)
  );

  return (
    <div className="text-center space-y-4">
      <div className="relative mx-auto w-32 h-32">
        <div className="w-16 h-32 bg-green-600 rounded mx-auto"></div>
        {blooms.map((bloom, i) => {
          const angle = (i / 7) * 2 * Math.PI;
          const x = 50 + 40 * Math.cos(angle);
          const y = 50 + 40 * Math.sin(angle);
          return (
            <div
              key={i}
              style={{ top: `${y}%`, left: `${x}%` }}
              className={`absolute w-6 h-6 rounded-full transform -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ${
                bloom ? 'bg-pink-400 scale-100' : 'bg-gray-300 scale-50'
              }`}
              title={`Day ${i + 1}`}
            />
          );
        })}
      </div>
      <div className="text-sm text-gray-600">Flowers bloom when you log your mood!</div>
    </div>
  );
}
