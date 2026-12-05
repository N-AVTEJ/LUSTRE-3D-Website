import { ColourOption, SITE_CONFIG, ServiceSectionConfig } from '../config/siteConfig';

interface SectionOverlayProps {
  selectedColour: ColourOption;
  selectedPackageId: string;
  heroWordmarkOpacity: number;
  marqueeOffsetPct: number;
  reducedMotion: boolean;
  onSelectColour: (colour: ColourOption) => void;
  onBookInspection: (packageId?: string) => void;
  onJumpToInspection: () => void;
}

function ServiceChapter({ service }: { service: ServiceSectionConfig }) {
  const isRight = service.alignment === 'right';

  return (
    <section
      id={service.id}
      aria-labelledby={`${service.id}-heading`}
      className="relative min-h-[120vh] md:min-h-[155vh] w-full"
    >
      <div className="sticky top-0 z-[10] min-h-screen w-full flex flex-col justify-end md:justify-center px-5 sm:px-10 lg:px-16 pt-24 pb-10 md:py-24">
        {/* Mobile readability gradient behind lower-stacked text */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#090a0c] via-[#090a0c]/88 to-transparent md:hidden"
        />

        <div
          className={`relative z-[10] w-full max-w-[460px] ${
            isRight ? 'md:ml-auto' : 'md:mr-auto'
          }`}
        >
          <div className="flex items-center gap-4 mb-5">
            <span className="font-mono-tech text-[11px] tracking-[0.16em] uppercase text-[#a39f97] whitespace-nowrap">
              {service.eyebrow}
            </span>
            <span className="h-px flex-1 bg-white/15" aria-hidden="true" />
          </div>

          <h2
            id={`${service.id}-heading`}
            className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-black uppercase leading-[0.94] tracking-[-0.025em] text-[#f2eee6] mb-5"
          >
            {service.headlineLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>

          <p className="text-[14px] sm:text-[15px] leading-[1.6] text-[#c7c3ba] max-w-[42ch] mb-7">
            {service.description}
          </p>

          <div className="h-px w-full bg-white/12 mb-5" aria-hidden="true" />

          <div className="grid grid-cols-3 gap-4 sm:gap-6 mb-6">
            {service.metrics.map((m) => (
              <div key={m.label}>
                <div className="font-display text-lg sm:text-xl font-bold text-[#f2eee6] tabular-nums tracking-tight">
                  {m.value}
                </div>
                <div className="text-[11px] sm:text-xs text-[#8f8b83] mt-0.5 leading-snug">
                  {m.label}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-baseline gap-2.5">
            <span className="font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[#8f8b83]">
              {service.pricePrefix}
            </span>
            <span className="font-display text-2xl sm:text-[26px] font-bold text-[#f2eee6] tabular-nums">
              {service.price}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SectionOverlay({
  selectedColour,
  selectedPackageId,
  heroWordmarkOpacity,
  marqueeOffsetPct,
  reducedMotion,
  onSelectColour,
  onBookInspection,
  onJumpToInspection,
}: SectionOverlayProps) {
  const { brand, services, colourSection, colourOptions, marqueeItems, inspection, footer } =
    SITE_CONFIG;

  return (
    <main className="relative w-full">
      {/* 0. HERO SECTION */}
      <section
        id="hero"
        aria-label="LUSTRE Detailing Atelier"
        className="relative min-h-screen w-full flex flex-col justify-between px-5 sm:px-10 lg:px-14 pt-24 pb-8 sm:pb-10"
      >
        {/* Giant LUSTRE Wordmark sits at z-[1] behind the 3D car */}
        <div
          aria-hidden="true"
          style={{ opacity: heroWordmarkOpacity }}
          className="fixed inset-x-0 top-[28%] sm:top-[38%] -translate-y-1/2 z-[1] pointer-events-none flex justify-center overflow-hidden select-none transition-opacity duration-200"
        >
          <span className="font-display text-[21.5vw] sm:text-[20vw] font-black uppercase leading-[0.8] tracking-[-0.04em] text-[#f2eee6] whitespace-nowrap">
            {brand.name}
          </span>
        </div>

        {/* Left & Right Horizon Micro-Labels */}
        <div className="relative z-[10] flex-1 flex items-center justify-between pointer-events-none">
          <div className="hidden sm:block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#a9a59d] leading-relaxed">
            {brand.subtitleLeft.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>

          <div className="hidden sm:block text-right font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#a9a59d] leading-relaxed">
            <div className="ml-auto mb-3 h-px w-8 bg-white/30" aria-hidden="true" />
            {brand.subtitleRight.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        </div>

        {/* Hero Bottom Row */}
        <div className="relative z-[10] flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.05] tracking-[-0.025em] text-[#f2eee6]">
              {brand.heroTagline.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h1>
          </div>

          <div className="hidden md:flex flex-col items-center gap-2.5 self-end pb-1 pointer-events-none">
            <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#9d9990]">
              {brand.scrollHint}
            </span>
            <span className="block h-5 w-px bg-white/35" aria-hidden="true" />
          </div>

          <div className="self-start sm:self-end">
            <button
              type="button"
              onClick={onJumpToInspection}
              className="rounded-full bg-[#f2eee6] px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-semibold text-[#0b0c0e] whitespace-nowrap transition-transform duration-200 hover:bg-white active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2eee6]"
            >
              {brand.primaryCta} →
            </button>
          </div>
        </div>
      </section>

      {/* 1–3. SERVICE CHAPTERS (Paint Correction, Ceramic Coating, Protection Film) */}
      {services.map((service) => (
        <ServiceChapter key={service.id} service={service} />
      ))}

      {/* 4. COLOUR CHANGE CHAPTER */}
      <section
        id={colourSection.id}
        aria-labelledby="colour-change-heading"
        className="relative min-h-[125vh] md:min-h-[150vh] w-full"
      >
        <div className="sticky top-0 z-[10] min-h-screen w-full flex flex-col justify-end md:justify-center px-5 sm:px-10 lg:px-16 pt-24 pb-10 md:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[64%] bg-gradient-to-t from-[#090a0c] via-[#090a0c]/88 to-transparent md:hidden"
          />

          <div className="relative z-[10] w-full max-w-[470px] md:ml-auto">
            <div className="flex items-center gap-4 mb-3 md:mb-5">
              <span className="font-mono-tech text-[11px] tracking-[0.16em] uppercase text-[#a39f97] whitespace-nowrap">
                {colourSection.eyebrow}
              </span>
              <span className="h-px flex-1 bg-white/15" aria-hidden="true" />
            </div>

            <h2
              id="colour-change-heading"
              className="font-display text-[clamp(1.85rem,4.5vw,3.75rem)] font-black uppercase leading-[0.94] tracking-[-0.025em] text-[#f2eee6] mb-3 md:mb-5"
            >
              {colourSection.headlineLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>

            <p className="text-[14px] sm:text-[15px] leading-[1.6] text-[#c7c3ba] max-w-[42ch] mb-6">
              {colourSection.description}
            </p>

            {/* Accessible Colour Swatch Selector */}
            <div
              role="group"
              aria-label="Wrap finish colours"
              className="flex flex-wrap gap-2.5 mb-7"
            >
              {colourOptions.map((option) => {
                const isSelected = selectedColour.id === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectColour(option)}
                    className={`inline-flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-xs sm:text-[13px] font-medium whitespace-nowrap transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2eee6] ${
                      isSelected
                        ? 'border-[#f2eee6]/85 bg-white/14 text-[#f2eee6] shadow-[0_0_0_1px_rgba(242,238,230,0.3)]'
                        : 'border-white/14 bg-[#121316]/75 text-[#b8b4ac] hover:border-white/40 hover:text-[#f2eee6]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 rounded-full border border-white/25 shrink-0"
                      style={{
                        background: `radial-gradient(circle at 32% 30%, ${option.swatchHighlight}, ${option.swatchColor} 72%)`,
                      }}
                    />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[#8f8b83]">
                {colourSection.pricePrefix}
              </span>
              <span className="font-display text-2xl sm:text-[26px] font-bold text-[#f2eee6] tabular-nums">
                {colourSection.price}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* OUTLINED KINETIC MARQUEE DIVIDER (behind 3D car at z-[1]) */}
      <div
        aria-hidden="true"
        className="relative z-[1] w-full overflow-hidden py-10 sm:py-16 pointer-events-none select-none"
      >
        <div
          style={{
            transform: reducedMotion
              ? 'translate3d(-8%, 0, 0)'
              : `translate3d(${marqueeOffsetPct}%, 0, 0)`,
          }}
          className="flex items-center gap-8 sm:gap-12 whitespace-nowrap will-change-transform"
        >
          {[0, 1, 2].map((repeatIdx) => (
            <div key={repeatIdx} className="flex items-center gap-8 sm:gap-12 shrink-0">
              {marqueeItems.map((word) => (
                <div key={`${repeatIdx}-${word}`} className="flex items-center gap-8 sm:gap-12">
                  <span className="font-display text-[15vw] sm:text-[10.5vw] font-black uppercase leading-none tracking-[-0.03em] outlined-marquee-text">
                    {word}
                  </span>
                  <span className="block h-3.5 w-3.5 sm:h-5 sm:w-5 bg-[#f2eee6]" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 5. BOOK AN INSPECTION + PACKAGES + FOOTER */}
      <section
        id={inspection.id}
        aria-labelledby="inspection-heading"
        className="relative min-h-screen w-full flex flex-col justify-between px-5 sm:px-10 lg:px-14 pt-24 sm:pt-28 pb-6 sm:pb-7"
      >
        {/* Top Headline & Request Slot CTA */}
        <div className="relative z-[10]">
          <h2
            id="inspection-heading"
            className="font-display text-[clamp(2.5rem,7.2vw,6.4rem)] font-black uppercase leading-[0.88] tracking-[-0.03em] text-[#f2eee6] max-w-4xl"
          >
            {inspection.headlineLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>

          <div className="relative z-[10] mt-6 sm:mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <p className="text-[14px] sm:text-[15px] leading-[1.6] text-[#c7c3ba] max-w-[44ch]">
              {inspection.description}
            </p>

            <button
              type="button"
              onClick={() => onBookInspection(selectedPackageId)}
              className="self-start sm:self-auto rounded-full bg-[#f2eee6] px-6 py-3 text-xs sm:text-sm font-semibold text-[#0b0c0e] whitespace-nowrap shrink-0 transition-transform duration-200 hover:bg-white active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2eee6]"
            >
              {brand.slotCta} →
            </button>
          </div>
        </div>

        {/* Service Packages Row + Actual Page Footer */}
        <div className="relative z-[10] mt-14 sm:mt-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {inspection.packages.map((pkg) => {
              const isSelected = selectedPackageId === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => onBookInspection(pkg.id)}
                  className={`group text-left rounded-2xl border p-6 sm:p-7 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2eee6] ${
                    isSelected
                      ? 'border-white/35 bg-[#121317]/90'
                      : 'border-white/12 bg-[#0e0f13]/82 hover:border-white/30 hover:bg-[#131419]/88'
                  }`}
                >
                  <div className="font-display text-lg sm:text-xl font-black uppercase tracking-tight text-[#f2eee6]">
                    {pkg.name}
                  </div>
                  <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#a8a49c] min-h-[2.5rem]">
                    {pkg.description}
                  </p>
                  <div className="mt-8 flex items-baseline gap-2.5">
                    <span className="font-display text-2xl sm:text-[28px] font-bold text-[#f2eee6] tabular-nums">
                      {pkg.price}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#848078]">
                      {pkg.duration}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <footer className="mt-16 sm:mt-20 pt-4 border-t border-white/8 flex flex-col md:flex-row md:items-center justify-between gap-2 font-mono-tech text-[10px] sm:text-[11px] text-[#837f77] tracking-[0.04em]">
            <p>{footer.atelierLine}</p>
            <p className="md:text-right">
              {footer.attributionPrefix}{' '}
              <a
                href={footer.attributionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-white/30 hover:text-[#f2eee6] transition-colors"
              >
                {footer.attributionModel}
              </a>{' '}
              {footer.attributionAuthor}{' '}
              <a
                href={footer.attributionLicenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-white/30 hover:text-[#f2eee6] transition-colors"
              >
                {footer.attributionLicense}
              </a>
              {footer.attributionSuffix}
            </p>
          </footer>
        </div>
      </section>
    </main>
  );
}
