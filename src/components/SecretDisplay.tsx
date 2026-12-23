import { Copy, RefreshCw, ShieldAlert, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import type { SecurityTier } from '../crypto/engine';

interface SecretDisplayProps {
  secret: string;
  displayText: string;
  mode: 'cipher' | 'passphrase' | 'key';
  tier: SecurityTier;
  copiedStampVisible: boolean;
  clipboardCountdown: number | null;
  clipboardError: string | null;
  onForge: () => void;
  onCopy: () => void;
  onClearClipboard: () => void;
}

function classifyChar(ch: string): string {
  if (ch >= '0' && ch <= '9') {
    return 'text-[#E60023] font-bold';
  }
  if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
    return 'text-[#F4F1EA] font-semibold';
  }
  if (ch === ' ') {
    return 'text-[#888888]';
  }
  return 'text-[#FACC15] font-bold';
}

export function SecretDisplay({
  secret,
  displayText,
  mode,
  tier,
  copiedStampVisible,
  clipboardCountdown,
  clipboardError,
  onForge,
  onCopy,
  onClearClipboard,
}: SecretDisplayProps) {
  const frameStyle = useMemo(() => {
    if (tier === 'COMPROMISED') {
      return {
        border: 'border-[#FACC15]',
        shadow: 'brutal-shadow-hazard',
        accentBar: 'hazard-stripes',
        tagBg: 'bg-[#FACC15] text-[#0A0A0A]',
        tagText: 'EXPOSED SECRET',
      };
    }
    if (tier === 'CLASSICAL') {
      return {
        border: 'border-[#F4F1EA]',
        shadow: 'brutal-shadow-bone',
        accentBar: 'bg-[#F4F1EA]',
        tagBg: 'bg-[#F4F1EA] text-[#0A0A0A]',
        tagText: 'CLASSICAL KEY',
      };
    }
    return {
      border: 'border-[#E60023]',
      shadow: 'brutal-shadow-red-lg',
      accentBar: 'bg-[#E60023]',
      tagBg: 'bg-[#E60023] text-[#F4F1EA]',
      tagText: 'POST-QUANTUM KEY',
    };
  }, [tier]);

  const chars = useMemo(() => Array.from(displayText), [displayText]);

  // Split into unbroken chunks (including trailing separator) for key and passphrase modes
  const tokens = useMemo(() => {
    if (mode === 'cipher') return null;
    const result: string[] = [];
    let current = '';
    for (const ch of displayText) {
      current += ch;
      if (ch === '-' || ch === ':' || ch === '.' || ch === '_' || ch === ' ') {
        result.push(current);
        current = '';
      }
    }
    if (current) result.push(current);
    return result;
  }, [displayText, mode]);

  // Adaptive font sizing so both short keys and 128-char strings / 24-word passphrases stay readable
  const sizeClass =
    secret.length <= 36
      ? 'text-xl sm:text-2xl lg:text-[26px] leading-snug'
      : secret.length <= 72
        ? 'text-lg sm:text-xl leading-relaxed'
        : 'text-base sm:text-[17px] leading-relaxed';

  return (
    <section
      aria-label="Generated secret vault"
      className={`relative bg-[#111111] border-4 ${frameStyle.border} ${frameStyle.shadow}`}
    >
      {/* Top status bar stripe */}
      <div className={`h-2.5 w-full ${frameStyle.accentBar}`} aria-hidden="true" />

      <div className="p-4 sm:p-6">
        {/* Top metadata row: class legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b-2 border-[#2A2A2A]">
          <span
            className={`px-2.5 py-0.5 text-xs font-bold tracking-widest uppercase whitespace-nowrap ${frameStyle.tagBg}`}
          >
            {frameStyle.tagText}
          </span>
          <div
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] secret-mono uppercase tracking-wider text-[#B8B4AC]"
            aria-label="Character class color legend"
          >
            <span className="whitespace-nowrap">
              <span className="inline-block w-2.5 h-2.5 bg-[#F4F1EA] mr-1.5 align-middle" aria-hidden="true" />
              A-Z
            </span>
            <span className="whitespace-nowrap">
              <span className="inline-block w-2.5 h-2.5 bg-[#E60023] mr-1.5 align-middle" aria-hidden="true" />
              0-9
            </span>
            <span className="whitespace-nowrap">
              <span className="inline-block w-2.5 h-2.5 bg-[#FACC15] mr-1.5 align-middle" aria-hidden="true" />
              SYM
            </span>
            <span className="text-[#8E8A82] whitespace-nowrap">· {secret.length} CHARS</span>
          </div>
        </div>

        {/* Secret Output Box */}
        <div className="relative min-h-[124px] sm:min-h-[140px] flex items-center bg-[#0A0A0A] border-2 border-[#333333] p-4 sm:p-5 overflow-hidden">
          <output
            data-testid="generated-secret"
            aria-live="polite"
            aria-label={`Generated secret: ${secret}`}
            className={`secret-mono block w-full select-all tracking-wide ${
              mode === 'cipher' ? 'break-all' : 'break-normal'
            } ${sizeClass}`}
          >
            {tokens
              ? tokens.map((token, tIdx) => (
                  <span key={tIdx} className="inline-block whitespace-nowrap">
                    {Array.from(token).map((ch, cIdx) => (
                      <span key={cIdx} className={classifyChar(ch)}>
                        {ch}
                      </span>
                    ))}
                  </span>
                ))
              : chars.map((ch, i) => (
                  <span key={i} className={classifyChar(ch)}>
                    {ch}
                  </span>
                ))}
          </output>

          {/* Stark Rotated Rubber Stamp on Copy */}
          {copiedStampVisible && (
            <div
              role="status"
              aria-live="assertive"
              className="stamp-slam pointer-events-none absolute top-1/2 left-1/2 z-20 border-4 border-[#E60023] bg-[#F4F1EA] px-4 py-2 text-center shadow-[4px_4px_0px_#0A0A0A]"
            >
              <span className="block secret-mono text-sm sm:text-base font-extrabold tracking-widest text-[#E60023] whitespace-nowrap">
                [ SECURED TO CLIPBOARD ]
              </span>
            </div>
          )}
        </div>

        {/* Clipboard auto-clear notice or copy fallback error */}
        {clipboardCountdown !== null && (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 flex flex-wrap items-center justify-between gap-2 bg-[#1A1A1A] border-2 border-[#FACC15] px-3 py-2"
          >
            <div className="flex items-center gap-2 text-xs secret-mono uppercase tracking-wider text-[#FACC15]">
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                CLIPBOARD AUTO-CLEAR IN <strong className="text-[#F4F1EA]">{clipboardCountdown}S</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={onClearClipboard}
              className="brutal-btn flex items-center gap-1.5 bg-[#0A0A0A] border-2 border-[#FACC15] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FACC15] hover:bg-[#FACC15] hover:text-[#0A0A0A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Clear Now
            </button>
          </div>
        )}

        {clipboardError && (
          <div
            role="alert"
            className="mt-3 border-2 border-[#E60023] bg-[#1E0A0D] px-3 py-2 text-xs secret-mono text-[#F4F1EA]"
          >
            {clipboardError}
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={onForge}
            aria-label="Forge new secret (shortcut R or Space)"
            className="brutal-btn brutal-shadow-bone flex items-center justify-center gap-2.5 bg-[#E60023] border-3 border-[#F4F1EA] px-5 py-3.5 text-base font-bold uppercase tracking-widest text-[#F4F1EA] hover:bg-[#C7001E] whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-5 h-5 shrink-0" aria-hidden="true" />
            Forge New Secret
          </button>

          <button
            type="button"
            onClick={onCopy}
            aria-label="Copy secret to clipboard (shortcut C)"
            className="brutal-btn brutal-shadow-red flex items-center justify-center gap-2.5 bg-[#F4F1EA] border-3 border-[#0A0A0A] px-5 py-3.5 text-base font-bold uppercase tracking-widest text-[#0A0A0A] hover:bg-[#FACC15] whitespace-nowrap cursor-pointer"
          >
            <Copy className="w-5 h-5 shrink-0" aria-hidden="true" />
            Copy Secret
          </button>
        </div>
      </div>
    </section>
  );
}
