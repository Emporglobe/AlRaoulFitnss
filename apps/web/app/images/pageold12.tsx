// apps/web/app/images/page.tsx
'use client';

import { useState } from 'react';

type GenResult = {
  url: string;
};

export default function ImagesAI() {
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<'256x256' | '512x512' | '1024x1024'>('512x512');
  const [loading, setLoading] = useState(false);
  const [imgs, setImgs] = useState<GenResult[]>([]);
  const [hint, setHint] = useState<string>('');

  async function generate() {
    try {
      setLoading(true);
      setHint('');
      const res = await fetch('/api/images/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, size }),
      });
      const j = await res.json();

      if (!j.ok) {
        alert('Image error: ' + (j.error || 'unknown'));
        return;
      }
      if (j.warning) setHint(j.warning);
      setImgs((j.urls || []).map((u: string) => ({ url: u })));
    } catch (e: any) {
      alert('Image error: ' + (e?.message || e));
    } finally {
      setLoading(false);
    }
  }

  async function download(url: string, i: number) {
    const a = document.createElement('a');
    a.href = url;
    a.download = `image-${i + 1}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function copyToClipboard(url: string) {
    try {
      const r = await fetch(url);
      const blob = await r.blob();
      // Modern browsers support copying images to clipboard
      // @ts-ignore
      await navigator.clipboard.write([new window.ClipboardItem({ [blob.type]: blob })]);
      alert('Copied image to clipboard');
    } catch {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  function printAll() {
    const win = window.open('', '_blank', 'noopener,noreferrer');
    if (!win) return;
    win.document.write('<html><head><title>Print Images</title></head><body style="margin:0;padding:20px;background:#fff">');
    imgs.forEach((it) => {
      win!.document.write(`<div style="margin-bottom:20px"><img src="${it.url}" style="max-width:100%"/></div>`);
    });
    win.document.write('</body></html>');
    win.document.close();
    win.focus();
    win.print();
    win.close();
  }

  return (
    <div className="p-6 max-w-5xl mx-auto text-slate-100">
      <h1 className="text-2xl font-bold mb-4">Images (AI)</h1>

      <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <input
            className="flex-1 bg-slate-800 rounded px-3 py-2"
            placeholder="Describe what to generate…"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <select
            className="bg-slate-800 rounded px-3 py-2"
            value={size}
            onChange={(e) => setSize(e.target.value as any)}
          >
            <option value="256x256">256×256</option>
            <option value="512x512">512×512</option>
            <option value="1024x1024">1024×1024</option>
          </select>
          <button
            onClick={generate}
            disabled={loading || !prompt.trim()}
            className="bg-blue-600 hover:bg-blue-500 rounded px-4 py-2"
          >
            {loading ? 'Generating…' : 'Generate'}
          </button>
        </div>

        {hint && (
          <div className="text-amber-300 text-sm">
            {hint}
            {' '}— You may need to verify your OpenAI org for <code>gpt-image-1</code>.
          </div>
        )}
      </div>

      {imgs.length > 0 && (
        <div className="mt-6">
          <div className="flex gap-2 mb-3">
            <button onClick={printAll} className="bg-slate-700 rounded px-3 py-2">Print</button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {imgs.map((it, i) => (
              <div key={i} className="bg-slate-900 rounded-xl p-3 border border-slate-800 space-y-2">
                <img src={it.url} className="w-full h-auto rounded" />
                <div className="flex gap-2">
                  <button onClick={() => download(it.url, i)} className="bg-slate-700 rounded px-3 py-2">Download</button>
                  <button onClick={() => copyToClipboard(it.url)} className="bg-slate-700 rounded px-3 py-2">Copy</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {imgs.length === 0 && (
        <div className="mt-6 text-slate-400 text-sm">No images yet. Enter a prompt and click Generate.</div>
      )}
    </div>
  );
}
