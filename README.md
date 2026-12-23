<div align="center">

<img src="./public/redline-pq-banner.svg" alt="REDLINE PQ — Post-Quantum Password Forge" width="100%" />

<br />

**A 100% client-side, zero-network post-quantum password, Diceware passphrase, and recovery key forge.**  
Engineered against **Grover's quantum search algorithm** with unbiased **rejection sampling** and a **Constructivist / Neo-Brutalist zine** aesthetic.

`CSPRNG` · `ZERO MODULO BIAS` · `2048-WORD DICEWARE` · `GROVER-ADJUSTED` · `VOLATILE RAM ONLY` · `0 NETWORK REQUESTS`

</div>

---

## 01. Manifesto

Standard 128-bit passwords were built for a classical world. Against a sufficiently large fault-tolerant quantum computer running **Grover's algorithm**, brute-force search achieves a quadratic speedup—effectively **halving the bit-strength** of every symmetric key and password:

$$H_{\text{classical}} = L \times \log_2(N) \qquad\qquad H_{PQ} = \frac{H_{\text{classical}}}{2}$$

**REDLINE PQ** makes that reality impossible to ignore. Every secret is forged locally in volatile RAM using `window.crypto.getRandomValues()` with exact threshold rejection sampling, scored live against both classical and quantum adversaries, and purged the instant you burn memory or close the tab.

No accounts. No analytics. No external fonts or CDNs. No `localStorage`, no `sessionStorage`, no cookies, no masters.

---

## 02. Entropy Thresholds

<img src="./public/redline-pq-thresholds.svg" alt="Grover Quantum Entropy Threshold Scale from 0 to 512 classical bits" width="100%" />

| Tier | Classical Bits ($H$) | Post-Quantum Bits ($H/2$) | Visual Treatment | Verdict |
| :--- | :---: | :---: | :--- | :--- |
| **State-Readable** | `< 128b` | `< 64b PQ` | Hazard Yellow/Black Stripes (`#FACC15` / `#0A0A0A`) | Falls to classical & quantum brute-force |
| **Classical Safe** | `128–255b` | `64–127b PQ` | Stark Newsprint Bone (`#F4F1EA`) | Resists legacy rigs, exposed to Grover search |
| **Post-Quantum Autonomous** | `≥ 256b` | `≥ 128b PQ` | Blazing Revolutionary Red (`#E60023`) | Unbreakable by state quantum arrays |

> **Default posture:** Both **Cipher String** (`44` chars across 90 glyphs = `285.6b` classical / `142.8b` PQ) and **Commune Passphrase** (`24` words from a 2,048-word list = `264b` classical / `132b` PQ) launch **above the 256-bit post-quantum threshold** out of the box.

---

## 03. Three Forge Modes

| Mode | Purpose | Controls & Specs |
| :--- | :--- | :--- |
| **Cipher String** | High-entropy random passwords | Length `16–128` (default `44`) · Upper (`A–Z`), Lower (`a–z`), Numbers (`0–9`), Symbols (`!@#$%...`) · **Purge Ambiguous Glyphs** (`0, O, o, 1, l, I, \|`) |
| **Commune Passphrase** | Memorable Diceware-style phrases | Built-in **2,048-word** curated list (`11.00` bits/word, zero duplicates) · `6–24` words · Separators (`-`, `.`, `_`, `space`, `random`) · `lowercase` / `Title Case` / `ALL CAPS` · Optional random number + symbol injection |
| **Direct Action Key** | SSH, PGP & vault recovery blocks | **HEX** (`4b/char`), **BASE64URL** (`6b/char`), **BASE32** (`5b/char`) · `4-CHAR` or `5-CHAR` blocks · Strength targets `128 / 192 / 256 / 384 / 512` bits |

### Zero-Collision Formatting
- **Hex & Base32** recovery keys are grouped with hyphens (`A7F9-3C1E-9B2D-...`).
- **Base64URL** recovery keys use a non-colliding colon separator (`aB3_:9x-K:7mQ2:...`) so a separator is never confused with a literal `-` inside the Base64URL alphabet.
- Unbroken word/block wrapping keeps every passphrase word and key block intact across desktop and mobile viewports.

---

## 04. Cryptographic Rigor

### True CSPRNG + Zero Modulo Bias
`Math.random()` is banned across the codebase. Every random index is drawn via **rejection sampling** over a 32-bit unsigned integer space:

```ts
const range = 0x100000000;
const limit = Math.floor(range / max) * max;
const buf = new Uint32Array(1);

while (true) {
  crypto.getRandomValues(buf);
  if (buf[0] < limit) {
    return buf[0] % max;
  }
  // Reject draw >= limit so every outcome in [0, max) is strictly uniform
}
```

