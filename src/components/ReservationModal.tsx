import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Minus, Plus, X } from 'lucide-react';
import {
  calculateReservationTotal,
  ConfirmedReservation,
  generateReservationCode,
  HARDWARE_FINISH_LIST,
  HARDWARE_FINISHES,
  HardwareFinishId,
  UNIT_PRICE_USD,
  validateReservationForm,
} from '../utils/reservation';

interface ReservationModalProps {
  isOpen: boolean;
  initialFinish: HardwareFinishId;
  existingReservation: ConfirmedReservation | null;
  onClose: () => void;
  onCompleteReservation: (reservation: ConfirmedReservation) => void;
  onSelectFinish: (finishId: HardwareFinishId) => void;
}

export const ReservationModal: React.FC<ReservationModalProps> = ({
  isOpen,
  initialFinish,
  existingReservation,
  onClose,
  onCompleteReservation,
  onSelectFinish,
}) => {
  const [finishId, setFinishId] = useState<HardwareFinishId>(initialFinish);
  const [quantity, setQuantity] = useState(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; quantity?: string }>({});
  const [showNewForm, setShowNewForm] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setFinishId(initialFinish);
  }, [initialFinish]);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setShowNewForm(!existingReservation);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Focus first input smoothly if showing form
    const timer = window.setTimeout(() => {
      if (!existingReservation) {
        nameInputRef.current?.focus();
      }
    }, 60);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(timer);
    };
  }, [isOpen, existingReservation, onClose]);

  if (!isOpen) return null;

  const activeFinish = HARDWARE_FINISHES[finishId];
  const totalUsd = calculateReservationTotal(quantity, UNIT_PRICE_USD);

  const handleFinishPick = (id: HardwareFinishId) => {
    setFinishId(id);
    onSelectFinish(id);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateReservationForm({
      fullName,
      email,
      finishId,
      quantity,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const code = generateReservationCode(email, finishId);
    const confirmed: ConfirmedReservation = {
      code,
      fullName: fullName.trim(),
      email: email.trim(),
      finishId,
      finishName: activeFinish.name,
      quantity,
      totalUsd,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    onCompleteReservation(confirmed);
    setShowNewForm(false);
    setErrors({});
  };

  const showingConfirmation = Boolean(existingReservation) && !showNewForm;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reservation-modal-title"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="titanium-glass relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6 sm:p-8 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div>
            <p className="font-mono text-xs text-amber-400">
              {showingConfirmation ? 'Allocation Confirmed' : 'Batch 01 Pre-Order'}
            </p>
            <h2
              id="reservation-modal-title"
              className="mt-1 font-display text-2xl font-bold text-white"
            >
              {showingConfirmation ? 'Your Aether Spatial is reserved' : 'Reserve Aether Spatial'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close reservation dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {showingConfirmation && existingReservation ? (
          <div className="mt-6 space-y-6" data-testid="reservation-confirmation">
            <div className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
              <div className="text-sm text-zinc-200">
                <p className="font-semibold text-white">
                  Reservation {existingReservation.code} confirmed
                </p>
                <p className="mt-1 text-xs text-zinc-300">
                  Confirmation receipt queued for {existingReservation.email}. You will be notified
                  prior to Batch 01 dispatch.
                </p>
              </div>
            </div>

            <dl className="divide-y divide-white/[0.08] text-sm">
              <div className="flex items-center justify-between py-3">
                <dt className="text-zinc-400">Confirmation Code</dt>
                <dd className="font-mono font-semibold text-amber-400">
                  {existingReservation.code}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-zinc-400">Reserved By</dt>
                <dd className="text-white">{existingReservation.fullName}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-zinc-400">Hardware Finish</dt>
                <dd className="text-white">{existingReservation.finishName}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-zinc-400">Quantity</dt>
                <dd className="font-mono text-white tabular-nums">
                  {existingReservation.quantity} unit{existingReservation.quantity > 1 ? 's' : ''}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-zinc-400">Allocation Total</dt>
                <dd className="font-mono text-base font-semibold text-white tabular-nums">
                  ${existingReservation.totalUsd.toLocaleString()} USD
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowNewForm(true)}
                className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
              >
                Modify Reservation
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center rounded-full bg-amber-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-400 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            {/* Finish Selection */}
            <fieldset>
              <legend className="text-xs font-medium text-zinc-300">Hardware Finish</legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {HARDWARE_FINISH_LIST.map((item) => {
                  const selected = item.id === finishId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleFinishPick(item.id)}
                      aria-pressed={selected}
                      className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-amber-500/70 bg-amber-500/12 text-white'
                          : 'border-white/10 bg-white/[0.02] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-3.5 rounded-full border border-white/25 shrink-0"
                        style={{ background: item.swatchGradient }}
                      />
                      <span className="truncate">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Full Name */}
            <div>
              <label htmlFor="reserve-full-name" className="block text-xs font-medium text-zinc-300">
                Full Name
              </label>
              <input
                ref={nameInputRef}
                id="reserve-full-name"
                name="fullName"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                }}
                placeholder="Alex Rivera"
                aria-invalid={Boolean(errors.fullName)}
                className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
              {errors.fullName && (
                <p role="alert" className="mt-1.5 text-xs text-amber-400">
                  {errors.fullName}
                </p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label htmlFor="reserve-email" className="block text-xs font-medium text-zinc-300">
                Email Address
              </label>
              <input
                id="reserve-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="alex@studio.com"
                aria-invalid={Boolean(errors.email)}
                className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
              {errors.email && (
                <p role="alert" className="mt-1.5 text-xs text-amber-400">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Quantity & Live Summary */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
              <div>
                <p className="text-xs font-medium text-zinc-300">Quantity</p>
                <div className="mt-1.5 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#0b0b0e] p-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span
                    data-testid="modal-quantity"
                    className="w-7 text-center font-mono text-sm font-semibold text-white tabular-nums"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= 3}
                    onClick={() => setQuantity((q) => Math.min(3, q + 1))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs text-zinc-400">
                  {activeFinish.name} · ${UNIT_PRICE_USD} × {quantity}
                </p>
                <p
                  data-testid="modal-total"
                  className="mt-1 font-mono text-xl font-semibold text-amber-400 tabular-nums"
                >
                  ${totalUsd.toLocaleString()} USD
                </p>
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition-all duration-150 hover:bg-amber-400 hover:shadow-[0_0_24px_rgba(245,158,11,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b] cursor-pointer"
              >
                Confirm Reservation — ${totalUsd.toLocaleString()}
              </button>
              <p className="mt-2.5 text-center text-[11px] text-zinc-500">
                No payment is charged today. Allocation locks Batch 01 pricing and priority delivery.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
