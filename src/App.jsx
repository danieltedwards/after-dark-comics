import { useState } from 'react';

function AgeGate({ onConfirm }) {
  return (
    <div className="gate">
      <h1>After Dark Comics</h1>
      <p>This app is for adults only. You must be 18 or older to continue.</p>
      <button onClick={onConfirm}>I am 18 or older</button>
    </div>
  );
}

export default function App() {
  const [adult, setAdult] = useState(localStorage.getItem('adc-age-ok') === 'yes');
  const [story, setStory] = useState('');
  const [comic, setComic] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!adult) {
    return <AgeGate onConfirm={() => { localStorage.setItem('adc-age-ok', 'yes'); setAdult(true); }} />;
  }

  async function makeComic() {
    setBusy(true); setError(''); setComic(null);
    try {
      const res = await fetch('/api/comic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ story }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setComic(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <h1>After Dark Comics</h1>
      <textarea value={story} onChange={(e) => setStory(e.target.value)} placeholder="Write your story. All characters must be adults." rows={8} />
      <button onClick={makeComic} disabled={busy || !story.trim()}>{busy ? 'Drawing…' : 'Make my comic'}</button>
      {error && <p className="error">{error}</p>}
      {comic && (
        <section>
          <h2>{comic.title}</h2>
          {comic.pages.map((page, i) => (
            <div className="page" key={i}>
              {page.panels.map((p, j) => (
                <figure className="panel" key={j}>
                  <img src={p.image} alt={p.description} />
                  {p.caption && <figcaption>{p.caption}</figcaption>}
                  {p.dialogue?.map((d, k) => <p key={k} className="bubble"><b>{d.speaker}:</b> {d.line}</p>)}
                </figure>
              ))}
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
