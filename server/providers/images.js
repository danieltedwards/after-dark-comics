import OpenAI from 'openai';

// Pluggable image providers. Each provider's content policy applies; this app
// does not try to get around them. Add new providers here.
const STYLE = 'Graphic-novel comic panel, bold ink lines, cinematic lighting. All characters are adults.';

const providers = {
  async demo(description) {
    const label = encodeURIComponent(description.slice(0, 40));
    return `https://placehold.co/768x768/1b1b2f/e0e0ff?text=${label}`;
  },
  async openai(description) {
    const client = new OpenAI();
    // Try the configured model first, then newer/older known names.
    const models = [...new Set([process.env.OPENAI_IMAGE_MODEL, 'gpt-image-2', 'gpt-image-1.5'].filter(Boolean))];
    let lastErr;
    for (const model of models) {
      try {
        const res = await client.images.generate({
          model,
          prompt: `${STYLE}\n\n${description}`,
          size: '1024x1024',
          // 'low' is OpenAI's less strict setting: suggestive, non-explicit art. Nudity is still blocked.
          moderation: process.env.OPENAI_MODERATION || 'low',
        });
        return `data:image/png;base64,${res.data[0].b64_json}`;
      } catch (err) {
        lastErr = err;
        if (!/model/i.test(String(err.message))) throw err;
      }
    }
    throw lastErr;
  },
};

export async function drawPanel(description) {
  let name = (process.env.IMAGE_PROVIDER || 'openai').trim().toLowerCase();
  if (!providers[name]) {
    console.warn(`IMAGE_PROVIDER "${name.slice(0, 4)}..." is not a known provider; using openai`);
    name = 'openai';
  }
  if (name === 'openai' && !process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY is not set');
  return providers[name](description);
}
