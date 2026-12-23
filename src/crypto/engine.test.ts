import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AMBIGUOUS_CHARS,
  BASE32_ALPHABET,
  BASE64URL_ALPHABET,
  HEX_ALPHABET,
  buildCipherPool,
  calculateActionKeyEntropy,
  calculateCipherEntropy,
  calculatePassphraseEntropy,
  classifySecurityTier,
  generateCipherString,
  generateCommunePassphrase,
  generateDirectActionKey,
  secureRandomInt,
} from './engine';
import { BITS_PER_WORD, COMMUNE_WORDLIST, WORDLIST_SIZE } from './wordlist';

test('wordlist has exact power-of-two size (2048) with zero duplicates and clean lowercase ASCII', () => {
  assert.equal(WORDLIST_SIZE, 2048);
  assert.equal(COMMUNE_WORDLIST.length, 2048);
  assert.equal(BITS_PER_WORD, 11);

  const unique = new Set(COMMUNE_WORDLIST);
  assert.equal(unique.size, 2048);

  for (const word of COMMUNE_WORDLIST) {
    assert.match(word, /^[a-z]{2,10}$/, `Invalid word entry: ${word}`);
  }
});

test('secureRandomInt implements exact rejection sampling without modulo bias', () => {
  const max = 10;
  const limit = Math.floor(0x100000000 / max) * max;
  // First two draws are >= limit and MUST be rejected; third draw is valid.
  const draws = [0xffffffff, limit, limit - 3];
  let cursor = 0;
  let rejections = 0;

  const result = secureRandomInt(
    max,
    (arr) => {
      arr[0] = draws[cursor++];
      return arr;
    },
    () => {
      rejections++;
    }
  );

  assert.equal(rejections, 2);
  assert.equal(cursor, 3);
  assert.equal(result, (limit - 3) % max);
});

test('secureRandomInt stays strictly within [0, max) across many draws', () => {
  const max = 90;
  const counts = new Array(max).fill(0);
  for (let i = 0; i < 4500; i++) {
    const n = secureRandomInt(max);
    assert.ok(n >= 0 && n < max);
    counts[n]++;
  }
  // Every bucket should be hit at least once in 4500 uniform draws over 90 buckets (mean = 50)
  for (const count of counts) {
    assert.ok(count > 10, `Suspiciously low bucket count: ${count}`);
  }
});

test('security tier thresholds reflect Grover classical/PQ split', () => {
  assert.equal(classifySecurityTier(0), 'COMPROMISED');
  assert.equal(classifySecurityTier(127.9), 'COMPROMISED');
  assert.equal(classifySecurityTier(128), 'CLASSICAL');
  assert.equal(classifySecurityTier(255.9), 'CLASSICAL');
  assert.equal(classifySecurityTier(256), 'POST_QUANTUM');
  assert.equal(classifySecurityTier(512), 'POST_QUANTUM');
});

test('default 44-char cipher string achieves >= 256 classical / >= 128 post-quantum bits', () => {
  const secret = generateCipherString({
    length: 44,
    upper: true,
    lower: true,
    numbers: true,
    symbols: true,
    purgeAmbiguous: false,
  });

  assert.equal(secret.value.length, 44);
  assert.equal(secret.entropy.tier, 'POST_QUANTUM');
  assert.ok(secret.entropy.classicalBits >= 256);
  assert.equal(secret.entropy.quantumBits, secret.entropy.classicalBits / 2);
  assert.ok(secret.entropy.quantumBits >= 128);
});

test('purgeAmbiguous strips 0, O, o, 1, l, I, | from pool and generated secrets', () => {
  const pool = buildCipherPool({
    upper: true,
    lower: true,
    numbers: true,
    symbols: true,
    purgeAmbiguous: true,
  });

  for (const ch of AMBIGUOUS_CHARS) {
    assert.equal(pool.includes(ch), false, `Pool still contains ambiguous char: ${ch}`);
  }

  const secret = generateCipherString({
    length: 128,
    upper: true,
    lower: true,
    numbers: true,
    symbols: true,
    purgeAmbiguous: true,
  });

  for (const ch of secret.value) {
    assert.equal(AMBIGUOUS_CHARS.has(ch), false, `Generated secret contains ambiguous char: ${ch}`);
  }
});

