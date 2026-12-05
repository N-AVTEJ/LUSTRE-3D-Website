interface StudioHudProps {
  activeSectionIndex: number;
  paintLabel: string;
  cameraLabel: string;
  onJumpToSection: (index: number) => void;
}

const SECTION_LABELS = [
  'Hero overview',
  '01 Paint correction',
  '02 Ceramic coating',
  '03 Protection film',
  '04 Colour change',
  '05 Book an inspection',
];

export function StudioHud({
  activeSectionIndex,
  paintLabel,
  cameraLabel,
  onJumpToSection,
}: StudioHudProps) {
  const showTelemetry = activeSectionIndex > 0;
  const bottomPos = activeSectionIndex === 5 ? 'bottom-16' : 'bottom-6';

  return (
    <>
      {/* Bottom-left live paint & camera telemetry */}
      <div
        aria-live="polite"
        data-testid="studio-telemetry"
        data-section={activeSectionIndex}
        className={`fixed left-7 z-[20] hidden md:block pointer-events-none transition-all duration-300 ${bottomPos} ${
          showTelemetry ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.14em] uppercase leading-relaxed">
          <div className="flex items-center gap-2.5">
            <span className="text-[#78746d]">PAINT</span>
            <span className="text-[#e7e3da] font-medium" data-testid="telemetry-paint">
              {paintLabel}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#78746d]">CAMERA</span>
            <span className="text-[#d6d2c9]" data-testid="telemetry-camera">
              {cameraLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Right-edge subtle section tick navigation */}
      <nav
        aria-label="Section progress"
        className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-[20] hidden sm:flex flex-col items-end gap-2.5"
      >
        {SECTION_LABELS.map((label, idx) => {
          const isCurrent = idx === activeSectionIndex;
          return (
            <button
              key={label}
              type="button"
              onClick={() => onJumpToSection(idx)}
              aria-label={`Jump to ${label}`}
              aria-current={isCurrent ? 'step' : undefined}
              className="group flex items-center justify-end py-1 pl-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2eee6] rounded"
            >
              <span
                className={`block h-[1.5px] transition-all duration-300 ${
                  isCurrent
                    ? 'w-7 bg-[#f2eee6]'
                    : 'w-3.5 bg-white/25 group-hover:w-5 group-hover:bg-white/60'
                }`}
              />
            </button>
          );
        })}
      </nav>
    </>
  );
}
