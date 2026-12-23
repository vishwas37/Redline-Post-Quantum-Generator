# Mega Prompt: Radical Anarcho-Communist Post-Quantum Password Generator

## 1. Role & Objective

Act as a **Principal Cryptography Engineer**, **Senior Frontend Architect**, and **Radical Graphic Designer**. Your task is to design and build a **single-file, 100% client-side Post-Quantum Password & Passphrase Generator** web application.

The application must combine **authentic cryptographic rigor** (accounting for Grover’s algorithm and eliminating modulo bias to resist state and corporate quantum surveillance) with a **bold, uncompromising Anarcho-Communist / Constructivist Neo-Brutalist Zine aesthetic**.

## 2. Cryptographic & Post-Quantum Requirements

Because Grover’s quantum search algorithm effectively halves the bit-strength of symmetric keys and passwords against brute-force attacks, a standard 128-bit password only provides 64 bits of post-quantum security. Your implementation must reflect this reality:

1. **True CSPRNG:** Strictly use `window.crypto.getRandomValues()`. Never use `Math.random()`.
2. **Zero Modulo Bias:** Implement **rejection sampling** when mapping random bytes to character sets or wordlists so every character/word has an exact uniform probability.
3. **Post-Quantum Entropy Calculation:**
   * Calculate **Classical Entropy**: $H = L \times \log_2(N)$ (where $L$ is length/word count and $N$ is pool size).
   * Calculate **Quantum-Adjusted Entropy (Grover's Bound)**: $H_{PQ} = H / 2$.
   * Clearly indicate when a password crosses the **Post-Quantum Safe Threshold** ($\ge 256$ classical bits / $\ge 128$ quantum bits).
4. **Zero-Knowledge & Ephemeral Privacy (No Masters, No Trackers):**
   * Zero network requests, zero analytics, zero `localStorage` or `sessionStorage` persistence for generated secrets.
   * Include a **Clipboard Auto-Clear** feature (e.g., clears clipboard or warns user after 30 seconds to leave no trace).

## 3. Aesthetic & Design System: "Agitprop Brutalism / Anarcho-Communist Zine"

Reject sleek corporate minimalism. Design the interface like a **revolutionary underground pamphlet meets Soviet Constructivist poster and cyberpunk punk zine**:

* **Color Palette:**
  * **Void Black (`#0A0A0A`):** Primary background, representing anarchy and resistance.
  * **Revolutionary Red (`#E60023` or `#D90429`):** Primary accent, active states, and solidarity stripes.
  * **Newsprint Bone (`#F4F1EA`):** High-contrast text, stark brutalist panels, and inverted highlight blocks.
  * **Industrial Gray / Steel (`#222222`):** Secondary structural framing.
  * **Dynamic Entropy Status Colors:**
    * *Compromised / State-Readable (<128 bits):* Warning Yellow/Black Hazard Stripes (`#FACC15` on `#0A0A0A`).
    * *Classical Safe (128–255 bits):* Stark Newsprint White (`#F4F1EA`).
    * *Post-Quantum Autonomous ($\ge 256$ bits):* Blazing Revolutionary Red (`#E60023`) with bold solid-block framing.

* **Visual Motifs & Layout:**
  * **Hard-Edged Neo-Brutalism:** `0px` border-radius everywhere. Thick `2px` to `4px` solid borders (`#F4F1EA` or `#E60023`) and hard, offset drop shadows (`4px 4px 0px #E60023` or `#F4F1EA`)—no soft blurs or corporate glassmorphism.
  * **Constructivist Geometry:** Diagonal red-and-black split backgrounds (nodding to the anarcho-communist bisected flag), subtle SVG halftone/grain noise overlay for a xeroxed zine texture, and bold angled divider bars.
  * **Iconography:** Custom inline geometric SVGs (e.g., stylized 5-point stars, crossed wrenches/gears, padlock breaking chains, radio/signal towers).

* **Typography:**
  * **Headers & Banners:** Heavy, condensed uppercase geometric/grotesk or stencil-style sans-serif (e.g., `Oswald`, `Space Grotesk`, `Impact`, or `Arial Black`) with tight tracking and aggressive hierarchy.
  * **Secrets Display:** Raw, heavy monospace (`JetBrains Mono`, `Space Mono`, or `Courier New`) with **high-contrast character class highlighting** (letters in `#F4F1EA`, numbers in `#E60023`, symbols in `#FACC15`) so users can easily distinguish `0` vs `O` and `1` vs `l` vs `I`.

* **Micro-Interactions:**
  * **Typewriter / Teleprinter Scramble:** When generating a new secret, rapidly clack/scramble through random glyphs (~200ms) like a cipher machine.
  * **Mechanical Tactility:** Buttons physically depress (`translate(4px, 4px)` with shadow collapsing to `0px`) on click.
  * **Bold Stamp Feedback:** Copying a password flashes a stark, rotated rubber-stamp badge (e.g., `[ SECURED TO CLIPBOARD ]`).

## 4. Core Features & Modes

Include a chunky, high-contrast brutalist tab bar allowing users to switch between three generation modes:

### Mode A: CIPHER STRING (High-Entropy Random)
* **Length Slider:** Custom chunky block slider from 16 to 128 characters (default: **44 characters** for $\ge 256$-bit entropy with full charset).
* **Character Sets:** Toggleable brutalist checkbox blocks for Uppercase (`A-Z`), Lowercase (`a-z`), Numbers (`0-9`), and Symbols (`!@#$%^&*...`).
* **Smart Filters:** Toggle to *Purge Ambiguous Glyphs* (`0, O, o, 1, l, I, |`).

### Mode B: COMMUNE PASSPHRASE (Diceware-Style)
* Embed a clean, curated, high-entropy built-in wordlist (at least 512–1024 distinct, easy-to-type English words—optionally including a mix of everyday words and solidarity/collective/industrial vocabulary).
* **Word Count Slider:** 6 to 24 words (with clear markers showing the threshold for 256-bit classical / 128-bit PQ security).
* **Formatting Options:** Custom separator (`-`, `.`, `_`, `space`, or random symbol), ALL CAPS / Title Case toggle, and optional random number/symbol injection.

### Mode C: DIRECT ACTION KEY (Recovery Block)
* Generates cryptographically random **Hex**, **Base64URL**, or **Base32** keys formatted in readable 4- or 5-character hyphenated blocks (e.g., `A7F9-3C1E-9B2D-...`) ideal for SSH, PGP, or encrypted vault recovery.

## 5. Interactive Telemetry & UX Polish

* **Dual-Metric Strength Dashboard ("ENTROPY MANIFESTO"):**
  * Display **Classical Bits**, **Post-Quantum Effective Bits (Grover-Adjusted)**, and a segmented, chunky block progress bar.
  * Display a punchy, thematic **Quantum Resistance Verdict** (e.g., *"UNBREAKABLE BY STATE QUANTUM ARRAYS — 256-BIT CLASSICAL / 128-BIT PQ"*).
* **Ephemeral RAM Vault ("BURNER LOG"):**
  * Keeps the last 5 generated passwords *in volatile RAM only* during the current session, with a prominent red **"BURN MEMORY / PURGE"** button.
* **Keyboard Shortcuts:**
  * `Space` or `R` to forge a new secret.
  * `C` to copy to clipboard.
  * Raw, monospace shortcut keycaps displayed in a ticker-style footer.
* **Responsive & Accessible:**
  * Rock-solid layout on both desktop and mobile viewports.
  * Full ARIA labels, high-contrast focus outlines, and `prefers-reduced-motion` support.

## 6. Technical Delivery Constraints

* **Single-File Architecture:** Deliver the entire application in **one self-contained `.html` file** (embedding all CSS and JavaScript, using pure modern CSS or Tailwind via CDN).
* **Clean Code:** Write modular, well-commented JavaScript separating the cryptographic engine, entropy math, and UI rendering.
* **No Placeholders:** Do not truncate the wordlist or omit any features. The output must be immediately runnable in any modern browser.