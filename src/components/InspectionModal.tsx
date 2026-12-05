import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { ColourOption, SITE_CONFIG } from '../config/siteConfig';

interface InspectionModalProps {
  isOpen: boolean;
  initialPackageId: string;
  selectedColour: ColourOption;
  onClose: () => void;
}

interface BookingErrors {
  fullName?: string;
  email?: string;
  vehicle?: string;
  preferredDate?: string;
}

interface SubmittedRequest {
  referenceId: string;
  packageName: string;
  packagePrice: string;
  colourLabel: string;
  fullName: string;
  email: string;
  vehicle: string;
  preferredDate: string;
  timeSlot: string;
  notes: string;
}

const DEFAULT_DATE = '2026-12-12';

export function InspectionModal({
  isOpen,
  initialPackageId,
  selectedColour,
  onClose,
}: InspectionModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const [packageId, setPackageId] = useState(initialPackageId || 'shield');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [preferredDate, setPreferredDate] = useState(DEFAULT_DATE);
  const [timeSlot, setTimeSlot] = useState<string>(SITE_CONFIG.inspection.timeSlots[0]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<BookingErrors>({});
  const [submitted, setSubmitted] = useState<SubmittedRequest | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPackageId(initialPackageId || 'shield');
      setErrors({});
      setSubmitted(null);
      window.setTimeout(() => closeBtnRef.current?.focus(), 40);
    }
  }, [isOpen, initialPackageId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const packageOptions = [
    ...SITE_CONFIG.inspection.packages.map((p) => ({
      id: p.id,
      label: `${p.name} · ${p.price} (${p.duration})`,
      name: p.name,
      price: p.price,
    })),
    {
      id: 'colour-wrap',
      label: `COLOUR WRAP (${selectedColour.label}) · from ${SITE_CONFIG.colourSection.price}`,
      name: `COLOUR WRAP (${selectedColour.label})`,
      price: `from ${SITE_CONFIG.colourSection.price}`,
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: BookingErrors = {};
    if (!fullName.trim()) nextErrors.fullName = 'Please enter your full name.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!vehicle.trim()) nextErrors.vehicle = 'Please enter your vehicle make and model.';
    if (!preferredDate.trim()) nextErrors.preferredDate = 'Please select a preferred date.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const chosen =
      packageOptions.find((opt) => opt.id === packageId) ?? packageOptions[1];

    setErrors({});
    setSubmitted({
      referenceId: `LST-${Math.floor(1000 + Math.random() * 9000)}`,
      packageName: chosen.name,
      packagePrice: chosen.price,
      colourLabel: selectedColour.label,
      fullName: fullName.trim(),
      email: email.trim(),
      vehicle: vehicle.trim(),
      preferredDate,
      timeSlot,
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-[50] flex items-center justify-center bg-black/80 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspection-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg rounded-2xl border border-white/15 bg-[#121316] p-6 sm:p-8 text-[#f2eee6] shadow-[0_24px_80px_rgba(0,0,0,0.8)] my-auto">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.16em] uppercase text-[#8e8a82] mb-1.5">
              30-MINUTE STUDIO ASSESSMENT
            </p>
            <h2
              id="inspection-dialog-title"
              className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight"
            >
              Request an inspection
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close inspection request dialog"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-[#c8c4bc] hover:border-white/40 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2eee6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="space-y-5" data-testid="inspection-confirmation">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-400/25 bg-emerald-950/25 p-4">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f2eee6] text-[#090a0c]">
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
              <div className="text-sm leading-relaxed">
                <p className="font-semibold text-[#f2eee6]">
                  Inspection request recorded ({submitted.referenceId})
                </p>
                <p className="text-[#a5a199] mt-1">
                  Concept preview only: no live studio booking API is connected. Your
                  selected specification is summarized below.
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#0c0d10] p-4 text-xs">
              <div>
                <dt className="font-mono-tech uppercase tracking-wider text-[#7d7972]">
                  Package
                </dt>
                <dd className="mt-1 font-medium text-[#f2eee6]">
                  {submitted.packageName} ({submitted.packagePrice})
                </dd>
              </div>
              <div>
                <dt className="font-mono-tech uppercase tracking-wider text-[#7d7972]">
                  Vehicle
                </dt>
                <dd className="mt-1 font-medium text-[#f2eee6]">{submitted.vehicle}</dd>
              </div>
              <div>
                <dt className="font-mono-tech uppercase tracking-wider text-[#7d7972]">
                  Preferred slot
                </dt>
                <dd className="mt-1 font-medium text-[#f2eee6]">
                  {submitted.preferredDate} · {submitted.timeSlot}
                </dd>
              </div>
              <div>
                <dt className="font-mono-tech uppercase tracking-wider text-[#7d7972]">
                  Client
                </dt>
                <dd className="mt-1 font-medium text-[#f2eee6]">
                  {submitted.fullName} ({submitted.email})
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSubmitted(null)}
                className="rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-[#f2eee6] hover:border-white/45 transition-colors cursor-pointer"
              >
                Edit details
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[#f2eee6] px-5 py-2 text-xs font-semibold text-[#090a0c] hover:bg-white transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="inspection-package"
                className="block font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#a6a29a] mb-1.5"
              >
                Service package
              </label>
              <select
                id="inspection-package"
                value={packageId}
                onChange={(e) => setPackageId(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#0b0c0e] px-3.5 py-2.5 text-sm text-[#f2eee6] focus:border-[#f2eee6] focus:outline-none"
              >
                {packageOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="inspection-name"
                  className="block font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#a6a29a] mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="inspection-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Mercer"
                  aria-invalid={Boolean(errors.fullName)}
                  className="w-full rounded-xl border border-white/15 bg-[#0b0c0e] px-3.5 py-2.5 text-sm text-[#f2eee6] placeholder:text-[#5c5953] focus:border-[#f2eee6] focus:outline-none"
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1 text-xs text-rose-400">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inspection-email"
                  className="block font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#a6a29a] mb-1.5"
                >
                  Email
                </label>
                <input
                  id="inspection-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className="w-full rounded-xl border border-white/15 bg-[#0b0c0e] px-3.5 py-2.5 text-sm text-[#f2eee6] placeholder:text-[#5c5953] focus:border-[#f2eee6] focus:outline-none"
                />
                {errors.email && (
                  <p role="alert" className="mt-1 text-xs text-rose-400">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="inspection-vehicle"
                className="block font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#a6a29a] mb-1.5"
              >
                Vehicle make &amp; model
              </label>
              <input
                id="inspection-vehicle"
                type="text"
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
                placeholder="2023 Ferrari 458 Spider"
                aria-invalid={Boolean(errors.vehicle)}
                className="w-full rounded-xl border border-white/15 bg-[#0b0c0e] px-3.5 py-2.5 text-sm text-[#f2eee6] placeholder:text-[#5c5953] focus:border-[#f2eee6] focus:outline-none"
              />
              {errors.vehicle && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.vehicle}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="inspection-date"
                  className="block font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#a6a29a] mb-1.5"
                >
                  Preferred date
                </label>
                <input
                  id="inspection-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  aria-invalid={Boolean(errors.preferredDate)}
                  className="w-full rounded-xl border border-white/15 bg-[#0b0c0e] px-3.5 py-2.5 text-sm text-[#f2eee6] focus:border-[#f2eee6] focus:outline-none"
                />
                {errors.preferredDate && (
                  <p role="alert" className="mt-1 text-xs text-rose-400">
                    {errors.preferredDate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inspection-slot"
                  className="block font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#a6a29a] mb-1.5"
                >
                  Time window
                </label>
                <select
                  id="inspection-slot"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0b0c0e] px-3.5 py-2.5 text-sm text-[#f2eee6] focus:border-[#f2eee6] focus:outline-none"
                >
                  {SITE_CONFIG.inspection.timeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="inspection-notes"
                className="block font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#a6a29a] mb-1.5"
              >
                Paint notes (optional)
              </label>
              <textarea
                id="inspection-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Swirls on hood, stone chips on front bumper, interested in stealth film..."
                className="w-full rounded-xl border border-white/15 bg-[#0b0c0e] px-3.5 py-2 text-sm text-[#f2eee6] placeholder:text-[#5c5953] focus:border-[#f2eee6] focus:outline-none resize-none"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <span className="text-[11px] text-[#7f7b73]">
                Fixed pricing confirmed after 30-min paint measurement.
              </span>
              <button
                type="submit"
                className="rounded-full bg-[#f2eee6] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#090a0c] hover:bg-white transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2eee6]"
              >
                Submit request →
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
