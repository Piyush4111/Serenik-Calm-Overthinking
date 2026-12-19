import { useEffect, useState } from 'react';
import { Check, Pause, Play, RotateCcw, X } from 'lucide-react';

interface UrgeTimerModalProps {
  open: boolean;
  onClose: () => void;
}

const PRESETS = [5, 10, 15] as const;

type BreathPhase = 'Inhale slowly' | 'Rest gently' | 'Exhale longer';

function getBreathPhase(elapsedSeconds: number): { label: BreathPhase; scale: string; opacity: string } {
  const cycle = elapsedSeconds % 12;
  if (cycle < 4) {
    return { label: 'Inhale slowly', scale: 'scale-110', opacity: 'opacity-100' };
  }
  if (cycle < 6) {
    return { label: 'Rest gently', scale: 'scale-110', opacity: 'opacity-90' };
  }
  return { label: 'Exhale longer', scale: 'scale-90', opacity: 'opacity-75' };
}

export function UrgeTimerModal({ open, onClose }: UrgeTimerModalProps) {
  const [selectedMinutes, setSelectedMinutes] = useState<number>(5);
  const [secondsLeft, setSecondsLeft] = useState<number>(5 * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completed, setCompleted] = useState<boolean>(false);
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  useEffect(() => {
    if (!open) {
      setIsRunning(false);
    }
  }, [open]);

  useEffect(() => {
    if (!isRunning || !open) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setCompleted(true);
          return 0;
        }
        return prev - 1;
      });
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, open]);

  if (!open) return null;

  const handleSelectPreset = (minutes: number) => {
    setSelectedMinutes(minutes);
    setSecondsLeft(minutes * 60);
    setElapsedSeconds(0);
    setIsRunning(false);
    setCompleted(false);
  };

  const handleReset = () => {
    setSecondsLeft(selectedMinutes * 60);
    setElapsedSeconds(0);
    setIsRunning(false);
    setCompleted(false);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const phase = isRunning
    ? getBreathPhase(elapsedSeconds)
    : { label: completed ? 'Wave passed' : 'Ready when you are', scale: 'scale-95', opacity: 'opacity-85' };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="urge-timer-title"
    >
      <div className="relative w-full max-w-md h-full max-h-[100dvh] flex flex-col bg-[#F7F8FA] dark:bg-[#0F1417] overflow-y-auto pt-safe pb-safe animate-fade-in">
        {!imgFailed && (
          <img
            src="/src/assets/images/stillmind_breathing_wash_1797674331841.jpg"
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="pointer-events-none absolute inset-x-0 top-0 h-72 w-full object-cover opacity-35 dark:opacity-15"
          />
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-transparent to-[#F7F8FA] dark:to-[#0F1417]" />

        <div className="relative z-10 flex items-center justify-between px-5 pt-4 pb-2">
          <div>
            <p className="text-xs font-medium text-[#52606B] dark:text-[#A3B1BA]">Pause before acting</p>
            <h2 id="urge-timer-title" className="font-display text-2xl font-medium text-[#172026] dark:text-[#ECF1F3]">
              Urge-Surfing Timer
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close timer"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full bg-[#FFFFFF]/80 dark:bg-[#171F24]/80 border border-[#E5E8EC] dark:border-[#263138] text-[#172026] dark:text-[#ECF1F3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative z-10 flex-1 flex flex-col items-center justify-between px-6 py-8">
          {/* Duration selector */}
          <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#FFFFFF] dark:bg-[#171F24] border border-[#E5E8EC] dark:border-[#263138]">
            {PRESETS.map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => handleSelectPreset(min)}
                className={`min-h-[44px] px-5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedMinutes === min
                    ? 'bg-[#2F6F6D] text-white'
                    : 'text-[#52606B] dark:text-[#A3B1BA] hover:text-[#172026] dark:hover:text-[#ECF1F3]'
                }`}
              >
                {min} min
              </button>
            ))}
          </div>

          {/* Breathing orb */}
          <div className="my-8 flex flex-col items-center justify-center">
            <div className="relative w-60 h-60 flex items-center justify-center">
              <div
                className={`breathing-orb absolute inset-0 rounded-full bg-[#2F6F6D]/12 dark:bg-[#5AA6A3]/15 ${phase.scale} ${phase.opacity}`}
              />
              <div
                className={`breathing-orb absolute inset-6 rounded-full bg-[#2F6F6D]/18 dark:bg-[#5AA6A3]/20 ${phase.scale} ${phase.opacity}`}
              />
              <div className="relative z-10 w-36 h-36 rounded-full bg-[#FFFFFF] dark:bg-[#171F24] border border-[#D8E2E1] dark:border-[#2B403F] flex flex-col items-center justify-center">
                {completed ? (
                  <Check className="w-8 h-8 text-[#2F6F6D] dark:text-[#5AA6A3] mb-1" />
                ) : null}
                <span className="text-3xl font-semibold tabular-nums tracking-tight text-[#172026] dark:text-[#ECF1F3]">
                  {mins}:{secs}
                </span>
                <span className="text-xs font-medium text-[#2F6F6D] dark:text-[#7EC1BE] mt-1">
                  {phase.label}
                </span>
              </div>
            </div>

            <p className="max-w-xs text-center text-sm text-[#52606B] dark:text-[#A3B1BA] leading-relaxed mt-6">
              {completed
                ? 'You gave the urge room to crest and soften. Notice how strong the pull feels now before deciding what to do next.'
                : 'Urges behave like ocean waves—they rise, peak, and recede on their own. Stay with your breath until the timer finishes.'}
            </p>
          </div>

          {/* Controls */}
          <div className="w-full max-w-xs flex items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset timer"
              className="min-h-[52px] min-w-[52px] rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] flex items-center justify-center text-[#52606B] dark:text-[#A3B1BA] hover:text-[#172026] dark:hover:text-[#ECF1F3] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (completed) {
                  handleReset();
                  setIsRunning(true);
                } else {
                  setIsRunning((prev) => !prev);
                }
              }}
              className="flex-1 min-h-[52px] rounded-2xl bg-[#2F6F6D] hover:bg-[#255A58] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>{completed ? 'Start again' : elapsedSeconds > 0 ? 'Resume' : 'Begin pause'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
