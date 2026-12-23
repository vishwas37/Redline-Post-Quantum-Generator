import { Check, KeyRound, Lock, Type } from 'lucide-react';
import type {
  ActionKeyFormat,
  ActionKeyOptions,
  CipherOptions,
  GenerationMode,
  PassphraseCasing,
  PassphraseOptions,
  PassphraseSeparator,
} from '../crypto/engine';
import { COMMUNE_WORDLIST } from '../crypto/wordlist';

interface GeneratorControlsProps {
  mode: GenerationMode;
  onModeChange: (mode: GenerationMode) => void;
  cipherOptions: CipherOptions;
  onCipherChange: (next: CipherOptions) => void;
  passphraseOptions: PassphraseOptions;
  onPassphraseChange: (next: PassphraseOptions) => void;
  actionKeyOptions: ActionKeyOptions;
  onActionKeyChange: (next: ActionKeyOptions) => void;
  charsetGuardNote: string | null;
}

const MODE_TABS: { id: GenerationMode; label: string; shortLabel: string; icon: typeof Lock }[] = [
  { id: 'cipher', label: 'Cipher String', shortLabel: 'Cipher', icon: Lock },
  { id: 'passphrase', label: 'Commune Passphrase', shortLabel: 'Passphrase', icon: Type },
  { id: 'key', label: 'Direct Action Key', shortLabel: 'Action Key', icon: KeyRound },
];

const SEPARATORS: { value: PassphraseSeparator; label: string }[] = [
  { value: '-', label: 'HYPHEN (-)' },
  { value: '.', label: 'DOT (.)' },
  { value: '_', label: 'UNDER (_)' },
  { value: ' ', label: 'SPACE' },
  { value: 'random', label: 'RANDOM SYM' },
];

const CASINGS: { value: PassphraseCasing; label: string }[] = [
  { value: 'lower', label: 'lowercase' },
  { value: 'title', label: 'Title Case' },
  { value: 'upper', label: 'ALL CAPS' },
];

const KEY_FORMATS: { value: ActionKeyFormat; label: string; sub: string }[] = [
  { value: 'hex', label: 'HEX', sub: '4b/char' },
  { value: 'base64url', label: 'BASE64URL', sub: '6b/char' },
  { value: 'base32', label: 'BASE32', sub: '5b/char' },
];

const KEY_STRENGTHS: ActionKeyOptions['targetBits'][] = [128, 192, 256, 384, 512];

