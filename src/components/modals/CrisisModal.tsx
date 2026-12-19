import { ExternalLink, Phone, X } from 'lucide-react';
import { CRISIS_HELPLINES, INTERNATIONAL_DIRECTORIES } from '../../data/helplines';

interface CrisisModalProps {
  open: boolean;
  onClose: () => void;
  highlighted?: boolean;
}

export function CrisisModal({ open, onClose, highlighted = false }: CrisisModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crisis-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-[#FFFFFF] dark:bg-[#171F24] border-t border-[#E5E8EC] dark:border-[#263138] animate-sheet-up pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#FFFFFF]/95 dark:bg-[#171F24]/95 backdrop-blur-md px-5 pt-3 pb-3 border-b border-[#E5E8EC] dark:border-[#263138]">
          <div className="w-10 h-1 bg-[#D2D8DE] dark:bg-[#36434C] rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between gap-3">
            <h2 id="crisis-modal-title" className="font-display text-xl font-medium text-[#172026] dark:text-[#ECF1F3]">
              Crisis Helplines
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close crisis helplines"
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#52606B] dark:text-[#A3B1BA] hover:bg-[#F1F3F5] dark:hover:bg-[#222C33] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {highlighted && (
            <div className="rounded-2xl bg-[#FBF2F0] dark:bg-[#2C1E1C] border border-[#EBCBC6] dark:border-[#53342F] p-4">
              <p className="text-sm font-medium text-[#7A322C] dark:text-[#F0BDB7] leading-relaxed">
                If you are feeling overwhelmed or thinking about hurting yourself, please contact a live counselor or local emergency services right away. Free, confidential support is available now.
              </p>
            </div>
          )}

          <p className="text-sm text-[#52606B] dark:text-[#A3B1BA] leading-relaxed">
            If you are in immediate physical danger, call your local emergency number right away (such as 911, 999, 112, or 108/112 in India).
          </p>

          <div className="divide-y divide-[#ECEFF2] dark:divide-[#263138] border border-[#E5E8EC] dark:border-[#263138] rounded-2xl bg-[#F7F8FA] dark:bg-[#11171B]">
            {CRISIS_HELPLINES.map((line) => (
              <div key={line.region} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#687782] dark:text-[#85949F]">{line.region}</p>
                  <p className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3] mt-0.5">{line.name}</p>
                  <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] mt-1 leading-relaxed">{line.note}</p>
                </div>
                <a
                  href={line.href}
                  className="shrink-0 min-h-[44px] px-3.5 rounded-xl bg-[#2F6F6D] hover:bg-[#255A58] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{line.contact.replace('Call or text ', '').replace('Call ', '')}</span>
                </a>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3]">International Directories</h3>
            <div className="space-y-2">
              {INTERNATIONAL_DIRECTORIES.map((dir) => (
                <a
                  key={dir.url}
                  href={dir.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-[#E5E8EC] dark:border-[#263138] hover:bg-[#F7F8FA] dark:hover:bg-[#1D272D] transition-colors min-h-[44px]"
                >
                  <div>
                    <p className="text-sm font-medium text-[#172026] dark:text-[#ECF1F3]">{dir.name}</p>
                    <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] mt-0.5">{dir.description}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 shrink-0 text-[#52606B] dark:text-[#A3B1BA]" />
                </a>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] rounded-2xl bg-[#172026] dark:bg-[#ECF1F3] text-white dark:text-[#0F1417] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
