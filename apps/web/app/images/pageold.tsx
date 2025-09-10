'use client';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useCurrentClient } from '@/components/current-client';

type Size = '512x512' | '1024x1024';

export default function ImagesPage() {
  const { current } = useCurrentClient();
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<Size>('1024x1024');
  const [imgUrl, setImgUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [gen, setGen] = useState<'idle' | 'working'>('idle');
  const [allowGen, setAllowGen] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const pasteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // detect if generation is allowed by probing the API route
    (async () => {
      try {
        const r = await fetch('/api/images/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: '__probe__', size: '512x512' }),
        });
        const j = await r.json();
        if (r.ok && j?.dataUrl) {
          // org verified; hide probe result
          setAllowGen(true);
          setImgUrl('');
        } else {
          setAllowGen(false);
        }
      } catch { setAllowGen(false); }
    })();
  }, []);

  useEffect(() => {
    function onPaste(ev: ClipboardEvent) {
      const items = ev.clipboardData?.items;
      if (!items) return;
      for (const it of items) {
        if (it.type.startsWith('image/')) {
          const file = it.getAsFile();
          if (file) {
            const url = URL.createObjectURL(file);
            setImgUrl(url);
            setError('');
            ev.preventDefault();
            return;
          }
        }
      }
    }
    const node = pasteRef.current;
    node?.addEventListener('paste', onPaste as any);
    return () => node?.removeEventListener('paste', onPaste as any);
  }, []);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setImgUrl(URL.createObjectURL(f));
    setError('');
  }

  async function generate() {
    if (!allowGen) {
      alert('Generation disabled. You can upload/paste images.');
      return;
    }
    if (!prompt.trim()) return alert('Enter a prompt.');
    try {
      setGen('working');
      setImgUrl('');
      const r = await fetch('/api/images/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, size }),
      });
      const j = await r.json();
      if (!r.ok || !j?.dataUrl) {
        setError(j?.error || 'Image API error');
      } else {
        setImgUrl(j.dataUrl);
      }
    } catch (e: any) {
      setError(e?.message || 'Unknown error');
    } finally {
      setGen('idle');
    }
  }

  function download() {
    if (!imgUrl) return;
    const a = document.createElement('a');
    a.href = imgUrl;
    a.download = `ai-image-${Date.now()}.png`;
    a.click();
  }

  function printImg() {
    if (!imgUrl) return;
    const w = window.open();
    if (!w) return;
    w.document.write(`<img src="${imgUrl}" style="max-width:100%"/>`);
    w.document.close();
    w.focus();
    w.print();
  }

  async function saveToSupabase() {
    if (!imgUrl) return alert('No image to save.');
    if (!current) return alert('Pick a current client first.');
    try {
      const res = await fetch(imgUrl);
      const blob = await res.blob();
      const file = new File([blob], `img-${Date.now()}.png`, { type: 'image/png' });
      const path = `${current.id}/${file.name}`;
      // ensure you have a public storage bucket named "images" (Supabase dashboard)
      const { error } = await supabase.storage.from('images').upload(path, file, { upsert: true });
      if (error) throw error;
      alert('Image saved in Supabase bucket "images"');
    } catch (e: any) {
      alert('Save failed: ' + (e?.message || e));
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 text-slate-100">
      <h1 className="text-2xl font-bold mb-4">Images (AI)</h1>

      <div className="grid md:grid-cols-3 gap-4 mb-4">
        <input
          className="bg-slate-900 border border-slate-800 rounded px-3 py-2 md:col-span-2"
          placeholder="Enter a prompt or leave empty to upload/paste"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
        <select className="bg-slate-900 border border-slate-800 rounded px-3 py-2" value={size} onChange={(e) => setSize(e.target.value as Size)}>
          <option value="512x512">512×512</option>
          <option value="1024x1024">1024×1024</option>
        </select>
        <button
          onClick={generate}
          disabled={gen === 'working'}
          className={`px-4 py-2 rounded ${allowGen ? 'bg-blue-600 hover:bg-blue-500' : 'bg-slate-700'}`}
        >
          {gen === 'working' ? 'Generating...' : allowGen ? 'Generate' : 'Generate (disabled)'}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <button onClick={() => fileRef.current?.click()} className="bg-slate-700 rounded px-3 py-2">Upload image…</button>
        <input type="file" accept="image/*" className="hidden" ref={fileRef} onChange={onPick} />
        <div
          ref={pasteRef}
          className="bg-slate-900 border border-dashed border-slate-800 rounded p-3 h-28 overflow-auto md:col-span-1"
          contentEditable
          suppressContentEditableWarning
        >
          Paste image here (Ctrl/Cmd+V) or type some notes.
        </div>
      </div>

      <div className="mt-4">
        {!imgUrl && <div className="text-slate-400 text-sm">Use Upload / Paste or type a prompt and click Generate.</div>}
        {imgUrl && (
          <>
            <img src={imgUrl} alt="Generated" className="max-w-full border border-slate-800 rounded my-3" />
            <div className="flex gap-2">
              <button onClick={download} className="bg-slate-700 rounded px-3 py-2">Download</button>
              <button onClick={printImg} className="bg-slate-700 rounded px-3 py-2">Print</button>
              <button onClick={saveToSupabase} className="bg-green-700 rounded px-3 py-2">Save to Supabase</button>
            </div>
          </>
        )}
      </div>
      {error && <div className="text-red-400 mt-2">{error}</div>}
    </div>
  );
}
