import Anthropic from '@anthropic-ai/sdk';

const SYSTEM = `You turn an adult's own story into a short illustrated comic script.
Rules:
- Every character is an adult (18+), and must be described as clearly adult. Never depict or imply minors.
- Mature themes (romance, violence, horror, dark humour) are fine, but keep image descriptions within mainstream image-model content policies: no explicit sexual imagery in panel descriptions.
- Output ONLY JSON: {"title": string, "pages": [{"panels": [{"description": string, "caption": string, "dialogue": [{"speaker": string, "line": string}]}]}]}
- 4 to 6 pages, 1 to 4 panels per page.`;

export async function writeComic(story) {
  if (!process.env.ANTHROPIC_API_KEY) {
    if (process.env.DEMO_MODE === 'true') return demoComic(story);
    throw new Error('ANTHROPIC_API_KEY is not set');
  }
  const client = new Anthropic();
  const msg = await client.messages.create({
    model: process.env.STORY_MODEL || 'claude-sonnet-5-5',
    max_tokens: 4000,
    system: SYSTEM,
    messages: [{ role: 'user', content: story }],
  });
  const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
  return JSON.parse(json);
}

function demoComic(story) {
  const snippet = story.slice(0, 80);
  return {
    title: 'Demo Comic',
    pages: [1, 2, 3, 4].map((n) => ({
      panels: [
        { description: `Panel for page ${n}: ${snippet}`, caption: `Page ${n}`, dialogue: [{ speaker: 'Narrator', line: 'Demo mode: add an API key for a real story.' }] },
      ],
    })),
  };
}