### Ephemeral Memory & Clipboard Hygiene
- **Zero persistence:** Generated secrets live exclusively inside React component state (`useState`). Closing or refreshing the tab destroys every value.
- **Burner Log (RAM Vault):** Keeps up to the last `5` forged secrets masked in volatile memory with individual reveal/copy/burn actions and a one-click **Burn Memory / Purge** button.
- **Clipboard Auto-Clear:** Copying stamps `[ SECURED TO CLIPBOARD ]` over the chamber and starts a **30-second countdown** that overwrites the clipboard (with a manual **Clear Now** button). Includes an iframe-safe `execCommand('copy')` fallback when the async Clipboard API is blocked by Permissions Policy.
- **Exact Pool Accounting:** Enabling *Purge Ambiguous Glyphs* removes `0, O, o, 1, l, I, |` from the active character pool **and** honestly recalculates $H = L \times \log_2(N)$ from the smaller pool.

---

## 05. Keyboard Controls & Display Legend

| Keycap | Action |
| :--- | :--- |
| `SPACE` or `R` | Forge a new secret (archives the previous one in the Burner Log) |
| `C` | Copy the active secret to clipboard and start the 30s auto-clear timer |

| Glyph Color | Character Class | Notes |
| :--- | :--- | :--- |
| `#F4F1EA` **Newsprint Bone** | Letters (`A–Z`, `a–z`) | High-contrast base glyph |
| `#E60023` **Revolutionary Red** | Numbers (`0–9`) | Rendered with **slashed zero** (`font-variant-numeric: slashed-zero`) |
| `#FACC15` **Hazard Yellow** | Symbols & separators | Distinguishes punctuation from alphanumerics at a glance |

---

## 06. Visual Design System

| Token | Hex | Role |
| :--- | :---: | :--- |
| **Void Black** | `#0A0A0A` | Primary canvas, resistance background, hard offset shadows |
| **Revolutionary Red** | `#E60023` | Active states, Post-Quantum safe framing, Constructivist split |
| **Newsprint Bone** | `#F4F1EA` | High-contrast typography, stark borders, Classical Safe tier |
| **Industrial Steel** | `#222222` | Structural framing and inactive meter segments |
| **Hazard Yellow** | `#FACC15` | Compromised warning stripes, symbols, focus rings |

- `0px` border-radius everywhere—hard offset drop shadows (`4px 4px 0px`), zero blurs, zero glassmorphism.
- System-native condensed display + `JetBrains Mono` stacks—**zero external font CDN requests**.
- Full `prefers-reduced-motion` compliance (teleprinter scramble and stamp slam animations settle instantly).
- Full ARIA labeling (`tablist`, `checkbox`, `meter`, `role="status"`, `role="alert"`) and `3px` high-contrast focus outlines.

---

## 07. Project Structure

```text
├── public/
│   ├── redline-pq-banner.svg        # Constructivist README hero banner
│   └── redline-pq-thresholds.svg    # Grover entropy threshold visual scale
├── src/
│   ├── components/
│   │   ├── BurnerLog.tsx            # Volatile 5-slot RAM vault + Purge
│   │   ├── EntropyManifesto.tsx     # Dual-metric Grover dashboard & 32-block meter
│   │   ├── GeneratorControls.tsx    # Brutalist tabs & controls for Modes A, B, C
│   │   ├── Icons.tsx                # Inline geometric Constructivist SVGs
│   │   └── SecretDisplay.tsx        # Color-coded output, scramble, stamp & auto-clear
│   ├── crypto/
│   │   ├── engine.ts                # Pure CSPRNG, rejection sampling & entropy math
│   │   ├── engine.test.ts           # Deterministic node:test verification suite
│   │   └── wordlist.ts              # Verified 2,048-word Diceware list (11b/word)
│   ├── App.tsx                      # App state, keyboard shortcuts & layout shell
│   ├── index.css                    # Tailwind v4 theme, textures & brutalist controls
│   └── main.tsx                     # React entry point
├── index.html                       # Synced metadata, zero external URLs
├── package.json
└── vite.config.ts
```

---

## 08. Run Locally & Verify

### Prerequisites
- Node.js `>= 20` (for native `node:test` and modern Vite tooling)

### Commands

```bash
# 1. Install dependencies
npm install

# 2. Start the development server on http://localhost:3000
npm run dev

# 3. Run cryptographic unit tests (wordlist, rejection sampling, Grover math, all 3 modes)
npx tsx --test src/crypto/engine.test.ts

# 4. Type-check with TypeScript
npm run lint

# 5. Build the production bundle into dist/
npm run build
```

The unit test suite (`src/crypto/engine.test.ts`) verifies:
- Exact power-of-two wordlist size (`2048`), zero duplicates, lowercase ASCII only (`11` bits/word)
- Exact rejection sampling (draws `>= floor(2^32 / max) * max` are rejected)
- Bucket bounds and uniformity across `4,500` draws
- Classical vs. Grover post-quantum tier thresholds (`128b`, `256b`)
- Complete removal of `0, O, o, 1, l, I, |` when *Purge Ambiguous Glyphs* is active
- Exact formatting and character alphabets for Cipher String, Commune Passphrase, and Direct Action Key (`hex`, `base32`, `base64url`)

---

<div align="center">

<sub>**NO TELEMETRY · NO TRACKERS · NO MASTERS · 100% CLIENT-SIDE**</sub>  
<sub>Built with React 19, TypeScript, Vite, and Tailwind CSS v4.</sub>

</div>
