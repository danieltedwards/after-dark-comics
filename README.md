# after-dark-comics

Private app for adults (18+) to turn their own stories into illustrated comics. Video may come later.

This is a **completely separate** project from the kids' dream-comic app. It shares no code, deployments, or API keys with it.

## Hard rules
- Adults only, behind an age gate.
- Nothing involving minors, ever. Stories and panel descriptions are checked on the server (`server/safety.js`), and the story prompt requires every character to be an adult.
- Image providers have their own content policies that limit explicit imagery. Providers are pluggable (`server/providers/images.js`); the app works within their policies rather than trying to get around them.

## How it works
1. You write a story.
2. Claude turns it into a comic script (pages, panels, captions, dialogue): `server/providers/story.js`.
3. An image provider draws each panel: `server/providers/images.js`.

## Run it
```
cp .env.example .env   # add keys, or set DEMO_MODE=true and IMAGE_PROVIDER=demo
npm install
npm run dev            # http://localhost:5173
```

## Deploy
`render.yaml` defines its own Render web service. Use new API keys, not the kids' app keys.
