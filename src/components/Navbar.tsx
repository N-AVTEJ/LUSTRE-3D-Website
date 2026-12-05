import { SITE_CONFIG } from '../config/siteConfig';

interface NavbarProps {
  activeSectionIndex: number;
  onNavigate: (href: string) => void;
  onBookInspection: () => void;
}

export function Navbar({
  activeSectionIndex,
  onNavigate,
  onBookInspection,
}: NavbarProps) {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <header className="fixed top-4 left-0 right-0 z-[30] flex justify-center px-3 sm:px-6 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto flex items-center justify-between gap-2 sm:gap-7 rounded-full border border-white/12 bg-[#121316]/90 px-3.5 py-1.5 sm:px-5 sm:py-2 shadow-[0_12px_36px_rgba(0,0,0,0.45)] max-w-full"
      >
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, '#hero')}
          className="font-display text-[13px] sm:text-[15px] font-black tracking-[0.06em] text-[#f2eee6] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2eee6] rounded-full px-1"
        >
          {SITE_CONFIG.brand.name}
        </a>

        <div className="flex items-center gap-2.5 sm:gap-6">
          {SITE_CONFIG.navItems.map((item) => {
            const isActive =
              (item.id === 'services' &&
                activeSectionIndex >= 1 &&
                activeSectionIndex <= 3) ||
              (item.id === 'colour' && activeSectionIndex === 4) ||
              (item.id === 'pricing' && activeSectionIndex === 5);

            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                aria-current={isActive ? 'location' : undefined}
                className={`text-[11px] sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 px-1 py-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2eee6] ${
                  isActive
                    ? 'text-[#f2eee6]'
                    : 'text-[#a39f97] hover:text-[#f2eee6]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onBookInspection}
          className="rounded-full bg-[#f2eee6] px-3 py-1.5 sm:px-5 sm:py-2 text-[11px] sm:text-[13px] font-semibold text-[#0b0c0e] whitespace-nowrap shrink-0 transition-transform duration-200 hover:bg-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2eee6] cursor-pointer"
        >
          <span className="sm:hidden">Book</span>
          <span className="hidden sm:inline">{SITE_CONFIG.brand.primaryCta}</span>
        </button>
      </nav>
    </header>
  );
}
