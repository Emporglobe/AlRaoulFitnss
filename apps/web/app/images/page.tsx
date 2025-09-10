// apps/web/app/images/page.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { useCurrentClient } from '@/components/current-client';

type Provider = 'auto' | 'openai' | 'free';

export default function ImagesAIPage() {
  const { current } = useCurrentClient();
  const [prompt, setPrompt] = useState('');
  const [provider, setProvider] = useState<Provider>('free'); // default to free so it works now
  const [size, setSize] = useState('1024x1024');
  const [busy, setBusy] = useState(false);

  // result
  const [imgUrl, setImgUrl] = useState<string | null>(null); // for pollinations or data URL
  const [rawB64, setRawB64] = useState<string | null>(null); // store b64 if openai

  // pasted/uploaded image preview
  const [pastedUrl, setPastedUrl] = useState<string | null>(null);
  const pasteAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (!blob) continue;
          const url = URL.createObjectURL(blob);
          setPastedUrl(url);
        }
      }
    };
    const el = pasteAreaRef.current;
    if (el) el.addEventListener('paste', handler as any);
    return () => el && el.removeEventListener('paste', handler as any);
  }, []);

  async function generate() {
    if (!prompt.trim()) {
      alert('Write a prompt first.');
      return;
    }
    setBusy(true);
    setImgUrl(null);
    setRawB64(null);
    try {
      const res = await fetch('/api/images/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, provider, size }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        const text = contentType.includes('application/json')
          ? JSON.stringify(await res.json(), null, 2)
          : await res.text();
        alert('Image error: ' + text);
        return;
      }

      const j = await res.json();
      if (!j.ok) {
        alert('Image error: ' + (j.error || 'Unknown'));
        return;
      }

      if (j.provider === 'openai' && j.b64) {
        const dataUrl = `data:image/png;base64,${j.b64}`;
        setRawB64(j.b64);
        setImgUrl(dataUrl);
      } else if (j.provider === 'pollinations' && j.url) {
        setImgUrl(j.url);
      } else {
        alert('Image error: unexpected payload');
      }
    } catch (e: any) {
      alert('Image error: ' + e.message);
    } finally {
      setBusy(false);
    }
  }

  function download() {
    if (!imgUrl) return;
    const a = document.createElement('a');
    a.href = imgUrl;
    a.download = 'image.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function copyToClipboard() {
    if (!imgUrl) return;
    try {
      const data = await fetch(imgUrl);
      const blob = await data.blob();
      await navigator.clipboard.write([
        new window.ClipboardItem({ [blob.type]: blob }),
      ]);
      alert('Copied image to clipboard.');
    } catch {
      alert('Could not copy image. (Browser may block it)');
    }
  }

  function printIt() {
    // open in new tab as printable
    if (!imgUrl) return;
    const w = window.open('', '_blank', 'noopener,noreferrer');
    if (!w) return;
    w.document.write(
      `<html><head><title>Print</title></head><body style="margin:0;display:grid;place-items:center;background:#000"><img src="${imgUrl}" style="max-width:100%;max-height:100vh"/></body></html>`
    );
    w.document.close();
    w.focus();
    w.print();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Images (AI)</h1>

      <div className="flex flex-wrap items-center gap-3">
        <div className="text-sm text-slate-400">Current client</div>
        <div className="bg-slate-900 rounded-xl px-3 py-1 border border-slate-800">
          {current?.full_name || '—'}
        </div>

        <select
          className="bg-slate-900 border border-slate-800 rounded px-2 py-1"
          value={provider}
          onChange={(e) => setProvider(e.target.value as Provider)}
          title="Provider"
        >
          <option value="free">Free (Pollinations)</option>
          <option value="auto">Auto (OpenAI if available, else Free)</option>
          <option value="openai">OpenAI (gpt-image-1)</option>
        </select>

        <select
          className="bg-slate-900 border border-slate-800 rounded px-2 py-1"
          value={size}
          onChange={(e) => setSize(e.target.value)}
          title="Size"
        >
          <option>512x512</option>
          <option>768x768</option>
          <option>1024x1024</option>
        </select>
      </div>

      <textarea
        className="w-full h-28 bg-slate-900 border border-slate-800 rounded p-3"
        placeholder="Describe the image (multi-line OK)…"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />

      <div className="flex gap-3">
        <button
          onClick={generate}
          disabled={busy}
          className="bg-blue-600 hover:bg-blue-500 rounded px-4 py-2"
        >
          {busy ? 'Generating…' : 'Generate'}
        </button>

        <button
          onClick={download}
          disabled={!imgUrl}
          className="bg-slate-700 rounded px-4 py-2"
        >
          Download
        </button>

        <button
          onClick={copyToClipboard}
          disabled={!imgUrl}
          className="bg-slate-700 rounded px-4 py-2"
        >
          Copy
        </button>

        <button
          onClick={printIt}
          disabled={!imgUrl}
          className="bg-slate-700 rounded px-4 py-2"
        >
          Print
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Result preview */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-3 min-h-[320px] grid place-items-center">
          {!imgUrl ? (
            <div className="text-slate-500 text-sm">No image yet.</div>
          ) : (
            <img
              src={imgUrl}
              alt="result"
              className="max-w-full max-h-[70vh] rounded"
            />
          )}
        </div>

        {/* Paste / upload area */}
        <div
          ref={pasteAreaRef}
          className="bg-slate-900 rounded-xl border border-dashed border-slate-700 p-3 min-h-[320px]"
          title="Paste an image here (Ctrl/Cmd+V)"
        >
          <div className="text-slate-400 text-sm mb-2">
            Paste or drop an image here for reference.
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setPastedUrl(URL.createObjectURL(f));
            }}
            className="block mb-3"
          />
          {!pastedUrl ? (
            <div className="text-slate-600 text-sm">No image pasted.</div>
          ) : (
            <img
              src={pastedUrl}
              alt="pasted"
              className="max-w-full max-h-[70vh] rounded"
            />
          )}
        </div>
      </div>
    </div>
  );
}
