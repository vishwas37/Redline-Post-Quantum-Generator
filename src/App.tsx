import { useCallback, useEffect, useRef, useState } from 'react';
import { BurnerLog } from './components/BurnerLog';
import { EntropyManifesto } from './components/EntropyManifesto';
import { GeneratorControls } from './components/GeneratorControls';
import { BisectedFlagMark, FivePointStar } from './components/Icons';
import { SecretDisplay } from './components/SecretDisplay';
import {
  generateCipherString,
  generateCommunePassphrase,
  generateDirectActionKey,
  getScrambleAlphabet,
  secureRandomInt,
  type ActionKeyOptions,
  type CipherOptions,
  type GeneratedSecret,
  type GenerationMode,
  type PassphraseOptions,
} from './crypto/engine';

const DEFAULT_CIPHER: CipherOptions = {
  length: 44,
  upper: true,
  lower: true,
  numbers: true,
  symbols: true,
  purgeAmbiguous: false,
};

const DEFAULT_PASSPHRASE: PassphraseOptions = {
  wordCount: 24,
  separator: '-',
  casing: 'lower',
  injectNumberSymbol: false,
};

const DEFAULT_KEY: ActionKeyOptions = {
  format: 'hex',
  blockSize: 4,
  targetBits: 256,
};

const BURNER_LIMIT = 5;
const CLIPBOARD_CLEAR_SECONDS = 30;
const SCRAMBLE_DURATION_MS = 200;

