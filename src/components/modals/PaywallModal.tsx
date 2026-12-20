import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { SubscriptionTier } from '../../types/wellness';

interface PaywallModalProps {
  open: boolean;
  onClose: () => void;
  subscriptionTier: SubscriptionTier;
  trialCustomLessonsUsed: number;
  weeklyCustomLessonsUsed: number;
  nextResetLabel: string;
  onUpgradeToPaid: () => void;
  onSwitchToTrial: () => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
}

type PlanId = 'monthly' | 'annual';

const PLUS_BENEFITS = [
  '5 custom AI lessons/week',
  'Unlimited AI journal reflections',
  'Weekly mood insights',
  'Private on-device storage',
];

export function PaywallModal({
  open,
  onClose,
  subscriptionTier,
  trialCustomLessonsUsed,
  weeklyCustomLessonsUsed,
  nextResetLabel,
  onUpgradeToPaid,
  onSwitchToTrial,
  onOpenTerms,
  onOpenPrivacy,
}: PaywallModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('annual');
  const [restoreMessage, setRestoreMessage] = useState<string | null>(null);

  if (!open) return null;

  const isPaid = subscriptionTier === 'paid';

  const handleClose = () => {
    setRestoreMessage(null);
    onClose();
  };

  /**
   * Ready to wire to RevenueCat (`Purchases.restorePurchases()`).
   */
  const handleRestorePurchases = () => {
    if (isPaid) {
      setRestoreMessage('Your Serenik Plus access is already active on this device.');
    } else {
      setRestoreMessage('No prior subscription found in preview mode.');
    }
    window.setTimeout(() => setRestoreMessage(null), 4000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-modal-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-3xl bg-[#F7F8FA] dark:bg-[#0F1417] border-t border-[#E5E8EC] dark:border-[#263138] animate-sheet-up pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#F7F8FA]/95 dark:bg-[#0F1417]/95 backdrop-blur-md px-5 pt-3 pb-3 border-b border-[#E5E8EC] dark:border-[#263138]">
          <div className="w-10 h-1 bg-[#D2D8DE] dark:bg-[#36434C] rounded-full mx-auto mb-3" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#2F6F6D] dark:text-[#7EC1BE]">
                {isPaid ? 'Active subscription' : 'Serenik Plus · 3-day free trial'}
              </p>
              <h2
                id="paywall-modal-title"
                className="font-display text-[22px] leading-tight font-medium text-[#172026] dark:text-[#ECF1F3] mt-0.5"
              >
                {isPaid ? 'You have Serenik Plus' : 'Try Serenik Plus free for 3 days'}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close subscription sheet"
              className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-full text-[#52606B] dark:text-[#A3B1BA] hover:bg-[#ECEFF2] dark:hover:bg-[#1E272D] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Active paid status summary */}
          {isPaid && (
            <div className="rounded-2xl border border-[#2F6F6D]/40 dark:border-[#5AA6A3]/40 bg-[#E7F1F0]/70 dark:bg-[#1B3130]/70 p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3] tabular-nums">
                  {Math.max(0, 5 - weeklyCustomLessonsUsed)} of 5 custom lessons left
                </p>
                <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] mt-0.5 tabular-nums">
                  Resets {nextResetLabel}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#235452] dark:text-[#96D0CD] shrink-0">
                Active
              </span>
            </div>
          )}

          {/* Value bullets */}
          <div className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-4 space-y-3">
            <p className="text-xs font-semibold text-[#687782] dark:text-[#85949F]">
              Included with your 3-day free trial
            </p>
            <ul className="space-y-2.5">
              {PLUS_BENEFITS.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-center gap-3 text-sm text-[#172026] dark:text-[#ECF1F3]"
                >
                  <span className="w-5 h-5 rounded-full bg-[#E7F1F0] dark:bg-[#1B3130] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 text-[#2F6F6D] dark:text-[#7EC1BE]" />
                  </span>
                  <span className="leading-snug">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          {!isPaid ? (
            <>
              {/* Monthly & Annual Plan Toggle Cards */}
              <div className="space-y-2.5" role="radiogroup" aria-label="Choose a subscription plan">
                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedPlan === 'annual'}
                  onClick={() => setSelectedPlan('annual')}
                  className={`w-full min-h-[72px] p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    selectedPlan === 'annual'
                      ? 'border-[#2F6F6D] dark:border-[#5AA6A3] bg-[#E7F1F0]/80 dark:bg-[#1B3130]'
                      : 'border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3]">
                        Annual
                      </span>
                      <span className="text-xs font-medium text-[#2F6F6D] dark:text-[#7EC1BE]">
                        Save 50%
                      </span>
                    </div>
                    <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] mt-0.5 tabular-nums">
                      $29.99/yr — Save 50% ($2.50/mo)
                    </p>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      selectedPlan === 'annual'
                        ? 'border-[#2F6F6D] dark:border-[#5AA6A3]'
                        : 'border-[#C7D0D6] dark:border-[#3D4B54]'
                    }`}
                  >
                    {selectedPlan === 'annual' && (
                      <span className="w-2.5 h-2.5 rounded-full bg-[#2F6F6D] dark:bg-[#5AA6A3]" />
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedPlan === 'monthly'}
                  onClick={() => setSelectedPlan('monthly')}
                  className={`w-full min-h-[72px] p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    selectedPlan === 'monthly'
                      ? 'border-[#2F6F6D] dark:border-[#5AA6A3] bg-[#E7F1F0]/80 dark:bg-[#1B3130]'
                      : 'border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24]'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3]">
                      Monthly
                    </span>
                    <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] mt-0.5 tabular-nums">
                      $4.99/mo billed monthly
                    </p>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      selectedPlan === 'monthly'
                        ? 'border-[#2F6F6D] dark:border-[#5AA6A3]'
                        : 'border-[#C7D0D6] dark:border-[#3D4B54]'
                    }`}
                  >
                    {selectedPlan === 'monthly' && (
                      <span className="w-2.5 h-2.5 rounded-full bg-[#2F6F6D] dark:bg-[#5AA6A3]" />
                    )}
                  </span>
                </button>
              </div>

              {/* CTA & required trial disclosure */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onUpgradeToPaid();
                    handleClose();
                  }}
                  className="w-full min-h-[52px] rounded-2xl bg-[#2F6F6D] hover:bg-[#255A58] text-white text-[15px] font-semibold transition-colors cursor-pointer"
                >
                  Start 3-Day Free Trial
                </button>

                <p className="text-[11px] text-center text-[#52606B] dark:text-[#A3B1BA] leading-relaxed px-1">
                  3 days free, then billed automatically unless canceled at least 24 hours before the trial ends.
                </p>

                <p className="text-[11px] text-center text-[#687782] dark:text-[#85949F] tabular-nums">
                  Current trial usage: {trialCustomLessonsUsed} of 1 custom lesson used
                </p>
              </div>
            </>
          ) : (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleClose}
                className="w-full min-h-[50px] rounded-2xl bg-[#2F6F6D] hover:bg-[#255A58] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Done
              </button>
              <button
                type="button"
                onClick={() => {
                  onSwitchToTrial();
                  handleClose();
                }}
                className="w-full min-h-[44px] rounded-xl text-xs font-medium text-[#687782] dark:text-[#85949F] hover:text-[#172026] dark:hover:text-[#ECF1F3] transition-colors cursor-pointer"
              >
                Switch back to Free Trial (preview)
              </button>
            </div>
          )}

          {restoreMessage && (
            <p className="text-xs text-center font-medium text-[#2F6F6D] dark:text-[#7EC1BE]">
              {restoreMessage}
            </p>
          )}

          {/* App Store required footer links */}
          <footer className="pt-2 border-t border-[#E5E8EC] dark:border-[#263138] flex items-center justify-center flex-wrap gap-x-4 gap-y-1">
            <button
              type="button"
              onClick={handleRestorePurchases}
              className="min-h-[44px] px-1 text-xs font-medium text-[#52606B] dark:text-[#A3B1BA] hover:text-[#172026] dark:hover:text-[#ECF1F3] transition-colors cursor-pointer whitespace-nowrap"
            >
              Restore Purchases
            </button>
            <span aria-hidden="true" className="text-xs text-[#C7D0D6] dark:text-[#3D4B54]">·</span>
            <a
           href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"
           target="_blank"
           rel="noopener noreferrer"
           className="inline-flex items-center min-h-[44px] px-1 text-xs font-medium text-[#52606B] dark:text-[#A3B1BA] hover:text-[#172026] dark:hover:text-[#ECF1F3] transition-colors cursor-pointer whitespace-nowrap"
         >
           Terms of Use
         </a>
            <span aria-hidden="true" className="text-xs text-[#C7D0D6] dark:text-[#3D4B54]">·</span>
            <a
              href="https://piyush4111.github.io/serenik-privacy/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] px-1 text-xs font-medium text-[#52606B] dark:text-[#A3B1BA] hover:text-[#172026] dark:hover:text-[#ECF1F3] transition-colors cursor-pointer whitespace-nowrap"
            >
              Privacy Policy
            </a>
          </footer>
        </div>
      </div>
    </div>
  );
}
