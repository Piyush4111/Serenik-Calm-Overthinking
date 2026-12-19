import { FileText, X } from 'lucide-react';

interface TermsModalProps {
  open: boolean;
  onClose: () => void;
}

export function TermsModal({ open, onClose }: TermsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-[#FFFFFF] dark:bg-[#171F24] border-t border-[#E5E8EC] dark:border-[#263138] animate-sheet-up pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-3 pb-3 border-b border-[#E5E8EC] dark:border-[#263138]">
          <div className="w-10 h-1 bg-[#D2D8DE] dark:bg-[#36434C] rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between">
            <h2 id="terms-modal-title" className="font-display text-xl font-medium text-[#172026] dark:text-[#ECF1F3]">
              Terms of Use
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close terms of use"
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#52606B] dark:text-[#A3B1BA] hover:bg-[#F1F3F5] dark:hover:bg-[#222C33] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4 text-sm text-[#52606B] dark:text-[#A3B1BA] leading-relaxed">
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#11171B] border border-[#E5E8EC] dark:border-[#263138] p-4 flex gap-3">
            <FileText className="w-5 h-5 text-[#2F6F6D] dark:text-[#5AA6A3] shrink-0 mt-0.5" />
            <p className="text-[#172026] dark:text-[#ECF1F3]">
              Serenik is an educational self-reflection and wellness tool—not a medical device, diagnostic service, or substitute for licensed clinical therapy.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3]">Subscriptions &amp; free trial</h3>
            <p>
              Serenik Plus begins with a 3-day free trial. Unless canceled at least 24 hours before the end of the trial or current billing period, the subscription renews automatically at the selected Monthly ($4.99/mo) or Annual ($29.99/yr) rate.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3]">Managing or canceling</h3>
            <p>
              You can manage or cancel your subscription anytime in your Apple ID Account Settings. Any unused portion of a free trial is forfeited when purchasing a subscription.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3]">Fair use</h3>
            <p>
              Custom AI lessons include 1 total during the free trial and 5 per week on Serenik Plus, resetting every Monday. Generated lessons remain available in your local library.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] rounded-2xl bg-[#2F6F6D] hover:bg-[#255A58] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
