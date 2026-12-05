import { useCallback, useEffect, useRef, useState } from 'react';
import { InspectionModal } from './components/InspectionModal';
import { Navbar } from './components/Navbar';
import { SectionOverlay } from './components/SectionOverlay';
import { StudioCanvas } from './components/StudioCanvas';
import { StudioHud } from './components/StudioHud';
import { ColourOption, SITE_CONFIG } from './config/siteConfig';
import { computeChoreographyState } from './scene/scrollChoreography';

const SECTION_IDS = [
  'hero',
  'paint-correction',
  'ceramic-coating',
  'protection-film',
  'colour-change',
  'inspection',
];

function computeNormalizedScrollProgress(): number {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (maxScroll <= 0) return 0;
  return Math.max(0, Math.min(1, window.scrollY / maxScroll));
}

export default function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [selectedColour, setSelectedColour] = useState<ColourOption>(
    SITE_CONFIG.colourOptions[0],
  );
  const [selectedPackageId, setSelectedPackageId] = useState<string>('shield');
  const [modalOpen, setModalOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [heroWordmarkOpacity, setHeroWordmarkOpacity] = useState(1);
  const [telemetry, setTelemetry] = useState({
    paintLabel: 'OBSIDIAN · GLOSS',
    cameraLabel: '218° / 08°',
  });

  const scrollRafRef = useRef<number>(0);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Track normalized scroll progress cleanly
  useEffect(() => {
    const handleScroll = () => {
      if (scrollRafRef.current) return;
      scrollRafRef.current = requestAnimationFrame(() => {
        scrollRafRef.current = 0;
        setScrollProgress(computeNormalizedScrollProgress());
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      cancelAnimationFrame(scrollRafRef.current);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const scrollToElementId = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (!target) return;
      target.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [reducedMotion],
  );

  const handleNavigate = useCallback(
    (href: string) => {
      const id = href.replace(/^#/, '');
      scrollToElementId(id);
    },
    [scrollToElementId],
  );

  const handleJumpToSection = useCallback(
    (index: number) => {
      const id = SECTION_IDS[index];
      if (id) scrollToElementId(id);
    },
    [scrollToElementId],
  );

  const handleOpenInspection = useCallback((pkgId?: string) => {
    if (pkgId) setSelectedPackageId(pkgId);
    setModalOpen(true);
  }, []);

  const handleJumpToInspection = useCallback(() => {
    scrollToElementId('inspection');
  }, [scrollToElementId]);

  const choreographyPreview = computeChoreographyState(
    scrollProgress,
    selectedColour,
    false,
  );

  return (
    <div
      className="relative min-h-screen w-full text-[#f2eee6]"
      data-section-index={activeSectionIndex}
    >
      {/* Fixed Charcoal Photographic Studio Horizon Backdrop (z-0) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 studio-horizon-backdrop pointer-events-none"
      />

      {/* Real-time 3D Studio Canvas + Fallback Image (z-2) */}
      <StudioCanvas
        targetProgress={scrollProgress}
        selectedColour={selectedColour}
        reducedMotion={reducedMotion}
        onTelemetryChange={setTelemetry}
        onSectionChange={setActiveSectionIndex}
        onHeroOpacityChange={setHeroWordmarkOpacity}
      />

      {/* Floating Rounded Top Navigation (z-30) */}
      <Navbar
        activeSectionIndex={activeSectionIndex}
        onNavigate={handleNavigate}
        onBookInspection={handleJumpToInspection}
      />

      {/* Persistent Studio Telemetry & Right-Edge Section Ticks (z-20) */}
      <StudioHud
        activeSectionIndex={activeSectionIndex}
        paintLabel={telemetry.paintLabel}
        cameraLabel={telemetry.cameraLabel}
        onJumpToSection={handleJumpToSection}
      />

      {/* Full Scroll-Choreographed Page Content */}
      <SectionOverlay
        selectedColour={selectedColour}
        selectedPackageId={selectedPackageId}
        heroWordmarkOpacity={heroWordmarkOpacity}
        marqueeOffsetPct={choreographyPreview.marqueeOffsetPct}
        reducedMotion={reducedMotion}
        onSelectColour={setSelectedColour}
        onBookInspection={handleOpenInspection}
        onJumpToInspection={handleJumpToInspection}
      />

      {/* Accessible Inspection Request Modal (z-50) */}
      <InspectionModal
        isOpen={modalOpen}
        initialPackageId={selectedPackageId}
        selectedColour={selectedColour}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
