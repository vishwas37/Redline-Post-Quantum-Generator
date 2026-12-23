import { COMMUNE_WORDLIST, BITS_PER_WORD } from './wordlist';

export type GenerationMode = 'cipher' | 'passphrase' | 'key';
export type SecurityTier = 'COMPROMISED' | 'CLASSICAL' | 'POST_QUANTUM';
export type PassphraseSeparator = '-' | '.' | '_' | ' ' | 'random';
export type PassphraseCasing = 'lower' | 'upper' | 'title';
export type ActionKeyFormat = 'hex' | 'base64url' | 'base32';

export type RandomValuesFn = (array: Uint32Array<ArrayBuffer>) => Uint32Array<ArrayBuffer>;

export const CHARSETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}<>?/|~;:.,',
} as const;

export const AMBIGUOUS_CHARS = new Set(['0', 'O', 'o', '1', 'l', 'I', '|']);
export const RANDOM_SEPARATORS = ['-', '.', '_', '+', '=', ':', '/', '!'] as const;
export const INJECTION_SYMBOLS = '!@#$%^&*?+=' as const;

export const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const BASE64URL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const HEX_ALPHABET = '0123456789ABCDEF';

export interface CipherOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  numbers: boolean;
  symbols: boolean;
  purgeAmbiguous: boolean;
}

export interface PassphraseOptions {
  wordCount: number;
  separator: PassphraseSeparator;
  casing: PassphraseCasing;
  injectNumberSymbol: boolean;
}

export interface ActionKeyOptions {
  format: ActionKeyFormat;
  blockSize: 4 | 5;
  targetBits: 128 | 192 | 256 | 384 | 512;
}

export interface EntropyReport {
  classicalBits: number;
  quantumBits: number;
  tier: SecurityTier;
  verdictLabel: string;
  verdictDetail: string;
  poolSize: number;
  unitCount: number;
  unitLabel: string;
  formulaText: string;
  classicalCrackTime: string;
  quantumCrackTime: string;
  progressPercent: number;
  rejectionCycles: number;
}

export interface GeneratedSecret {
  value: string;
  mode: GenerationMode;
  entropy: EntropyReport;
  timestamp: number;
}

const DEFAULT_GET_RANDOM_VALUES: RandomValuesFn = (array: Uint32Array<ArrayBuffer>) => {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('CSPRNG unavailable: window.crypto.getRandomValues is required.');
  }
  return cryptoObj.getRandomValues(array) as Uint32Array<ArrayBuffer>;
};

/**
 * Unbiased cryptographically secure integer in [0, max) using rejection sampling.
 * Eliminates modulo bias by rejecting any Uint32 draw >= floor(2^32 / max) * max.
 */
export function secureRandomInt(
  max: number,
  getRandomValues: RandomValuesFn = DEFAULT_GET_RANDOM_VALUES,
  onReject?: () => void
): number {
  if (!Number.isInteger(max) || max <= 0 || max > 0x100000000) {
    throw new RangeError(`max must be an integer between 1 and 2^32, received ${max}`);
  }
  if (max === 1) return 0;

  const range = 0x100000000;
  const limit = Math.floor(range / max) * max;
  const buf = new Uint32Array(1);

  while (true) {
    getRandomValues(buf);
    const draw = buf[0];
    if (draw < limit) {
      return draw % max;
    }
    if (onReject) onReject();
  }
}

export function buildCipherPool(options: Omit<CipherOptions, 'length'>): string {
  let pool = '';
  if (options.upper) pool += CHARSETS.upper;
  if (options.lower) pool += CHARSETS.lower;
  if (options.numbers) pool += CHARSETS.numbers;
  if (options.symbols) pool += CHARSETS.symbols;

  if (options.purgeAmbiguous) {
    pool = Array.from(pool)
      .filter((ch) => !AMBIGUOUS_CHARS.has(ch))
      .join('');
  }

  // Deduplicate defensively while preserving order
  return Array.from(new Set(pool)).join('');
}

export function classifySecurityTier(classicalBits: number): SecurityTier {
  if (classicalBits < 128) return 'COMPROMISED';
  if (classicalBits < 256) return 'CLASSICAL';
  return 'POST_QUANTUM';
}

/**
 * Formats order-of-magnitude brute-force duration assuming an adversary rate of 10^12 guesses/sec.
 * Uses log10 space to avoid Infinity overflow for high post-quantum entropies.
 */
