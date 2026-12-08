import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkStoryText } from './safety.js';
import { writeComic } from './providers/story.js';
import { drawPanel } from './providers/images.js';

const app = express();
app.use(express.json({ limit: '200kb' }));

app.post('/api/comic', async (req, res) => {
  const story = String(req.body?.story || '').trim();
  if (!story) return res.status(400).json({ error: 'Please write a story first.' });
  const check = checkStoryText(story);
  if (!check.ok) return res.status(400).json({ error: check.reason });
  try {
    const comic = await writeComic(story);
    const panels = comic.pages.flatMap((page) => page.panels);
    for (const panel of panels) {
      const panelCheck = checkStoryText(`${panel.description} ${panel.caption}`);
      if (!panelCheck.ok) return res.status(400).json({ error: panelCheck.reason });
    }
    await Promise.all(panels.map(async (panel) => { panel.image = await drawPanel(panel.description); }));
    res.json(comic);
  } catch (err) {
    console.error(err);
    const missingKey = /API_KEY is not set/.test(err.message);
    // Short, key-free detail so problems can be diagnosed from the page.
    const detail = `${err.status ? err.status + ' ' : ''}${String(err.message || err).replace(/sk-[\w-]+/g, 'sk-***').slice(0, 200)}`;
    res.status(500).json({ error: missingKey ? 'The app is missing an API key. Add it in Render > Environment.' : `Something went wrong making the comic. (${detail})` });
  }
});

const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
app.use(express.static(dist));
app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`after-dark-comics server on :${port}`));