test('commune passphrase reaches POST_QUANTUM at 24 words (264 classical / 132 PQ bits)', () => {
  const entropy = calculatePassphraseEntropy({
    wordCount: 24,
    separator: '-',
    casing: 'lower',
    injectNumberSymbol: false,
  });

  assert.equal(entropy.classicalBits, 264);
  assert.equal(entropy.quantumBits, 132);
  assert.equal(entropy.tier, 'POST_QUANTUM');

  const phrase = generateCommunePassphrase({
    wordCount: 12,
    separator: '.',
    casing: 'title',
    injectNumberSymbol: false,
  });
  const parts = phrase.value.split('.');
  assert.equal(parts.length, 12);
  for (const p of parts) {
    assert.match(p, /^[A-Z][a-z]+$/);
  }
});

test('commune passphrase ALL CAPS and number/symbol injection work accurately', () => {
  const base = calculatePassphraseEntropy({
    wordCount: 16,
    separator: '_',
    casing: 'upper',
    injectNumberSymbol: false,
  });
  const injected = calculatePassphraseEntropy({
    wordCount: 16,
    separator: '_',
    casing: 'upper',
    injectNumberSymbol: true,
  });
  assert.ok(injected.classicalBits > base.classicalBits);

  const phrase = generateCommunePassphrase({
    wordCount: 8,
    separator: '_',
    casing: 'upper',
    injectNumberSymbol: true,
  });
  assert.equal(phrase.value.split('_').length, 8);
  assert.match(phrase.value, /[!@#$%^&*?+=]\d{2}/);
});

test('direct action key generates exact alphabet and readable 4/5-char hyphenated blocks', () => {
  const hexKey = generateDirectActionKey({ format: 'hex', blockSize: 4, targetBits: 256 });
  const hexRaw = hexKey.value.replace(/-/g, '');
  assert.equal(hexRaw.length, 64);
  for (const ch of hexRaw) assert.ok(HEX_ALPHABET.includes(ch));
  for (const block of hexKey.value.split('-')) assert.equal(block.length, 4);
  assert.equal(hexKey.entropy.classicalBits, 256);
  assert.equal(hexKey.entropy.quantumBits, 128);
  assert.equal(hexKey.entropy.tier, 'POST_QUANTUM');

  const b32Key = generateDirectActionKey({ format: 'base32', blockSize: 5, targetBits: 256 });
  const b32Raw = b32Key.value.replace(/-/g, '');
  assert.equal(b32Raw.length, 52);
  for (const ch of b32Raw) assert.ok(BASE32_ALPHABET.includes(ch));
  assert.ok(b32Key.value.split('-')[0].length === 5);

  const b64Key = generateDirectActionKey({ format: 'base64url', blockSize: 4, targetBits: 256 });
  const b64Raw = b64Key.value.replace(/:/g, '');
  assert.equal(b64Raw.length, 43);
  for (const ch of b64Raw) assert.ok(BASE64URL_ALPHABET.includes(ch));
  assert.ok(calculateActionKeyEntropy({ format: 'base64url', blockSize: 4, targetBits: 256 }).classicalBits >= 256);
});

test('cipher entropy scales linearly with length and matches exact formula', () => {
  const rep = calculateCipherEntropy({
    length: 20,
    upper: false,
    lower: false,
    numbers: true,
    symbols: false,
    purgeAmbiguous: false,
  });
  assert.equal(rep.poolSize, 10);
  assert.ok(Math.abs(rep.classicalBits - 20 * Math.log2(10)) < 1e-9);
  assert.equal(rep.quantumBits, rep.classicalBits / 2);
  assert.equal(rep.tier, 'COMPROMISED');
});
