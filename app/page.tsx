'use client';

import React, { useState, useEffect, useRef } from 'react';
import { toPng } from 'html-to-image';

const App = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastFormat, setLastFormat] = useState('');
  const [zodiac, setZodiac] = useState('Dragon');
  const [fortuneType, setFortuneType] = useState('Weekly');
  const [currentPage, setCurrentPage] = useState(1);
  const cardRef = useRef<HTMLDivElement>(null);
  const [apiKey, setApiKey] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [keyVisible, setKeyVisible] = useState(false);
  const [keySaved, setKeySaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [theme, setTheme] = useState('darkGold');
  const [allResults, setAllResults] = useState<{format: string; threadPost: string}[]>([]);
  const [testingAll, setTestingAll] = useState(false);

  const themes: Record<string, { label: string; bg: string; accent: string; accentRgba: string; text: string; border: string; starFill: string }> = {
    darkGold: { label: '🌙 Dark Gold', bg: '#0e0a06', accent: '#d4a843', accentRgba: 'rgba(212,168,67,', text: '#e8dcc8', border: '#7a6028', starFill: '#d4a843' },
    midnight: { label: '🌊 Midnight', bg: '#070d1a', accent: '#7eb8da', accentRgba: 'rgba(126,184,218,', text: '#dce8f0', border: '#2a4a6b', starFill: '#7eb8da' },
    crimson: { label: '🔥 Crimson', bg: '#140608', accent: '#c45c5c', accentRgba: 'rgba(196,92,92,', text: '#f0dcd0', border: '#6b2a2a', starFill: '#c45c5c' },
    forest: { label: '🌿 Forest', bg: '#060e08', accent: '#6aad7b', accentRgba: 'rgba(106,173,123,', text: '#d8eadc', border: '#2a5e38', starFill: '#6aad7b' },
    royal: { label: '👑 Royal', bg: '#0e0818', accent: '#a07cd4', accentRgba: 'rgba(160,124,212,', text: '#e0d6f0', border: '#4a2e7a', starFill: '#a07cd4' },
    ivory: { label: '☁️ Ivory', bg: '#f5f0e8', accent: '#8a7450', accentRgba: 'rgba(138,116,80,', text: '#2a2218', border: '#c4b898', starFill: '#8a7450' },
  };

  const T = themes[theme];

  const [fortune, setFortune] = useState({
    hook: "Your restless energy isn't chaos — it's your destiny asking you to evolve.",
    insight: "Career decisions you've been postponing are ready to surface. Relationships deepen when you stop performing strength and start sharing truth.",
    advice: "Your vulnerability is your real power.",
    threadPost: ""
  });

  const zodiacData = [
    { name: 'Rat', base: 1996 }, { name: 'Ox', base: 1997 },
    { name: 'Tiger', base: 1998 }, { name: 'Rabbit', base: 1999 },
    { name: 'Dragon', base: 2000 }, { name: 'Snake', base: 2001 },
    { name: 'Horse', base: 2002 }, { name: 'Goat', base: 2003 },
    { name: 'Monkey', base: 2004 }, { name: 'Rooster', base: 2005 },
    { name: 'Dog', base: 2006 }, { name: 'Pig', base: 2007 }
  ];

  const zodiacEmoji: Record<string, string> = {
    'Rat': '🐀', 'Ox': '🐂', 'Tiger': '🐅', 'Rabbit': '🐇',
    'Dragon': '🐉', 'Snake': '🐍', 'Horse': '🐎', 'Goat': '🐐',
    'Monkey': '🐒', 'Rooster': '🐓', 'Dog': '🐕', 'Pig': '🐖'
  };

  const grainTexture = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.12'/%3E%3C/svg%3E")`;
  const starHex = T.starFill.replace('#', '%23');
  const starTexture = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='130' height='130'%3E%3Ccircle cx='12' cy='18' r='0.9' fill='${starHex}' opacity='0.28'/%3E%3Ccircle cx='58' cy='7' r='0.5' fill='${starHex}' opacity='0.2'/%3E%3Ccircle cx='95' cy='28' r='0.7' fill='${starHex}' opacity='0.18'/%3E%3Ccircle cx='28' cy='62' r='0.6' fill='${starHex}' opacity='0.22'/%3E%3Ccircle cx='72' cy='50' r='0.4' fill='${starHex}' opacity='0.28'/%3E%3Ccircle cx='115' cy='75' r='0.8' fill='${starHex}' opacity='0.16'/%3E%3Ccircle cx='6' cy='95' r='0.5' fill='${starHex}' opacity='0.22'/%3E%3Ccircle cx='48' cy='108' r='0.7' fill='${starHex}' opacity='0.18'/%3E%3Ccircle cx='88' cy='100' r='0.5' fill='${starHex}' opacity='0.26'/%3E%3Ccircle cx='120' cy='118' r='0.6' fill='${starHex}' opacity='0.2'/%3E%3C/svg%3E")`;

  const getCurrentDate = () => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: '2-digit' };
    return new Date().toLocaleDateString('en-US', options).toUpperCase();
  };

  const getYearsForZodiac = (zodiacName: string) => {
    const item = zodiacData.find(z => z.name === zodiacName);
    if (!item) return '';
    const adultCutoff = new Date().getFullYear() - 18;
    let latest = item.base;
    while (latest + 12 <= adultCutoff) latest += 12;
    const years = [];
    for (let i = 0; i < 5; i++) {
      years.push(`'${(latest - i * 12).toString().slice(-2)}`);
    }
    return years.reverse().join(' · ');
  };

  const getYearsCompact = (zodiacName: string) => {
    const item = zodiacData.find(z => z.name === zodiacName);
    if (!item) return '';
    const adultCutoff = new Date().getFullYear() - 18;
    let latest = item.base;
    while (latest + 12 <= adultCutoff) latest += 12;
    const years = [];
    for (let i = 0; i < 5; i++) {
      years.push(`'${(latest - i * 12).toString().slice(-2)}`);
    }
    return years.reverse().join(', ');
  };

  useEffect(() => {
    const saved = localStorage.getItem('gemini_api_key');
    if (saved) { setApiKey(saved); setApiKeyInput(saved); }
  }, []);

  const saveApiKey = () => {
    const trimmed = apiKeyInput.trim();
    if (!trimmed) return;
    localStorage.setItem('gemini_api_key', trimmed);
    setApiKey(trimmed);
    setKeySaved(true);
    setTimeout(() => setKeySaved(false), 2000);
  };

  const clearApiKey = () => {
    localStorage.removeItem('gemini_api_key');
    setApiKey('');
    setApiKeyInput('');
  };

  const getPostFormats = () => {
    const years = getYearsCompact(zodiac);
    const emoji = zodiacEmoji[zodiac];
    return [
      {
        name: 'therapy',
        structure: `"${emoji} ${zodiac} (${years})\\n\\n[Bold observation that makes ${zodiac} feel SEEN]\\n[What this means for their ${fortuneType.toLowerCase()} — a real scenario]\\n[Uncomfortable but healing truth] 🔥\\n[Direct therapist advice]\\n\\nYour birth year is just one pillar.\\nI read all four — year, month, day, hour.\\n🔮 Book your reading — link in my bio\\n\\n#saju #koreandestiny #unmyungtherapy #${zodiac.toLowerCase()} #destinyreading #zodiac"`,
      },
      {
        name: 'question',
        structure: `"${emoji} ${zodiac} (${years})\\n\\n[Ask a provocative yes/no question that ${zodiac} people secretly struggle with]\\n\\n[2-3 lines explaining WHY they feel this way — rooted in their Saju animal traits. Each line on its own line.]\\n\\nThat's your birth-year pillar talking.\\nImagine what your full Four Pillars reveal.\\n🔮 DM me or tap the link in my bio\\n\\n#saju #koreandestiny #unmyungtherapy #${zodiac.toLowerCase()} #fourpillars #zodiac"`,
      },
      {
        name: 'myth',
        structure: `"${emoji} ${zodiac} (${years})\\n\\nPeople think ${zodiac} is [common stereotype].\\nThe truth? [Reveal the real Saju insight — specific, surprising]\\n\\n[2 lines of deeper ${fortuneType.toLowerCase()} reading — personal, concrete]\\n\\nThis is just from your birth year.\\nYour birth month + day + hour tell a completely different story.\\n🔮 Full reading — link in my bio\\n\\n#saju #koreandestiny #unmyungtherapy #${zodiac.toLowerCase()} #sajureading #zodiac"`,
      },
      {
        name: 'warning',
        structure: `"⚠️ ${zodiac} (${years})\\n\\n[A direct, slightly urgent warning for ${zodiac} this ${fortuneType.toLowerCase()} — specific situation]\\n\\n[Why this matters — connect to ${zodiac}'s Saju traits]\\n[What to watch for — concrete, actionable]\\n[Silver lining or hidden opportunity]\\n\\nThis is your birth-year energy only.\\nYour full Saju chart shows the complete picture.\\n🔮 Get your reading — link in my bio\\n\\n#saju #koreandestiny #unmyungtherapy #${zodiac.toLowerCase()} #destinyreading #zodiac"`,
      },
      {
        name: 'storytelling',
        structure: `"${emoji} ${zodiac} (${years})\\n\\n[Start with 'I once read a ${zodiac} who...' — tell a brief 2-line anonymized story from a reading that ${zodiac} people will relate to]\\n\\n[Connect the story to this ${fortuneType.toLowerCase()}'s energy — what ${zodiac} should know right now]\\n[End with a punchy one-liner]\\n\\nBirth year = 1 of 4 pillars.\\nThe real answers are in your full chart.\\n🔮 Book yours — link in my bio\\n\\n#saju #koreandestiny #unmyungtherapy #${zodiac.toLowerCase()} #sajustory #zodiac"`,
      },
    ];
  };

  const buildSystemPrompt = (format: { name: string; structure: string }) => {
    return `You are Ksaju Kim — a real Korean destiny therapist, not a horoscope bot. You run "Unmyung Therapy" and analyze fate using the Korean Saju (四柱) system: the Four Pillars of birth year, month, day, and hour.

Your voice: Direct, slightly poetic, occasionally blunt. Like a wise older friend who reads destiny. You speak from experience, not templates. You reference real life — work stress, relationship patterns, self-doubt, ambition — not vague "energies" or "vibrations".

BANNED PHRASES (NEVER use):
- "embrace your unique perspective" / "untapped potential" / "step outside your comfort zone"
- "trust the process" / "the universe has plans" / "gentle strength"
- Any phrase that could apply to literally anyone

Generate ${fortuneType.toLowerCase()} content for ${zodiac}.

Rules:
- ALL English, NO Korean characters
- Be SPECIFIC to ${zodiac}'s actual personality in Korean Saju tradition
- "hook": ONE provocative sentence (max 15 words). Must trigger "how did they know?" Examples: "That project you keep postponing? Your destiny says this week or never." / "You smiled through last week. Your pillar says you were drowning."
- "insight": TWO sentences max (total max 35 words). Connect a SPECIFIC ${zodiac} trait to a REAL situation. Name the tension, then the destiny insight.
- "advice": ONE sentence, max 10 words. Raw, therapeutic. Not motivational-poster. Examples: "Stop performing okay. You're not." / "The answer was always no."
- "threadPost": This post uses the "${format.name}" format. Follow this structure EXACTLY with \\n for line breaks:

${format.structure}

threadPost rules:
- 400-600 characters total
- Each line must be its OWN line (use \\n). NEVER combine multiple sentences on one line.
- Add 1-2 emojis naturally within the insight lines
- The CTA block (last 3 lines before hashtags) must match the structure above EXACTLY
- Vary your sentence rhythm: mix short punchy lines with slightly longer ones
- Sound like a REAL person, not a content template

Output ONLY this JSON:
{ "hook": "...", "insight": "...", "advice": "...", "threadPost": "..." }`;
  };

  const callGemini = async (systemPrompt: string, userPrompt: string) => {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: userPrompt }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: { responseMimeType: "application/json" }
      })
    });
    const data = await response.json();
    if (data.error) throw new Error(`API ${data.error.code}: ${data.error.message}`);
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('No response');
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed[0] : parsed;
  };

  const generateSaju = async () => {
    if (!apiKey) { setError('API 키를 먼저 입력하고 SAVE 해주세요.'); return; }
    setLoading(true);
    setError('');
    setAllResults([]);
    const years = getYearsCompact(zodiac);
    const formats = getPostFormats();
    const chosenFormat = formats[Math.floor(Math.random() * formats.length)];
    const systemPrompt = buildSystemPrompt(chosenFormat);
    const userPrompt = `${fortuneType} destiny post for ${zodiac} (${years}). JSON only.`;

    try {
      const result = await callGemini(systemPrompt, userPrompt);
      setFortune(result);
      setLastFormat(chosenFormat.name);
      setCurrentPage(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류');
    } finally { setLoading(false); }
  };

  const generateAllFormats = async () => {
    if (!apiKey) { setError('API 키를 먼저 입력하고 SAVE 해주세요.'); return; }
    setTestingAll(true);
    setError('');
    setAllResults([]);
    const years = getYearsCompact(zodiac);
    const formats = getPostFormats();
    const userPrompt = `${fortuneType} destiny post for ${zodiac} (${years}). JSON only.`;
    const results: {format: string; threadPost: string}[] = [];

    for (const fmt of formats) {
      try {
        const result = await callGemini(buildSystemPrompt(fmt), userPrompt);
        results.push({ format: fmt.name, threadPost: result.threadPost });
        setAllResults([...results]);
      } catch (err) {
        results.push({ format: fmt.name, threadPost: `[ERROR] ${err instanceof Error ? err.message : 'Failed'}` });
        setAllResults([...results]);
      }
    }
    setTestingAll(false);
  };

  const captureCard = async () => {
    if (!cardRef.current) return '';
    await document.fonts.ready;
    return await toPng(cardRef.current, { pixelRatio: 3, backgroundColor: T.bg, width: 500, height: 500 });
  };

  const downloadImage = async () => {
    const dataUrl = await captureCard();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `Unmyung-${zodiac}-${fortuneType}-P${currentPage}.png`;
    link.href = dataUrl;
    link.click();
  };

  const downloadAll = async () => {
    for (const page of [1, 2, 3]) {
      setCurrentPage(page);
      await new Promise(res => setTimeout(res, 300));
      const dataUrl = await captureCard();
      if (!dataUrl) continue;
      const link = document.createElement('a');
      link.download = `Unmyung-${zodiac}-${fortuneType}-P${page}.png`;
      link.href = dataUrl;
      link.click();
      await new Promise(res => setTimeout(res, 200));
    }
  };

  const copyThreadText = () => {
    navigator.clipboard.writeText(fortune.threadPost);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  /* ─── CARD SHARED STYLES (from theme) ─── */
  const G = T.accent;
  const Gm = T.accentRgba;

  return (
    <div className="min-h-screen bg-stone-200 p-4 md:p-8 flex flex-col items-center">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* ───── CONTROLS ───── */}
        <div className="bg-white p-6 rounded-3xl shadow-lg space-y-5 h-fit border border-stone-300">
          <div className="border-b border-stone-100 pb-4">
            <h1 className="text-xl font-black text-stone-900 tracking-tight italic">UNMYUNG THERAPY</h1>
            <p className="text-stone-500 text-[10px] mt-1 uppercase tracking-[0.3em]">Destiny Card Generator · by Ksaju Kim</p>
          </div>

          {/* API Key */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Gemini API Key</p>
              {apiKey && <span className="text-[9px] text-green-600 font-bold uppercase tracking-wider">● Saved</span>}
            </div>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input type={keyVisible ? 'text' : 'password'} value={apiKeyInput} onChange={e => setApiKeyInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && saveApiKey()} placeholder="AIza..." className="w-full px-3 py-2 pr-8 rounded-xl text-xs border border-stone-200 bg-stone-50 text-stone-700 outline-none focus:border-amber-400 font-mono" />
                <button onClick={() => setKeyVisible(v => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-[11px]">{keyVisible ? '🙈' : '👁'}</button>
              </div>
              <button onClick={saveApiKey} className={`px-3 py-2 rounded-xl text-[10px] font-black tracking-wider border ${keySaved ? 'bg-green-600 text-white border-green-600' : 'bg-amber-900 text-white border-amber-900 hover:bg-amber-800'}`}>{keySaved ? 'SAVED!' : 'SAVE'}</button>
              {apiKey && <button onClick={clearApiKey} className="px-3 py-2 rounded-xl text-[10px] font-black text-stone-400 border border-stone-200 hover:bg-stone-100">✕</button>}
            </div>
          </div>

          {/* Theme selector */}
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Card Theme</p>
            <div className="grid grid-cols-3 gap-1.5">
              {Object.entries(themes).map(([key, t]) => (
                <button key={key} onClick={() => setTheme(key)} className={`py-2 rounded-xl text-[10px] font-bold border transition-all ${theme === key ? 'bg-amber-900 text-white border-amber-900 shadow-md' : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-amber-400'}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cycle + Zodiac + Generate */}
          <div className="space-y-3">
            <div className="flex gap-2">
              {['Daily', 'Weekly', 'Monthly'].map(type => (
                <button key={type} onClick={() => setFortuneType(type)} className={`flex-1 py-2 rounded-xl text-xs font-bold border ${fortuneType === type ? 'bg-amber-900 text-white border-amber-900 shadow-md' : 'bg-stone-50 text-stone-500 border-stone-200'}`}>{type}</button>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {zodiacData.map(z => (
                <button key={z.name} onClick={() => setZodiac(z.name)} className={`py-2 rounded-xl text-[10px] font-bold border ${zodiac === z.name ? 'bg-amber-900 text-white border-amber-900' : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-amber-400'}`}>{zodiacEmoji[z.name]} {z.name}</button>
              ))}
            </div>
            <button onClick={generateSaju} disabled={loading || testingAll} className={`w-full py-4 rounded-2xl text-white font-black text-lg transition-all ${loading ? 'bg-stone-300' : 'bg-amber-800 hover:bg-amber-900 active:scale-95 shadow-lg'}`}>{loading ? 'READING DESTINY...' : `GENERATE ${fortuneType.toUpperCase()}`}</button>
            <button onClick={generateAllFormats} disabled={loading || testingAll} className={`w-full py-2.5 rounded-2xl font-black text-xs tracking-widest border transition-all ${testingAll ? 'bg-purple-100 text-purple-400 border-purple-200' : 'bg-white text-purple-700 border-purple-300 hover:bg-purple-50 active:scale-95'}`}>{testingAll ? `TESTING... (${allResults.length}/5)` : 'TEST ALL 5 FORMATS'}</button>
            {error && <div className="px-3 py-2.5 bg-red-50 border border-red-200 rounded-xl"><p className="text-red-600 text-[11px] font-bold">{error}</p></div>}
          </div>

          {/* Page select + Download */}
          <div className="pt-3 border-t border-stone-100 flex flex-col gap-2">
            <div className="flex gap-2">
              {[1, 2, 3].map(num => (
                <button key={num} onClick={() => setCurrentPage(num)} className={`flex-1 py-2 rounded-xl font-bold text-xs border ${currentPage === num ? 'bg-amber-100 text-amber-900 border-amber-300 shadow-inner' : 'bg-stone-50 text-stone-400 border-stone-200'}`}>
                  {num === 1 ? 'HOOK' : num === 2 ? 'INSIGHT' : 'CTA'}
                </button>
              ))}
            </div>
            <button onClick={downloadImage} className="w-full py-2.5 bg-stone-600 text-white rounded-2xl font-black text-xs tracking-widest hover:bg-stone-800 shadow-md">DOWNLOAD PAGE {currentPage}</button>
            <button onClick={downloadAll} className="w-full py-3.5 bg-stone-900 text-white rounded-2xl font-black text-sm tracking-widest hover:bg-black shadow-xl">DOWNLOAD ALL 3 PAGES</button>
          </div>

          {/* Threads text */}
          {fortune.threadPost && (
            <div className="pt-3 border-t border-stone-100 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Threads / Caption {lastFormat && <span className="text-amber-600 ml-1">· {lastFormat}</span>}</p>
                <button onClick={copyThreadText} className={`px-3 py-1.5 rounded-lg text-[10px] font-black border transition-all ${copied ? 'bg-green-600 text-white border-green-600' : 'bg-stone-800 text-white border-stone-800 hover:bg-black'}`}>{copied ? 'COPIED!' : 'COPY TEXT'}</button>
              </div>
              <pre className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-[11px] text-stone-700 leading-relaxed whitespace-pre-wrap font-sans">{fortune.threadPost}</pre>
            </div>
          )}

          {/* All 5 formats test results */}
          {allResults.length > 0 && (
            <div className="pt-3 border-t-2 border-purple-200 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold text-purple-600 uppercase tracking-widest">All 5 Format Results {testingAll && <span className="animate-pulse ml-1">generating...</span>}</p>
                <button onClick={() => setAllResults([])} className="px-2 py-1 rounded-lg text-[9px] font-bold text-stone-400 border border-stone-200 hover:bg-stone-100">CLEAR</button>
              </div>
              {allResults.map((r, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-purple-700 uppercase tracking-wider">{i + 1}. {r.format}</span>
                    <button onClick={() => { navigator.clipboard.writeText(r.threadPost); }} className="px-2 py-1 rounded-lg text-[9px] font-bold text-stone-500 border border-stone-200 hover:bg-stone-100 hover:text-stone-800">COPY</button>
                  </div>
                  <pre className="w-full p-3 bg-purple-50 border border-purple-100 rounded-xl text-[11px] text-stone-700 leading-relaxed whitespace-pre-wrap font-sans">{r.threadPost}</pre>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ───── CARD CANVAS ───── */}
        <div className="flex flex-col items-center">
          <div
            ref={cardRef}
            id="saju-card-preview"
            className="relative overflow-hidden box-border flex flex-col"
            style={{
              width: '500px', height: '500px',
              padding: '24px 28px',
              border: `10px solid ${T.border}`,
              backgroundColor: T.bg,
              backgroundImage: grainTexture,
              fontFamily: "var(--font-nanum), serif",
            }}
          >
            {/* 텍스처 */}
            <div className="absolute inset-0 pointer-events-none z-0" style={{ backgroundImage: starTexture, opacity: 0.5 }}></div>
            <div className="absolute pointer-events-none z-0" style={{ inset: '8px', border: '0.5px solid ' + Gm + '0.16)' }}></div>

            {/* HEADER — 34px */}
            <div className="w-full z-10 text-center flex-shrink-0" style={{ height: '34px', marginBottom: '4px' }}>
              <p style={{ fontSize: '9px', letterSpacing: '0.3em', fontWeight: 'bold', color: Gm + '0.5)', textTransform: 'uppercase' }}>Unmyung Therapy · {fortuneType} Destiny</p>
              <p style={{ fontSize: '7px', color: Gm + '0.3)', fontWeight: 'bold', letterSpacing: '0.08em', marginTop: '4px' }}>{getCurrentDate()}</p>
            </div>

            {/* CONTENT — flex-1 */}
            <div className="w-full z-10 flex flex-col items-center justify-center" style={{ flex: 1, overflow: 'hidden' }}>

              {currentPage === 1 ? (
                /* ─── SLIDE 1: HOOK ─── */
                <div className="w-full flex flex-col items-center" style={{ overflow: 'hidden' }}>
                  {/* 이모지 */}
                  <p style={{ fontSize: '44px', lineHeight: '1', marginBottom: '4px' }}>{zodiacEmoji[zodiac]}</p>
                  {/* 띠 이름 */}
                  <h3 className="text-center select-none" style={{ fontFamily: "var(--font-dokdo), cursive", fontSize: '84px', lineHeight: '1', color: G, textShadow: '0 0 50px ' + Gm + '0.3), 0 0 100px ' + Gm + '0.12)', margin: '0', padding: '0' }}>{zodiac}</h3>
                  {/* 년생 바 */}
                  <div className="flex items-center justify-center" style={{ marginTop: '10px', padding: '6px 16px', background: Gm + '0.08)', border: '1px solid ' + Gm + '0.28)' }}>
                    <p style={{ color: T.text, fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.2em', whiteSpace: 'nowrap' }}>{getYearsForZodiac(zodiac)}</p>
                  </div>
                  {/* 구분선 */}
                  <div style={{ width: '40px', height: '0.5px', background: Gm + '0.3)', margin: '18px 0 16px' }}></div>
                  {/* 훅 문장 — 큰 글씨 */}
                  <div style={{ padding: '0 12px', textAlign: 'center', maxHeight: '140px', overflow: 'hidden' }}>
                    <p className="italic" style={{ fontSize: '26px', lineHeight: '1.35', color: T.text, fontWeight: '500', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical' }}>
                      &quot;{fortune.hook}&quot;
                    </p>
                  </div>
                </div>

              ) : currentPage === 2 ? (
                /* ─── SLIDE 2: INSIGHT ─── */
                <div className="w-full flex flex-col items-center justify-center" style={{ padding: '0 8px', overflow: 'hidden' }}>
                  {/* 라벨 */}
                  <div className="flex items-center gap-3" style={{ marginBottom: '28px' }}>
                    <div style={{ width: '24px', height: '0.5px', background: Gm + '0.4)' }}></div>
                    <span style={{ fontSize: '10px', letterSpacing: '0.35em', fontWeight: 'bold', color: Gm + '0.6)', textTransform: 'uppercase' }}>{zodiac} Insight</span>
                    <div style={{ width: '24px', height: '0.5px', background: Gm + '0.4)' }}></div>
                  </div>
                  {/* 인사이트 본문 — 큰 글씨 */}
                  <div style={{ textAlign: 'center', maxHeight: '280px', overflow: 'hidden', padding: '0 4px' }}>
                    <p style={{ fontSize: '28px', lineHeight: '1.4', color: T.text, fontWeight: '500', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 7, WebkitBoxOrient: 'vertical' }}>
                      {fortune.insight}
                    </p>
                  </div>
                </div>

              ) : (
                /* ─── SLIDE 3: ADVICE + CTA ─── */
                <div className="w-full flex flex-col items-center justify-center" style={{ padding: '0 8px', overflow: 'hidden' }}>
                  {/* Advice — 가장 큰 글씨 */}
                  <div style={{ textAlign: 'center', marginBottom: '24px', maxHeight: '150px', overflow: 'hidden' }}>
                    <p className="italic font-bold" style={{ fontSize: '32px', lineHeight: '1.35', color: G, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                      &quot;{fortune.advice}&quot;
                    </p>
                  </div>
                  {/* 구분선 */}
                  <div style={{ width: '50px', height: '0.5px', background: Gm + '0.35)', marginBottom: '22px' }}></div>
                  {/* CTA */}
                  <p style={{ fontSize: '13px', color: Gm + '0.5)', lineHeight: '1.5', fontWeight: 'bold', textAlign: 'center', marginBottom: '6px' }}>
                    Your birth year only scratches the surface.
                  </p>
                  <p style={{ fontSize: '15px', color: T.text, lineHeight: '1.5', fontWeight: 'bold', textAlign: 'center', marginBottom: '10px' }}>
                    I read your full destiny from<br />your exact birth date &amp; time
                  </p>
                  <p style={{ fontSize: '17px', color: G, letterSpacing: '0.12em', fontWeight: '900', textAlign: 'center' }}>
                    🔮 Link in my bio
                  </p>
                </div>
              )}

            </div>

            {/* FOOTER — 30px */}
            <div className="w-full flex justify-between items-end z-10 flex-shrink-0" style={{ height: '30px', borderTop: '0.5px solid ' + Gm + '0.15)', paddingTop: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '8px', color: Gm + '0.45)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Unmyung Therapy · by Ksaju Kim</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {[1, 2, 3].map(dot => (
                  <div key={dot} style={{ width: '5px', height: '5px', borderRadius: '50%', background: currentPage === dot ? G : Gm + '0.2)' }}></div>
                ))}
                <span style={{ fontSize: '8px', color: Gm + '0.35)', fontWeight: 'bold', marginLeft: '3px' }}>{currentPage}/3</span>
              </div>
            </div>

            {/* 코너 장식 */}
            {[['top','left'],['top','right'],['bottom','left'],['bottom','right']].map(([v,h]) => (
              <div key={v+h} className="absolute" style={{ [v]: '16px', [h]: '16px', width: '18px', height: '18px', [`border-${v}`]: '1px solid ' + Gm + '0.45)', [`border-${h}`]: '1px solid ' + Gm + '0.45)' } as React.CSSProperties}></div>
            ))}
          </div>

          <p className="text-stone-400 text-[10px] tracking-widest uppercase font-black mt-4">1080 × 1080 px · 3x export</p>
        </div>
      </div>
    </div>
  );
};

export default App;
