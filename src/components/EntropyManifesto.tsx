import type { EntropyReport } from '../crypto/engine';
import { BrokenPadlock, FivePointStar, HazardWarning, SignalTower } from './Icons';

interface EntropyManifestoProps {
  entropy: EntropyReport;
}

const TOTAL_SEGMENTS = 32;

export function EntropyManifesto({ entropy }: EntropyManifestoProps) {
  const isCompromised = entropy.tier === 'COMPROMISED';
  const isClassical = entropy.tier === 'CLASSICAL';
  const isPQ = entropy.tier === 'POST_QUANTUM';

  const filledSegments = Math.min(
    TOTAL_SEGMENTS,
    Math.max(1, Math.round((entropy.classicalBits / 512) * TOTAL_SEGMENTS))
  );

  const containerStyle = isCompromised
    ? 'border-[#FACC15] brutal-shadow-hazard'
    : isClassical
      ? 'border-[#F4F1EA] brutal-shadow-bone'
      : 'border-[#E60023] brutal-shadow-red-lg';

  const bannerStyle = isCompromised
    ? 'hazard-stripes text-[#0A0A0A]'
    : isClassical
      ? 'bg-[#F4F1EA] text-[#0A0A0A]'
      : 'bg-[#E60023] text-[#F4F1EA]';

  const activeBlockColor = isCompromised
    ? 'bg-[#FACC15]'
    : isClassical
      ? 'bg-[#F4F1EA]'
      : 'bg-[#E60023]';

  const classicalDisplay = entropy.classicalBits.toFixed(1).replace(/\.0$/, '');
  const quantumDisplay = entropy.quantumBits.toFixed(1).replace(/\.0$/, '');

  const tierRows = [
    {
      id: 'COMPROMISED' as const,
      range: '<128b',
      pq: '<64b PQ',
      label: 'State-Readable',
      swatch: 'hazard-stripes',
    },
    {
      id: 'CLASSICAL' as const,
      range: '128–255b',
      pq: '64–127b PQ',
      label: 'Classical Safe',
      swatch: 'bg-[#F4F1EA]',
    },
    {
      id: 'POST_QUANTUM' as const,
      range: '≥256b',
      pq: '≥128b PQ',
      label: 'Post-Quantum Safe',
      swatch: 'bg-[#E60023]',
    },
  ];

  return (
    <aside
      aria-label="Entropy Manifesto strength dashboard"
      data-testid="entropy-manifesto"
      data-tier={entropy.tier}
      className={`bg-[#141414] border-4 ${containerStyle} flex flex-col h-full`}
    >
      {/* Section Heading Bar */}
      <div className="flex items-center justify-between gap-2 bg-[#0A0A0A] px-4 sm:px-5 py-3 border-b-3 border-[#2A2A2A]">
        <div className="flex items-center gap-2 min-w-0">
          <SignalTower className="w-5 h-5 text-[#E60023] shrink-0" />
          <h2 className="text-base sm:text-lg font-bold uppercase tracking-wider text-[#F4F1EA] whitespace-nowrap">
            Entropy Manifesto
          </h2>
        </div>
        <span className="secret-mono text-[10px] uppercase tracking-wider text-[#A8A49C] whitespace-nowrap shrink-0">
          Grover Bound
        </span>
      </div>

      {/* Dynamic Status Verdict Banner */}
      <div className={`px-4 py-3 border-b-3 border-[#0A0A0A] ${bannerStyle}`}>
        <div
          className={`flex items-center gap-2 font-bold uppercase tracking-wider text-sm sm:text-[15px] ${
            isCompromised ? 'bg-[#0A0A0A] text-[#FACC15] px-2.5 py-1 inline-flex' : ''
          }`}
        >
          {isCompromised && <HazardWarning className="w-4 h-4 shrink-0" />}
          {isClassical && <BrokenPadlock className="w-4 h-4 shrink-0" />}
          {isPQ && <FivePointStar className="w-4 h-4 shrink-0" />}
          <span className="leading-tight">{entropy.verdictLabel}</span>
        </div>
      </div>

      {/* Dual-Metric Big Numbers */}
      <div className="grid grid-cols-2 border-b-3 border-[#2A2A2A]">
        <div className="p-4 sm:p-5 border-r-2 border-[#2A2A2A]">
          <p className="text-[11px] secret-mono uppercase tracking-wider text-[#A8A49C] mb-1.5 whitespace-nowrap">
            Classical (H)
          </p>
          <p
            data-testid="classical-bits"
            className="secret-mono text-3xl sm:text-[38px] font-extrabold tabular-nums text-[#F4F1EA] leading-none"
          >
            {classicalDisplay}
            <span className="text-sm font-bold text-[#8E8A82] ml-1">b</span>
          </p>
        </div>
        <div className="p-4 sm:p-5 bg-[#0F0F0F]">
          <p className="text-[11px] secret-mono uppercase tracking-wider text-[#A8A49C] mb-1.5 whitespace-nowrap">
            Quantum (H/2)
          </p>
          <p
            data-testid="quantum-bits"
            className={`secret-mono text-3xl sm:text-[38px] font-extrabold tabular-nums leading-none ${
              isPQ ? 'text-[#E60023]' : isCompromised ? 'text-[#FACC15]' : 'text-[#F4F1EA]'
            }`}
          >
            {quantumDisplay}
            <span className="text-sm font-bold text-[#8E8A82] ml-1">b</span>
          </p>
        </div>
      </div>

      {/* Chunky Segmented Block Progress Bar */}
      <div className="p-4 sm:p-5 border-b-2 border-[#2A2A2A]">
        <div className="flex items-center justify-between gap-2 text-[11px] secret-mono uppercase tracking-wider text-[#A8A49C] mb-2">
          <span className="whitespace-nowrap">Scale (0–512b)</span>
          <span className="text-[#F4F1EA] tabular-nums whitespace-nowrap">
            {filledSegments}/{TOTAL_SEGMENTS} BLK
          </span>
        </div>

        <div className="relative">
          <div
            role="meter"
            aria-label="Classical entropy strength"
            aria-valuemin={0}
            aria-valuemax={512}
            aria-valuenow={Math.round(entropy.classicalBits)}
            className="grid grid-cols-16 sm:grid-cols-32 gap-[2px] bg-[#0A0A0A] border-2 border-[#F4F1EA] p-1"
          >
            {Array.from({ length: TOTAL_SEGMENTS }).map((_, i) => (
              <div
                key={i}
                className={`h-5 sm:h-6 ${
                  i < filledSegments ? activeBlockColor : 'bg-[#222222]'
                }`}
              />
            ))}
          </div>

          <div className="relative mt-2 h-4 secret-mono text-[10px] uppercase tracking-wider text-[#A8A49C]">
            <span className="absolute left-0">0</span>
            <span className="absolute left-1/4 -translate-x-1/2 text-[#F4F1EA]">128b</span>
            <span className="absolute left-1/2 -translate-x-1/2 text-[#E60023] font-bold">
              256b PQ
            </span>
            <span className="absolute right-0">512b</span>
          </div>
        </div>

        <p className="mt-4 secret-mono text-xs sm:text-[13px] leading-relaxed text-[#F4F1EA] bg-[#0A0A0A] border-2 border-[#333333] p-3">
          {entropy.verdictDetail}
        </p>
      </div>

      {/* Cryptographic Telemetry Math Breakdown */}
      <div className="p-4 sm:p-5 bg-[#0D0D0D] space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs secret-mono">
            <div className="border-2 border-[#2A2A2A] p-3 bg-[#141414]">
              <span className="block text-[10px] uppercase tracking-wider text-[#8E8A82] whitespace-nowrap">
                Classical Attack
              </span>
              <span className="mt-1 block font-bold text-[#F4F1EA] tabular-nums">
                {entropy.classicalCrackTime}
              </span>
            </div>
            <div className="border-2 border-[#2A2A2A] p-3 bg-[#141414]">
              <span className="block text-[10px] uppercase tracking-wider text-[#8E8A82] whitespace-nowrap">
                Grover Attack
              </span>
              <span
                className={`mt-1 block font-bold tabular-nums ${
                  isPQ ? 'text-[#E60023]' : isCompromised ? 'text-[#FACC15]' : 'text-[#F4F1EA]'
                }`}
              >
                {entropy.quantumCrackTime}
              </span>
            </div>
          </div>

          {/* Threshold Benchmark Matrix */}
          <div className="border-2 border-[#2A2A2A] bg-[#121212]">
            <div className="px-3 py-1.5 border-b-2 border-[#2A2A2A] text-[10px] secret-mono uppercase tracking-widest text-[#8E8A82]">
              Resistance Thresholds
            </div>
            <ul className="divide-y divide-[#222222] secret-mono text-[11px]">
              {tierRows.map((row) => {
                const isActive = entropy.tier === row.id;
                return (
                  <li
                    key={row.id}
                    className={`flex items-center justify-between gap-2 px-3 py-2 ${
                      isActive ? 'bg-[#1F1F1F] text-[#F4F1EA] font-bold' : 'text-[#8E8A82]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`inline-block w-2.5 h-2.5 shrink-0 border border-[#0A0A0A] ${row.swatch}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{row.label}</span>
                    </span>
                    <span className="tabular-nums whitespace-nowrap shrink-0">
                      {row.range} / {row.pq}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="border-t-2 border-[#222222] pt-3 space-y-1.5 secret-mono text-[11px] text-[#B8B4AC]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#8E8A82] uppercase shrink-0">Formula</span>
            <span className="text-[#F4F1EA] text-right tabular-nums truncate">
              {entropy.formulaText}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#8E8A82] uppercase shrink-0">Sampling</span>
            <span className="text-[#F4F1EA] whitespace-nowrap">
              CSPRNG · {entropy.rejectionCycles} Rejected
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#8E8A82] uppercase shrink-0">Adversary</span>
            <span className="text-[#F4F1EA] whitespace-nowrap">10¹² Ops/Sec Avg</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
