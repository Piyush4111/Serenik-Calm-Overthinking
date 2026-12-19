import { Lock, X } from 'lucide-react';

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyModal({ open, onClose }: PrivacyModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-[#FFFFFF] dark:bg-[#171F24] border-t border-[#E5E8EC] dark:border-[#263138] animate-sheet-up pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-3 pb-3 border-b border-[#E5E8EC] dark:border-[#263138]">
          <div className="w-10 h-1 bg-[#D2D8DE] dark:bg-[#36434C] rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between">
            <h2 id="privacy-modal-title" className="font-display text-xl font-medium text-[#172026] dark:text-[#ECF1F3]">
              Privacy Policy
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close privacy policy"
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#52606B] dark:text-[#A3B1BA] hover:bg-[#F1F3F5] dark:hover:bg-[#222C33] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5 text-sm text-[#52606B] dark:text-[#A3B1BA] leading-relaxed">
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#11171B] border border-[#E5E8EC] dark:border-[#263138] p-4 flex gap-3">
            <Lock className="w-5 h-5 text-[#2F6F6D] dark:text-[#5AA6A3] shrink-0 mt-0.5" />
            <p className="text-[#172026] dark:text-[#ECF1F3]">
              Your mood logs, self-test history, course exercises, and journal entries are stored locally on your device. No account or cloud database is required.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3]">On-device features</h3>
            <p>
              Daily affirmations, mood tracking, self-reflection quizzes, guided CBT courses, and the Urge-Surfing timer run completely offline in your browser or device storage.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3]">Optional AI reflections</h3>
            <p>
              Only when you actively tap <strong>Get AI Reflection</strong> in the Journal or <strong>Generate Weekly Reflection</strong> in Insights is the text you choose sent through our server proxy for a single stateless response. Requests are not saved server-side.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3]">Your data controls</h3>
            <p>
              You can export a complete JSON backup of your records or permanently clear all local data at any time from Settings.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] rounded-2xl bg-[#2F6F6D] hover:bg-[#255A58] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