export function formatCrackTime(effectiveBits: number): string {
  const guessesPerSecondLog10 = 12; // 1 trillion ops/sec baseline adversary
  // Average search space = 2^(bits - 1)
  const secondsLog10 = Math.max(0, effectiveBits - 1) * Math.LOG10E * Math.LN2 - guessesPerSecondLog10;

  if (secondsLog10 < -3) return 'INSTANT (<1 MS)';
  if (secondsLog10 < 0) return 'SUB-SECOND';
  if (secondsLog10 < 1.78) return `${Math.round(Math.pow(10, secondsLog10))} SEC`;
  if (secondsLog10 < 3.55) return `${Math.round(Math.pow(10, secondsLog10) / 60)} MIN`;
  if (secondsLog10 < 4.94) return `${Math.round(Math.pow(10, secondsLog10) / 3600)} HOURS`;
  if (secondsLog10 < 7.5) return `${Math.round(Math.pow(10, secondsLog10) / 86400)} DAYS`;

  const yearsLog10 = secondsLog10 - Math.log10(365.25 * 86400);
  if (yearsLog10 < 3) return `${Math.round(Math.pow(10, yearsLog10))} YEARS`;
  if (yearsLog10 < 6) return `${Math.round(Math.pow(10, yearsLog10 - 3))}K YEARS`;
  if (yearsLog10 < 9) return `${Math.round(Math.pow(10, yearsLog10 - 6))}M YEARS`;
  if (yearsLog10 < 10.14) return `${Math.round(Math.pow(10, yearsLog10 - 9))}B YEARS`;
  if (yearsLog10 < 15) return `~${Math.pow(10, yearsLog10 - 10.14).toFixed(0)}× AGE OF UNIVERSE`;
  return `10^${Math.floor(yearsLog10)} YEARS`;
}

export function buildEntropyReport(
  classicalBits: number,
  poolSize: number,
  unitCount: number,
  unitLabel: string,
  formulaText: string,
  rejectionCycles = 0
): EntropyReport {
  const safeClassical = Math.max(0, Number.isFinite(classicalBits) ? classicalBits : 0);
  const quantumBits = safeClassical / 2;
  const tier = classifySecurityTier(safeClassical);
  const roundedC = Math.round(safeClassical);
  const roundedQ = Math.round(quantumBits);

  let verdictLabel: string;
  let verdictDetail: string;

  if (tier === 'COMPROMISED') {
    verdictLabel = 'STATE-READABLE // COMPROMISED';
    verdictDetail = `FALLS TO CLASSICAL & QUANTUM BRUTE-FORCE — ONLY ${roundedQ}-BIT EFFECTIVE PQ RESISTANCE.`;
  } else if (tier === 'CLASSICAL') {
    verdictLabel = 'CLASSICAL SAFE // QUANTUM EXPOSED';
    verdictDetail = `RESISTS LEGACY RIGS, BUT GROVER'S ALGORITHM HALVES THIS TO ${roundedQ} PQ BITS.`;
  } else {
    verdictLabel = 'POST-QUANTUM AUTONOMOUS';
    verdictDetail = `UNBREAKABLE BY STATE QUANTUM ARRAYS — ${roundedC}-BIT CLASSICAL / ${roundedQ}-BIT PQ.`;
  }

  // Progress bar scales cleanly to 512 classical bits (256 PQ bits)
  const progressPercent = Math.min(100, Math.max(2, (safeClassical / 512) * 100));

  return {
    classicalBits: safeClassical,
    quantumBits,
    tier,
    verdictLabel,
    verdictDetail,
    poolSize,
    unitCount,
    unitLabel,
    formulaText,
    classicalCrackTime: formatCrackTime(safeClassical),
    quantumCrackTime: formatCrackTime(quantumBits),
    progressPercent,
    rejectionCycles,
  };
}

export function calculateCipherEntropy(options: CipherOptions, rejectionCycles = 0): EntropyReport {
  const pool = buildCipherPool(options);
  const poolSize = pool.length;
  const classicalBits = poolSize > 1 ? options.length * Math.log2(poolSize) : 0;
  const bitsPerChar = poolSize > 1 ? Math.log2(poolSize) : 0;

  return buildEntropyReport(
    classicalBits,
    poolSize,
    options.length,
    'CHARS',
    `${options.length} × log₂(${poolSize}) = ${options.length} × ${bitsPerChar.toFixed(2)}`,
    rejectionCycles
  );
}

export function generateCipherString(
  options: CipherOptions,
  getRandomValues: RandomValuesFn = DEFAULT_GET_RANDOM_VALUES
): GeneratedSecret {
  const pool = buildCipherPool(options);
  if (pool.length < 2) {
    throw new Error('Select at least one active character set.');
  }

  let rejections = 0;
  let value = '';
  for (let i = 0; i < options.length; i++) {
    const idx = secureRandomInt(pool.length, getRandomValues, () => {
      rejections++;
    });
    value += pool[idx];
  }

  return {
    value,
    mode: 'cipher',
    entropy: calculateCipherEntropy(options, rejections),
    timestamp: Date.now(),
  };
}

