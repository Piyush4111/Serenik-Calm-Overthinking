import { useState } from 'react';
import { ArrowLeft, Check, Phone, ShieldAlert } from 'lucide-react';
import { FOCUS_AREAS } from '../data/affirmations';
import { MEDICAL_DISCLAIMER_TEXT } from '../data/helplines';

interface OnboardingFlowProps {
  onComplete: (focusAreas: string[]) => void;
  onOpenCrisis: () => void;
}

export function OnboardingFlow({ onComplete, onOpenCrisis }: OnboardingFlowProps) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [agreed, setAgreed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const toggleArea = (id: string) => {
    setSelectedAreas((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, id];
    });
  };

  return (
    <div className="min-h-[100dvh] w-full max-w-md mx-auto bg-[#F7F8FA] dark:bg-[#0F1417] flex flex-col justify-between pt-safe pb-safe shadow-sm sm:border-x sm:border-[#E5E8EC] dark:sm:border-[#222C33]">
      {/* Progress bar & Back */}
      <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-4">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s - 1) as 0 | 1 | 2)}
            aria-label="Go back"
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full text-[#52606B] dark:text-[#A3B1BA] hover:bg-[#ECEFF2] dark:hover:bg-[#1E272D] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        ) : (
          <span className="font-display text-lg font-medium tracking-tight text-[#172026] dark:text-[#ECF1F3] min-h-[44px] flex items-center">
            Serenik
          </span>
        )}
        <div className="flex items-center gap-1.5" aria-label={`Step ${step + 1} of 3`}>
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                index === step
                  ? 'w-7 bg-[#2F6F6D] dark:bg-[#5AA6A3]'
                  : index < step
                  ? 'w-3 bg-[#2F6F6D]/45 dark:bg-[#5AA6A3]/45'
                  : 'w-3 bg-[#D7DEE3] dark:bg-[#2B3740]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col justify-center px-5 py-4 animate-fade-in" key={step}>
        {step === 0 && (
          <div className="space-y-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#E5E8EC] dark:border-[#263138] bg-[#EEF2F1] dark:bg-[#171F24] aspect-[16/10]">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/stillmind_welcome_art_1797674331001.jpg"
                  alt="Balanced smooth river stones over soft sage watercolor mist"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#E7F1F0] to-[#F7F8FA] dark:from-[#1B2B2B] dark:to-[#171F24] flex items-center justify-center">
                  <span className="font-display text-3xl text-[#2F6F6D] dark:text-[#5AA6A3]">Serenik</span>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[#2F6F6D] dark:text-[#7EC1BE]">
                CBT Journal, Mood &amp; Self-Tests
              </p>
              <h1 className="font-display text-[30px] leading-[1.15] font-medium text-[#172026] dark:text-[#ECF1F3] tracking-tight">
                Serenik: Calm Overthinking
              </h1>
              <p className="text-[15px] leading-relaxed text-[#52606B] dark:text-[#A3B1BA]">
                Understand your patterns, build calmer habits, and reflect privately on your device.
              </p>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#2F6F6D] dark:text-[#7EC1BE]">Step 2 of 3</p>
              <h1 className="font-display text-[28px] leading-[1.18] font-medium text-[#172026] dark:text-[#ECF1F3]">
                What would feel most helpful right now?
              </h1>
              <p className="text-sm text-[#52606B] dark:text-[#A3B1BA]">
                Choose 1 to 3 focus areas to tailor your home view. You can change these anytime.
              </p>
            </div>

            <div className="space-y-2.5">
              {FOCUS_AREAS.map((area) => {
                const isSelected = selectedAreas.includes(area.id);
                const isDisabled = !isSelected && selectedAreas.length >= 3;
                return (
                  <button
                    key={area.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => toggleArea(area.id)}
                    className={`w-full min-h-[68px] p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E7F1F0] dark:bg-[#1B3130] border-[#2F6F6D] dark:border-[#5AA6A3]'
                        : 'bg-[#FFFFFF] dark:bg-[#171F24] border-[#E5E8EC] dark:border-[#263138] hover:border-[#B9C5C4] dark:hover:border-[#394A4B]'
                    } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3]">
                        {area.title}
                      </p>
                      <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] mt-0.5 leading-snug">
                        {area.subtitle}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-[#2F6F6D] border-[#2F6F6D] text-white'
                          : 'border-[#C7D0D6] dark:border-[#3D4B54]'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#687782] dark:text-[#85949F] tabular-nums">
              {selectedAreas.length} of 3 selected
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#2F6F6D] dark:text-[#7EC1BE]">Important safety note</p>
              <h1 className="font-display text-[28px] leading-[1.18] font-medium text-[#172026] dark:text-[#ECF1F3]">
                Medical & Safety Disclaimer
              </h1>
            </div>

            <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#171F24] border border-[#E5E8EC] dark:border-[#263138] p-5 space-y-4">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-[#2F6F6D] dark:text-[#5AA6A3] shrink-0 mt-0.5" />
                <p className="text-sm leading-relaxed text-[#172026] dark:text-[#ECF1F3]">
                  {MEDICAL_DISCLAIMER_TEXT}
                </p>
              </div>

              <button
                type="button"
                onClick={onOpenCrisis}
                className="w-full min-h-[46px] rounded-xl bg-[#E7F1F0] dark:bg-[#1B3130] text-[#22514F] dark:text-[#96D0CD] text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Phone className="w-4 h-4" />
                <span>Crisis Helplines</span>
              </button>
            </div>

            <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#171F24] border border-[#E5E8EC] dark:border-[#263138] cursor-pointer min-h-[56px]">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 w-5 h-5 rounded accent-[#2F6F6D] shrink-0 cursor-pointer"
              />
              <span className="text-sm text-[#172026] dark:text-[#ECF1F3] leading-snug">
                I understand and agree to continue.
              </span>
            </label>
          </div>
        )}
      </div>

      {/* Bottom Action */}
      <div className="px-5 pt-2 pb-5">
        {step === 0 && (
          <button
            type="button"
            onClick={() => setStep(1)}
            className="w-full min-h-[52px] rounded-2xl bg-[#2F6F6D] hover:bg-[#255A58] text-white text-[15px] font-semibold transition-colors cursor-pointer"
          >
            Get started
          </button>
        )}
        {step === 1 && (
          <button
            type="button"
            disabled={selectedAreas.length === 0}
            onClick={() => setStep(2)}
            className="w-full min-h-[52px] rounded-2xl bg-[#2F6F6D] hover:bg-[#255A58] disabled:bg-[#B7C7C6] dark:disabled:bg-[#263636] text-white text-[15px] font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            Continue
          </button>
        )}
        {step === 2 && (
          <button
            type="button"
            disabled={!agreed}
            onClick={() => onComplete(selectedAreas)}
            className="w-full min-h-[52px] rounded-2xl bg-[#2F6F6D] hover:bg-[#255A58] disabled:bg-[#B7C7C6] dark:disabled:bg-[#263636] text-white text-[15px] font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            Enter Serenik
          </button>
        )}
      </div>
    </div>
  );
}
