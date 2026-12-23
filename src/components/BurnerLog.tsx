import { Copy, Eye, EyeOff, Flame, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { GeneratedSecret } from '../crypto/engine';
import { CrossedWrenchGear } from './Icons';

interface BurnerLogProps {
  entries: GeneratedSecret[];
  onCopyEntry: (value: string) => void;
  onRemoveEntry: (timestamp: number, value: string) => void;
  onPurgeAll: () => void;
}

function maskSecret(value: string): string {
  const len = Math.min(28, Math.max(12, value.length));
  return '█'.repeat(len);
}

export function BurnerLog({
  entries,
  onCopyEntry,
  onRemoveEntry,
  onPurgeAll,
}: BurnerLogProps) {
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(new Set());

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handlePurge = () => {
    setRevealedKeys(new Set());
    onPurgeAll();
  };

  return (
    <section
      aria-label="Burner Log ephemeral memory vault"
      data-testid="burner-log"
      className="bg-[#141414] border-4 border-[#F4F1EA] brutal-shadow-red"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0A0A0A] px-5 py-3.5 border-b-3 border-[#F4F1EA]">
        <div className="flex items-center gap-3">
          <CrossedWrenchGear className="w-5 h-5 text-[#E60023] shrink-0" />
          <h2 className="text-lg font-bold uppercase tracking-widest text-[#F4F1EA]">
            Burner Log
          </h2>
          <span className="secret-mono text-xs uppercase tracking-wider text-[#A8A49C] hidden sm:inline">
            · Volatile RAM Only ({entries.length}/5)
          </span>
        </div>

        <button
          type="button"
          onClick={handlePurge}
          disabled={entries.length === 0}
          className="brutal-btn flex items-center gap-2 bg-[#E60023] border-2 border-[#F4F1EA] px-3.5 py-2 text-xs font-bold uppercase tracking-widest text-[#F4F1EA] hover:bg-[#FACC15] hover:text-[#0A0A0A] hover:border-[#0A0A0A] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
          Burn Memory / Purge
        </button>
      </div>

      {/* Content */}
      {entries.length === 0 ? (
        <div className="px-6 py-8 text-center secret-mono text-xs uppercase tracking-widest text-[#8E8A82]">
          RAM VAULT CLEAN — PREVIOUSLY FORGED SECRETS APPEAR HERE (MAX 5, ZERO DISK PERSISTENCE).
        </div>
      ) : (
        <ul className="divide-y-2 divide-[#2A2A2A]" role="list">
          {entries.map((entry, index) => {
            const entryKey = `${entry.timestamp}-${index}`;
            const isRevealed = revealedKeys.has(entryKey);
            const tierColor =
              entry.entropy.tier === 'POST_QUANTUM'
                ? 'text-[#E60023]'
                : entry.entropy.tier === 'COMPROMISED'
                  ? 'text-[#FACC15]'
                  : 'text-[#F4F1EA]';

            return (
              <li
                key={entryKey}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#1B1B1B]"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 secret-mono text-[11px] uppercase tracking-wider text-[#A8A49C]">
                    <span className="font-bold text-[#F4F1EA]">{entry.mode}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-bold tabular-nums ${tierColor}`}>
                      {Math.round(entry.entropy.classicalBits)}b / {Math.round(entry.entropy.quantumBits)}b PQ
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {new Date(entry.timestamp).toLocaleTimeString([], {
                        hour12: false,
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="secret-mono text-sm text-[#F4F1EA] truncate select-all">
                    {isRevealed ? entry.value : maskSecret(entry.value)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleReveal(entryKey)}
                    aria-label={isRevealed ? 'Hide secret in log' : 'Reveal secret in log'}
                    className="brutal-btn flex items-center justify-center w-9 h-9 bg-[#0A0A0A] border-2 border-[#666666] text-[#F4F1EA] hover:border-[#F4F1EA] cursor-pointer"
                  >
                    {isRevealed ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopyEntry(entry.value)}
                    aria-label="Copy secret from Burner Log"
                    className="brutal-btn flex items-center justify-center w-9 h-9 bg-[#F4F1EA] border-2 border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#FACC15] cursor-pointer"
                  >
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveEntry(entry.timestamp, entry.value)}
                    aria-label="Remove secret from Burner Log"
                    className="brutal-btn flex items-center justify-center w-9 h-9 bg-[#0A0A0A] border-2 border-[#E60023] text-[#E60023] hover:bg-[#E60023] hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