function generateForMode(
  mode: GenerationMode,
  cipherOpts: CipherOptions,
  passphraseOpts: PassphraseOptions,
  keyOpts: ActionKeyOptions
): GeneratedSecret {
  if (mode === 'passphrase') {
    return generateCommunePassphrase(passphraseOpts);
  }
  if (mode === 'key') {
    return generateDirectActionKey(keyOpts);
  }
  return generateCipherString(cipherOpts);
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function App() {
  const [mode, setMode] = useState<GenerationMode>('cipher');
  const [cipherOptions, setCipherOptions] = useState<CipherOptions>(DEFAULT_CIPHER);
  const [passphraseOptions, setPassphraseOptions] = useState<PassphraseOptions>(DEFAULT_PASSPHRASE);
  const [actionKeyOptions, setActionKeyOptions] = useState<ActionKeyOptions>(DEFAULT_KEY);
  const [charsetGuardNote, setCharsetGuardNote] = useState<string | null>(null);

  // Strictly volatile RAM state — never persisted to localStorage, sessionStorage, or network.
  const [currentSecret, setCurrentSecret] = useState<GeneratedSecret>(() =>
    generateCipherString(DEFAULT_CIPHER)
  );
  const [displayText, setDisplayText] = useState<string>(currentSecret.value);
  const [burnerLog, setBurnerLog] = useState<GeneratedSecret[]>([]);

  const [copiedStampVisible, setCopiedStampVisible] = useState(false);
  const [clipboardCountdown, setClipboardCountdown] = useState<number | null>(null);
  const [clipboardError, setClipboardError] = useState<string | null>(null);

  const scrambleRafRef = useRef<number | null>(null);
  const stampTimerRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);

  const stopScramble = useCallback(() => {
    if (scrambleRafRef.current !== null) {
      cancelAnimationFrame(scrambleRafRef.current);
      scrambleRafRef.current = null;
    }
  }, []);

  const runScrambleTo = useCallback(
    (target: string, targetMode: GenerationMode) => {
      stopScramble();
      if (prefersReducedMotion() || target.length === 0) {
        setDisplayText(target);
        return;
      }

      const alphabet = getScrambleAlphabet(
        targetMode,
        targetMode === 'key' ? actionKeyOptions.format : undefined
      );
      const startTime = performance.now();
      const targetChars = Array.from(target);

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / SCRAMBLE_DURATION_MS);

        if (progress >= 1) {
          setDisplayText(target);
          scrambleRafRef.current = null;
          return;
        }

        const lockedCount = Math.floor(progress * targetChars.length);
        let frame = '';
        for (let i = 0; i < targetChars.length; i++) {
          const ch = targetChars[i];
          if (i < lockedCount || ch === ' ' || ch === '-') {
            frame += ch;
          } else {
            frame += alphabet[secureRandomInt(alphabet.length)];
          }
        }
        setDisplayText(frame);
        scrambleRafRef.current = requestAnimationFrame(tick);
      };

      scrambleRafRef.current = requestAnimationFrame(tick);
    },
    [actionKeyOptions.format, stopScramble]
  );

  const commitSecret = useCallback(
    (
      nextMode: GenerationMode,
      nextCipher: CipherOptions,
      nextPassphrase: PassphraseOptions,
      nextKey: ActionKeyOptions,
      recordPrevious: boolean
    ) => {
      const next = generateForMode(nextMode, nextCipher, nextPassphrase, nextKey);
      setCurrentSecret((prev) => {
        if (recordPrevious && prev.value && prev.value !== next.value) {
          setBurnerLog((log) => [prev, ...log].slice(0, BURNER_LIMIT));
        }
        return next;
      });
      runScrambleTo(next.value, nextMode);
    },
    [runScrambleTo]
  );

  const handleForge = useCallback(() => {
    commitSecret(mode, cipherOptions, passphraseOptions, actionKeyOptions, true);
  }, [actionKeyOptions, cipherOptions, commitSecret, mode, passphraseOptions]);

  const handleModeChange = useCallback(
    (nextMode: GenerationMode) => {
      if (nextMode === mode) return;
      setCharsetGuardNote(null);
      setMode(nextMode);
      commitSecret(nextMode, cipherOptions, passphraseOptions, actionKeyOptions, true);
    },
    [actionKeyOptions, cipherOptions, commitSecret, mode, passphraseOptions]
  );

  const handleCipherChange = useCallback(
    (next: CipherOptions) => {
      const activeCount = [next.upper, next.lower, next.numbers, next.symbols].filter(Boolean).length;
      if (activeCount === 0) {
        setCharsetGuardNote('At least one character set must stay active.');
        return;
      }
      setCharsetGuardNote(null);
      setCipherOptions(next);
      commitSecret('cipher', next, passphraseOptions, actionKeyOptions, false);
    },
    [actionKeyOptions, commitSecret, passphraseOptions]
  );

  const handlePassphraseChange = useCallback(
    (next: PassphraseOptions) => {
      setPassphraseOptions(next);
      commitSecret('passphrase', cipherOptions, next, actionKeyOptions, false);
    },
    [actionKeyOptions, cipherOptions, commitSecret]
  );

  const handleActionKeyChange = useCallback(
    (next: ActionKeyOptions) => {
      setActionKeyOptions(next);
      commitSecret('key', cipherOptions, passphraseOptions, next, false);
    },
    [cipherOptions, commitSecret, passphraseOptions]
  );

  const clearClipboard = useCallback(async () => {
    if (countdownIntervalRef.current !== null) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setClipboardCountdown(null);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText('');
      }
    } catch {
      setClipboardError('Browser blocked automatic clipboard wipe. Clear your clipboard manually.');
    }
  }, []);

  const copyValue = useCallback(async (value: string) => {
    setClipboardError(null);
    let copied = false;

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(value);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const area = document.createElement('textarea');
        area.value = value;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-9999px';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.focus();
        area.select();
        copied = document.execCommand('copy');
        document.body.removeChild(area);
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      setClipboardError('Clipboard access denied. Select the secret above and press Ctrl+C.');
      return;
    }

    // Flash stark rotated stamp
    setCopiedStampVisible(true);
    if (stampTimerRef.current !== null) {
      window.clearTimeout(stampTimerRef.current);
    }
    stampTimerRef.current = window.setTimeout(() => {
      setCopiedStampVisible(false);
    }, 1600);

    // Start 30-second clipboard auto-clear countdown
    if (countdownIntervalRef.current !== null) {
      window.clearInterval(countdownIntervalRef.current);
    }
    setClipboardCountdown(CLIPBOARD_CLEAR_SECONDS);
    countdownIntervalRef.current = window.setInterval(() => {
      setClipboardCountdown((prev) => {
        if (prev === null || prev <= 1) {
          if (countdownIntervalRef.current !== null) {
            window.clearInterval(countdownIntervalRef.current);
            countdownIntervalRef.current = null;
          }
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText('').catch(() => {});
          }
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const handleCopyCurrent = useCallback(() => {
    void copyValue(currentSecret.value);
  }, [copyValue, currentSecret.value]);

  const handleRemoveBurnerEntry = useCallback((timestamp: number, value: string) => {
    setBurnerLog((prev) => prev.filter((item) => !(item.timestamp === timestamp && item.value === value)));
  }, []);

  const handlePurgeAll = useCallback(() => {
    setBurnerLog([]);
  }, []);

  // Global keyboard shortcuts: Space / R to forge, C to copy
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      if (event.code === 'Space') {
        // Avoid hijacking Space when focused directly on a button/tab/checkbox
        if (tag === 'button') return;
        event.preventDefault();
        handleForge();
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        handleForge();
      } else if (event.key === 'c' || event.key === 'C') {
        event.preventDefault();
        handleCopyCurrent();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCopyCurrent, handleForge]);

  // Cleanup timers & RAF on unmount
  useEffect(() => {
    return () => {
      stopScramble();
      if (stampTimerRef.current !== null) window.clearTimeout(stampTimerRef.current);
      if (countdownIntervalRef.current !== null) window.clearInterval(countdownIntervalRef.current);
    };
  }, [stopScramble]);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F4F1EA] zine-texture flex flex-col">
      {/* Constructivist Bisected Header Banner */}
      <header className="relative border-b-4 border-[#F4F1EA] bg-[#0A0A0A] overflow-hidden">
        {/* Diagonal red Constructivist split backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(122deg, #E60023 0%, #E60023 28%, #0A0A0A 28%, #0A0A0A 100%)',
          }}
        />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-4">
            <BisectedFlagMark className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 brutal-shadow-black" />
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold uppercase tracking-tight leading-none text-[#F4F1EA] drop-shadow-[3px_3px_0px_#0A0A0A]">
                Redline PQ
              </h1>
              <p className="mt-1 secret-mono text-xs sm:text-[13px] uppercase tracking-widest text-[#F4F1EA] bg-[#0A0A0A] inline-block px-2 py-0.5 border border-[#F4F1EA]">
                Post-Quantum Password Forge
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 secret-mono text-[11px] uppercase tracking-wider text-[#F4F1EA] bg-[#0A0A0A]/90 sm:bg-transparent px-2 py-1 sm:p-0 border border-[#333333] sm:border-0 sm:justify-end">
            <span className="whitespace-nowrap">Zero Modulo Bias</span>
            <span aria-hidden="true" className="text-[#E60023] font-bold">/</span>
            <span className="whitespace-nowrap">Grover-Adjusted</span>
            <span aria-hidden="true" className="text-[#E60023] font-bold">/</span>
            <span className="whitespace-nowrap">Zero Storage</span>
            <span aria-hidden="true" className="text-[#E60023] font-bold">/</span>
            <span className="whitespace-nowrap">0 Network</span>
          </div>
        </div>
      </header>

      {/* Bold Angled Divider Bar */}
      <div className="h-3 w-full constructivist-divider border-b-2 border-[#0A0A0A]" aria-hidden="true" />

      {/* Main Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* Primary 12-Col Brutalist Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <SecretDisplay
              secret={currentSecret.value}
              displayText={displayText}
              mode={mode}
              tier={currentSecret.entropy.tier}
              copiedStampVisible={copiedStampVisible}
              clipboardCountdown={clipboardCountdown}
              clipboardError={clipboardError}
              onForge={handleForge}
              onCopy={handleCopyCurrent}
              onClearClipboard={clearClipboard}
            />

            <GeneratorControls
              mode={mode}
              onModeChange={handleModeChange}
              cipherOptions={cipherOptions}
              onCipherChange={handleCipherChange}
              passphraseOptions={passphraseOptions}
              onPassphraseChange={handlePassphraseChange}
              actionKeyOptions={actionKeyOptions}
              onActionKeyChange={handleActionKeyChange}
              charsetGuardNote={charsetGuardNote}
            />
          </div>

          <div className="lg:col-span-5">
            <EntropyManifesto entropy={currentSecret.entropy} />
          </div>
        </div>

        {/* Ephemeral RAM Vault */}
        <BurnerLog
          entries={burnerLog}
          onCopyEntry={copyValue}
          onRemoveEntry={handleRemoveBurnerEntry}
          onPurgeAll={handlePurgeAll}
        />

        {/* Compact Cryptographic Guarantee Strip */}
        <section
          aria-label="Cryptographic architecture summary"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t-3 border-[#2A2A2A] pt-6"
        >
          <div className="bg-[#121212] border-2 border-[#333333] p-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#E60023] mb-1">
              True CSPRNG + Rejection
            </h3>
            <p className="secret-mono text-xs leading-relaxed text-[#C4C0B8]">
              Uses <code className="text-[#F4F1EA]">crypto.getRandomValues</code> with exact threshold
              rejection so every glyph and word has uniform probability.
            </p>
          </div>
          <div className="bg-[#121212] border-2 border-[#333333] p-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#F4F1EA] mb-1">
              Grover&apos;s Quantum Bound
            </h3>
            <p className="secret-mono text-xs leading-relaxed text-[#C4C0B8]">
              Quantum search cuts effective strength in half. Secrets target 256+ classical bits
              for 128+ bits of post-quantum resistance.
            </p>
          </div>
          <div className="bg-[#121212] border-2 border-[#333333] p-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#FACC15] mb-1">
              Zero-Knowledge RAM Only
            </h3>
            <p className="secret-mono text-xs leading-relaxed text-[#C4C0B8]">
              No analytics, no external requests, no disk or storage writes. Closing this tab wipes
              every forged secret immediately.
            </p>
          </div>
        </section>
      </main>

      {/* Ticker-Style Keyboard Shortcut Footer */}
      <footer className="border-t-4 border-[#E60023] bg-[#0A0A0A] px-4 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-2 secret-mono text-xs uppercase tracking-wider text-[#C4C0B8]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="bg-[#F4F1EA] text-[#0A0A0A] font-bold px-1.5 py-0.5 border border-[#0A0A0A]">
                SPACE
              </kbd>
              <span>/</span>
              <kbd className="bg-[#F4F1EA] text-[#0A0A0A] font-bold px-1.5 py-0.5 border border-[#0A0A0A]">
                R
              </kbd>
              <span className="text-[#F4F1EA]">Forge</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="bg-[#E60023] text-[#F4F1EA] font-bold px-1.5 py-0.5 border border-[#F4F1EA]">
                C
              </kbd>
              <span className="text-[#F4F1EA]">Copy</span>
            </span>
          </div>
          <div className="flex items-center gap-2 text-[#A8A49C]">
            <FivePointStar className="w-3.5 h-3.5 text-[#E60023]" />
            <span>100% Client-Side · No Telemetry · No Masters</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