export function calculatePassphraseEntropy(options: PassphraseOptions, rejectionCycles = 0): EntropyReport {
  const baseWordBits = options.wordCount * BITS_PER_WORD;
  const gapCount = Math.max(0, options.wordCount - 1);
  const sepBits = options.separator === 'random' ? gapCount * Math.log2(RANDOM_SEPARATORS.length) : 0;
  // Random 2-digit number (00-99 = 100) + random symbol (11 choices) appended at random word slot
  const injectBits = options.injectNumberSymbol
    ? Math.log2(100) + Math.log2(INJECTION_SYMBOLS.length) + Math.log2(options.wordCount)
    : 0;

  const classicalBits = baseWordBits + sepBits + injectBits;
  const extraParts: string[] = [`${options.wordCount} × log₂(${COMMUNE_WORDLIST.length})`];
  if (sepBits > 0) extraParts.push(`${sepBits.toFixed(1)} sep`);
  if (injectBits > 0) extraParts.push(`${injectBits.toFixed(1)} inj`);

  return buildEntropyReport(
    classicalBits,
    COMMUNE_WORDLIST.length,
    options.wordCount,
    'WORDS',
    extraParts.join(' + '),
    rejectionCycles
  );
}

function applyWordCasing(word: string, casing: PassphraseCasing): string {
  if (casing === 'upper') return word.toUpperCase();
  if (casing === 'title') return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  return word.toLowerCase();
}

export function generateCommunePassphrase(
  options: PassphraseOptions,
  getRandomValues: RandomValuesFn = DEFAULT_GET_RANDOM_VALUES
): GeneratedSecret {
  let rejections = 0;
  const onReject = () => {
    rejections++;
  };

  const words: string[] = [];
  for (let i = 0; i < options.wordCount; i++) {
    const idx = secureRandomInt(COMMUNE_WORDLIST.length, getRandomValues, onReject);
    words.push(applyWordCasing(COMMUNE_WORDLIST[idx], options.casing));
  }

  if (options.injectNumberSymbol) {
    const slot = secureRandomInt(words.length, getRandomValues, onReject);
    const digits = String(secureRandomInt(100, getRandomValues, onReject)).padStart(2, '0');
    const sym = INJECTION_SYMBOLS[secureRandomInt(INJECTION_SYMBOLS.length, getRandomValues, onReject)];
    words[slot] = `${words[slot]}${sym}${digits}`;
  }

  let value = '';
  for (let i = 0; i < words.length; i++) {
    if (i > 0) {
      if (options.separator === 'random') {
        const sepIdx = secureRandomInt(RANDOM_SEPARATORS.length, getRandomValues, onReject);
        value += RANDOM_SEPARATORS[sepIdx];
      } else {
        value += options.separator;
      }
    }
    value += words[i];
  }

  return {
    value,
    mode: 'passphrase',
    entropy: calculatePassphraseEntropy(options, rejections),
    timestamp: Date.now(),
  };
}

export function getActionKeyAlphabet(format: ActionKeyFormat): string {
  if (format === 'hex') return HEX_ALPHABET;
  if (format === 'base32') return BASE32_ALPHABET;
  return BASE64URL_ALPHABET;
}

export function calculateActionKeyEntropy(options: ActionKeyOptions, rejectionCycles = 0): EntropyReport {
  const alphabet = getActionKeyAlphabet(options.format);
  const bitsPerChar = Math.log2(alphabet.length);
  const charCount = Math.ceil(options.targetBits / bitsPerChar);
  const classicalBits = charCount * bitsPerChar;

  return buildEntropyReport(
    classicalBits,
    alphabet.length,
    charCount,
    options.format.toUpperCase(),
    `${charCount} × log₂(${alphabet.length}) = ${charCount} × ${bitsPerChar.toFixed(0)}`,
    rejectionCycles
  );
}

export function generateDirectActionKey(
  options: ActionKeyOptions,
  getRandomValues: RandomValuesFn = DEFAULT_GET_RANDOM_VALUES
): GeneratedSecret {
  const alphabet = getActionKeyAlphabet(options.format);
  const bitsPerChar = Math.log2(alphabet.length);
  const charCount = Math.ceil(options.targetBits / bitsPerChar);

  let rejections = 0;
  let raw = '';
  for (let i = 0; i < charCount; i++) {
    const idx = secureRandomInt(alphabet.length, getRandomValues, () => {
      rejections++;
    });
    raw += alphabet[idx];
  }

  // Group into readable 4- or 5-character blocks; use ':' for Base64URL so separator never collides with '-' in its alphabet.
  const blocks: string[] = [];
  for (let i = 0; i < raw.length; i += options.blockSize) {
    blocks.push(raw.slice(i, i + options.blockSize));
  }
  const separator = options.format === 'base64url' ? ':' : '-';

  return {
    value: blocks.join(separator),
    mode: 'key',
    entropy: calculateActionKeyEntropy(options, rejections),
    timestamp: Date.now(),
  };
}

export function getScrambleAlphabet(mode: GenerationMode, format?: ActionKeyFormat): string {
  if (mode === 'key' && format) {
    return getActionKeyAlphabet(format);
  }
  if (mode === 'passphrase') {
    return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_#!';
  }
  return CHARSETS.upper + CHARSETS.lower + CHARSETS.numbers + '!@#$%&*?';
}
