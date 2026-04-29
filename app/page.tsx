"use client";
import { useState } from 'react';

export default function Page() {
  const [mood, setMood] = useState('');
  const [result, setResult] = useState<{ hex: string, brandName: string, philosophy: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const generateBranding = async () => {
    if (!mood) return alert("Please enter your current mood!");
    setLoading(true);
    try {
      const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Mood: "${mood}". Based on this mood, suggest a brand color. Return ONLY a JSON object with: {"hex": "#colorcode", "brandName": "creative name", "philosophy": "explanation in English (max 2 sentences)"}`
            }]
          }]
        })
      });

      const data = await response.json();
      const rawText = data.candidates[0].content.parts[0].text;
      const jsonResponse = JSON.parse(rawText.replace(/```json|```/g, ""));
      setResult(jsonResponse);
    } catch (error) {
      console.error("Error generating branding:", error);
      alert("Failed to generate. Please check your API Key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-700" 
          style={{ backgroundColor: result ? result.hex : '#f3f4f6' }}>
      <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full text-center">
        <h1 className="text-3xl font-bold mb-2 text-gray-800">Mood2Color AI</h1>
        <p className="text-gray-600 mb-6">Transform your mood into a professional brand identity.</p>
        
        <textarea
          className="w-full p-3 border-2 border-gray-200 rounded-lg mb-4 focus:border-blue-500 outline-none text-gray-700"
          placeholder="How are you feeling today? (e.g., 'Calm and professional' or 'Energetic and bold')"
          rows={3}
          value={mood}
          onChange={(e) => setMood(e.target.value)}
        />

        <button
          onClick={generateBranding}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50"
        >
          {loading ? 'Analyzing Mood...' : 'Generate Brand Identity'}
        </button>

        {result && (
          <div className="mt-8 p-4 bg-gray-50 rounded-xl border border-gray-100 animate-fade-in">
            <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Suggested Brand Name</div>
            <div className="text-2xl font-bold text-gray-900 mb-2">{result.brandName}</div>
            <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Color Hex</div>
            <div className="text-xl font-mono font-bold mb-4" style={{ color: result.hex }}>{result.hex}</div>
            <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Philosophy</div>
            <p className="text-gray-700 text-sm leading-relaxed italic">"{result.philosophy}"</p>
          </div>
        )}
      </div>
      <footer className="mt-8 text-gray-500 text-xs">
        Full Stack Developer Recruitment - Stage 2
      </footer>
    </main>
  );
}