import { ShieldAlert, X } from 'lucide-react';
import { MEDICAL_DISCLAIMER_TEXT } from '../../data/helplines';

interface DisclaimerModalProps {
  open: boolean;
  onClose: () => void;
  onOpenCrisis: () => void;
}

export function DisclaimerModal({ open, onClose, onOpenCrisis }: DisclaimerModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclaimer-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-[#FFFFFF] dark:bg-[#171F24] border-t border-[#E5E8EC] dark:border-[#263138] animate-sheet-up pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-3 pb-3 border-b border-[#E5E8EC] dark:border-[#263138]">
          <div className="w-10 h-1 bg-[#D2D8DE] dark:bg-[#36434C] rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between">
            <h2 id="disclaimer-modal-title" className="font-display text-xl font-medium text-[#172026] dark:text-[#ECF1F3]">
              Medical Disclaimer
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close medical disclaimer"
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#52606B] dark:text-[#A3B1BA] hover:bg-[#F1F3F5] dark:hover:bg-[#222C33] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#11171B] border border-[#E5E8EC] dark:border-[#263138] p-4 flex gap-3">
            <ShieldAlert className="w-5 h-5 text-[#2F6F6D] dark:text-[#5AA6A3] shrink-0 mt-0.5" />
            <p className="text-sm text-[#172026] dark:text-[#ECF1F3] leading-relaxed">
              {MEDICAL_DISCLAIMER_TEXT}
            </p>
          </div>

          <div className="space-y-2 text-sm text-[#52606B] dark:text-[#A3B1BA] leading-relaxed">
            <p>
              All self-reflection quizzes, guided CBT-inspired courses, mood logs, and AI journal prompts in Serenik are designed strictly for personal awareness and everyday wellness habits.
            </p>
            <p>
              AI reflections are generated automatically and may occasionally miss nuance. Never delay or replace advice from a licensed mental health professional based on content inside this app.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCrisis();
              }}
              className="w-full min-h-[48px] rounded-2xl bg-[#E7F1F0] dark:bg-[#1D3535] text-[#235452] dark:text-[#96D0CD] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              View Crisis Helplines
            </button>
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
    </div>
  );
}
