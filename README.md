# Xyroozy ENC v3

Next.js browser-side source encoder for EdgeOne Pages.

## Modes

- **ENC HARD** — runnable HTML/JS loader, original source stored as Base64, plus bounded inert padding (1–64 MB).
- **ENC INVIS** — HTML-only loader where the payload is encoded into zero-width Unicode characters; the original HTML source is not present as readable plaintext/Base64.
- **ENC CHINA** — runnable HTML/JS loader with randomized CJK + Latin identifiers; other languages receive an encoded carrier.

Processing is local in the browser. This is obfuscation/encoding, not cryptographic encryption. A browser also cannot universally execute Python, C++, Rust, etc.; those formats need their own runtime/compiler.

## Run

```bash
npm install
npm run dev
```

Build for deployment:

```bash
npm run build
npm start
```

The project is prepared as a static-export Next.js app for EdgeOne Pages. Build output is `out/` (configured in `next.config.ts` and `public/edgeone.json`).