export function GeneratorControls({
  mode,
  onModeChange,
  cipherOptions,
  onCipherChange,
  passphraseOptions,
  onPassphraseChange,
  actionKeyOptions,
  onActionKeyChange,
  charsetGuardNote,
}: GeneratorControlsProps) {
  const toggleCharset = (field: 'upper' | 'lower' | 'numbers' | 'symbols') => {
    onCipherChange({
      ...cipherOptions,
      [field]: !cipherOptions[field],
    });
  };

  return (
    <section
      aria-label="Generator configuration controls"
      className="bg-[#141414] border-4 border-[#F4F1EA] brutal-shadow-bone"
    >
      {/* Mode Tab Bar */}
      <div
        role="tablist"
        aria-label="Secret generation mode"
        className="grid grid-cols-3 border-b-4 border-[#F4F1EA] bg-[#0A0A0A]"
      >
        {MODE_TABS.map((tab, idx) => {
          const active = mode === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onModeChange(tab.id)}
              className={`flex items-center justify-center gap-2 px-2 sm:px-4 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider whitespace-nowrap cursor-pointer transition-colors ${
                idx < MODE_TABS.length - 1 ? 'border-r-3 border-[#F4F1EA]' : ''
              } ${
                active
                  ? 'bg-[#E60023] text-[#F4F1EA]'
                  : 'bg-[#0A0A0A] text-[#C4C0B8] hover:bg-[#222222] hover:text-[#F4F1EA]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Mode Panel Body */}
      <div className="p-5 sm:p-6 space-y-6">
        {mode === 'cipher' && (
          <div role="tabpanel" aria-label="Cipher String options" className="space-y-6">
            {/* Length Slider */}
            <div>
              <div className="flex items-end justify-between gap-2 mb-3">
                <label
                  htmlFor="cipher-length-slider"
                  className="text-sm font-bold uppercase tracking-widest text-[#F4F1EA]"
                >
                  Character Length
                </label>
                <span className="secret-mono text-2xl font-extrabold tabular-nums text-[#E60023] bg-[#0A0A0A] border-2 border-[#E60023] px-3 py-0.5 leading-tight">
                  {cipherOptions.length}
                </span>
              </div>
              <input
                id="cipher-length-slider"
                type="range"
                min={16}
                max={128}
                step={1}
                value={cipherOptions.length}
                onChange={(e) =>
                  onCipherChange({ ...cipherOptions, length: Number(e.target.value) })
                }
                className="brutal-slider"
              />
              <div className="relative mt-2 h-4 secret-mono text-[10px] uppercase tracking-wider text-[#A8A49C]">
                <span className="absolute left-0">16</span>
                <span
                  className="absolute -translate-x-1/2 text-[#E60023] font-bold"
                  style={{ left: `${((44 - 16) / (128 - 16)) * 100}%` }}
                >
                  44 PQ-SAFE
                </span>
                <span
                  className="absolute -translate-x-1/2 text-[#F4F1EA]"
                  style={{ left: `${((64 - 16) / (128 - 16)) * 100}%` }}
                >
                  64
                </span>
                <span className="absolute right-0">128</span>
              </div>
            </div>

            {/* Character Set Toggle Blocks */}
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#F4F1EA] mb-3">
                Active Character Sets
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { key: 'upper' as const, label: 'Uppercase', sample: 'A–Z' },
                  { key: 'lower' as const, label: 'Lowercase', sample: 'a–z' },
                  { key: 'numbers' as const, label: 'Numbers', sample: '0–9' },
                  { key: 'symbols' as const, label: 'Symbols', sample: '!@#%' },
                ].map((item) => {
                  const checked = cipherOptions[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleCharset(item.key)}
                      className={`brutal-btn flex items-center justify-between gap-2 px-3 py-3 border-3 text-left cursor-pointer ${
                        checked
                          ? 'bg-[#F4F1EA] text-[#0A0A0A] border-[#E60023] brutal-shadow-red'
                          : 'bg-[#0A0A0A] text-[#9E9A92] border-[#444444] hover:border-[#F4F1EA]'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block text-xs font-bold uppercase tracking-wider leading-tight">
                          {item.label}
                        </span>
                        <span className="block secret-mono text-[11px] opacity-80 mt-0.5">
                          {item.sample}
                        </span>
                      </span>
                      <span
                        className={`w-5 h-5 shrink-0 flex items-center justify-center border-2 ${
                          checked
                            ? 'bg-[#E60023] border-[#0A0A0A] text-[#F4F1EA]'
                            : 'bg-[#1A1A1A] border-[#666666]'
                        }`}
                        aria-hidden="true"
                      >
                        {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {charsetGuardNote && (
                <p role="alert" className="mt-2.5 secret-mono text-xs text-[#FACC15]">
                  {charsetGuardNote}
                </p>
              )}
            </div>

            {/* Smart Filter: Purge Ambiguous Glyphs */}
            <div className="pt-2 border-t-2 border-[#2A2A2A]">
              <button
                type="button"
                role="checkbox"
                aria-checked={cipherOptions.purgeAmbiguous}
                onClick={() =>
                  onCipherChange({
                    ...cipherOptions,
                    purgeAmbiguous: !cipherOptions.purgeAmbiguous,
                  })
                }
                className={`brutal-btn w-full flex items-center justify-between gap-3 px-4 py-3 border-3 cursor-pointer ${
                  cipherOptions.purgeAmbiguous
                    ? 'bg-[#FACC15] text-[#0A0A0A] border-[#0A0A0A] brutal-shadow-bone'
                    : 'bg-[#0A0A0A] text-[#F4F1EA] border-[#444444] hover:border-[#FACC15]'
                }`}
              >
                <div className="text-left">
                  <span className="block text-sm font-bold uppercase tracking-wider">
                    Purge Ambiguous Glyphs
                  </span>
                  <span className="block secret-mono text-xs opacity-85">
                    Excludes 0, O, o, 1, l, I, | from pool (reduces pool size honestly)
                  </span>
                </div>
                <span
                  className={`px-2.5 py-1 text-xs font-bold uppercase secret-mono border-2 shrink-0 ${
                    cipherOptions.purgeAmbiguous
                      ? 'bg-[#0A0A0A] text-[#FACC15] border-[#0A0A0A]'
                      : 'bg-[#222222] text-[#A8A49C] border-[#555555]'
                  }`}
                >
                  {cipherOptions.purgeAmbiguous ? 'PURGED' : 'OFF'}
                </span>
              </button>
            </div>
          </div>
        )}

        {mode === 'passphrase' && (
          <div role="tabpanel" aria-label="Commune Passphrase options" className="space-y-6">
            {/* Word Count Slider */}
            <div>
              <div className="flex items-end justify-between gap-2 mb-3">
                <div>
                  <label
                    htmlFor="word-count-slider"
                    className="block text-sm font-bold uppercase tracking-widest text-[#F4F1EA]"
                  >
                    Word Count ({COMMUNE_WORDLIST.length}-Word List · 11b/Word)
                  </label>
                </div>
                <span className="secret-mono text-2xl font-extrabold tabular-nums text-[#E60023] bg-[#0A0A0A] border-2 border-[#E60023] px-3 py-0.5 leading-tight">
                  {passphraseOptions.wordCount}
                </span>
              </div>
              <input
                id="word-count-slider"
                type="range"
                min={6}
                max={24}
                step={1}
                value={passphraseOptions.wordCount}
                onChange={(e) =>
                  onPassphraseChange({
                    ...passphraseOptions,
                    wordCount: Number(e.target.value),
                  })
                }
                className="brutal-slider"
              />
              <div className="relative mt-2 h-4 secret-mono text-[10px] uppercase tracking-wider text-[#A8A49C]">
                <span className="absolute left-0">6w (66b)</span>
                <span
                  className="absolute -translate-x-1/2 text-[#F4F1EA]"
                  style={{ left: `${((12 - 6) / (24 - 6)) * 100}%` }}
                >
                  12w (132b)
                </span>
                <span className="absolute right-0 text-[#E60023] font-bold">24w (264b PQ-SAFE)</span>
              </div>
            </div>

            {/* Separators */}
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#F4F1EA] mb-2.5">
                Word Separator
              </p>
              <div className="flex flex-wrap gap-2.5">
                {SEPARATORS.map((sep) => {
                  const active = passphraseOptions.separator === sep.value;
                  return (
                    <button
                      key={sep.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onPassphraseChange({ ...passphraseOptions, separator: sep.value })
                      }
                      className={`brutal-btn px-3 py-2 border-2 text-xs font-bold secret-mono uppercase whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#E60023] text-[#F4F1EA] border-[#F4F1EA] brutal-shadow-bone'
                          : 'bg-[#0A0A0A] text-[#C4C0B8] border-[#444444] hover:border-[#F4F1EA]'
                      }`}
                    >
                      {sep.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Casing & Number/Symbol Injection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t-2 border-[#2A2A2A]">
              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-[#F4F1EA] mb-2.5">
                  Letter Casing
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {CASINGS.map((c) => {
                    const active = passphraseOptions.casing === c.value;
                    return (
                      <button
                        key={c.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          onPassphraseChange({ ...passphraseOptions, casing: c.value })
                        }
                        className={`brutal-btn px-2 py-2.5 border-2 text-xs font-bold secret-mono whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#F4F1EA] text-[#0A0A0A] border-[#E60023]'
                            : 'bg-[#0A0A0A] text-[#C4C0B8] border-[#444444] hover:border-[#F4F1EA]'
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-[#F4F1EA] mb-2.5">
                  Extra Entropy
                </p>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={passphraseOptions.injectNumberSymbol}
                  onClick={() =>
                    onPassphraseChange({
                      ...passphraseOptions,
                      injectNumberSymbol: !passphraseOptions.injectNumberSymbol,
                    })
                  }
                  className={`brutal-btn w-full flex items-center justify-between gap-2 px-3 py-2.5 border-2 text-xs font-bold uppercase cursor-pointer ${
                    passphraseOptions.injectNumberSymbol
                      ? 'bg-[#FACC15] text-[#0A0A0A] border-[#0A0A0A]'
                      : 'bg-[#0A0A0A] text-[#F4F1EA] border-[#444444] hover:border-[#FACC15]'
                  }`}
                >
                  <span>Inject Number + Symbol</span>
                  <span className="secret-mono">
                    {passphraseOptions.injectNumberSymbol ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {mode === 'key' && (
          <div role="tabpanel" aria-label="Direct Action Key options" className="space-y-6">
            {/* Encoding Format */}
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#F4F1EA] mb-3">
                Recovery Encoding Format
              </p>
              <div className="grid grid-cols-3 gap-3">
                {KEY_FORMATS.map((fmt) => {
                  const active = actionKeyOptions.format === fmt.value;
                  return (
                    <button
                      key={fmt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onActionKeyChange({ ...actionKeyOptions, format: fmt.value })
                      }
                      className={`brutal-btn px-3 py-3 border-3 text-center cursor-pointer ${
                        active
                          ? 'bg-[#E60023] text-[#F4F1EA] border-[#F4F1EA] brutal-shadow-bone'
                          : 'bg-[#0A0A0A] text-[#C4C0B8] border-[#444444] hover:border-[#F4F1EA]'
                      }`}
                    >
                      <span className="block text-sm font-bold uppercase tracking-wider">
                        {fmt.label}
                      </span>
                      <span className="block secret-mono text-[11px] opacity-85 mt-0.5">
                        {fmt.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Key Strength & Block Grouping */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t-2 border-[#2A2A2A]">
              <div className="sm:col-span-2">
                <p className="text-sm font-bold uppercase tracking-widest text-[#F4F1EA] mb-2.5">
                  Target Classical Strength (Bits)
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {KEY_STRENGTHS.map((bits) => {
                    const active = actionKeyOptions.targetBits === bits;
                    return (
                      <button
                        key={bits}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          onActionKeyChange({ ...actionKeyOptions, targetBits: bits })
                        }
                        className={`brutal-btn py-2.5 border-2 text-xs sm:text-sm font-bold secret-mono tabular-nums cursor-pointer ${
                          active
                            ? 'bg-[#F4F1EA] text-[#0A0A0A] border-[#E60023]'
                            : 'bg-[#0A0A0A] text-[#C4C0B8] border-[#444444] hover:border-[#F4F1EA]'
                        }`}
                      >
                        {bits}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-[#F4F1EA] mb-2.5">
                  Block Size
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {([4, 5] as const).map((sz) => {
                    const active = actionKeyOptions.blockSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          onActionKeyChange({ ...actionKeyOptions, blockSize: sz })
                        }
                        className={`brutal-btn py-2.5 border-2 text-xs sm:text-sm font-bold secret-mono whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#FACC15] text-[#0A0A0A] border-[#0A0A0A]'
                            : 'bg-[#0A0A0A] text-[#C4C0B8] border-[#444444] hover:border-[#FACC15]'
                        }`}
                      >
                        {sz}-CHAR
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
