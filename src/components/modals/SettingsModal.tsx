import { useState } from 'react';
import {
  Bell,
  ChevronRight,
  Download,
  Lock,
  Moon,
  Phone,
  ShieldAlert,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { ReminderSettings, SubscriptionTier, ThemeMode, WellnessDataSnapshot } from '../../types/wellness';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  subscriptionTier: SubscriptionTier;
  quotaStatusText: string;
  onOpenPaywall: () => void;
  reminderSettings: ReminderSettings;
  onUpdateReminders: (next: ReminderSettings) => void;
  onExportData: () => WellnessDataSnapshot;
  onDeleteAllData: () => void;
  onOpenDisclaimer: () => void;
  onOpenCrisis: () => void;
  onOpenPrivacy: () => void;
}

export function SettingsModal({
  open,
  onClose,
  theme,
  onToggleTheme,
  subscriptionTier,
  quotaStatusText,
  onOpenPaywall,
  reminderSettings,
  onUpdateReminders,
  onExportData,
  onDeleteAllData,
  onOpenDisclaimer,
  onOpenCrisis,
  onOpenPrivacy,
}: SettingsModalProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  if (!open) return null;

  const handleExport = () => {
    const snapshot = onExportData();
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `serenik-backup-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setExportMessage('Backup saved as JSON.');
    window.setTimeout(() => setExportMessage(null), 3000);
  };

  const handleClose = () => {
    setConfirmDelete(false);
    setExportMessage(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-[#F7F8FA] dark:bg-[#0F1417] border-t border-[#E5E8EC] dark:border-[#263138] animate-sheet-up pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#F7F8FA]/95 dark:bg-[#0F1417]/95 backdrop-blur-md px-5 pt-3 pb-3 border-b border-[#E5E8EC] dark:border-[#263138]">
          <div className="w-10 h-1 bg-[#D2D8DE] dark:bg-[#36434C] rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between">
            <h2 id="settings-modal-title" className="font-display text-xl font-medium text-[#172026] dark:text-[#ECF1F3]">
              Settings & Privacy
            </h2>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close settings"
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#52606B] dark:text-[#A3B1BA] hover:bg-[#ECEFF2] dark:hover:bg-[#1E272D] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Appearance */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold text-[#687782] dark:text-[#85949F] px-1">Appearance</h3>
            <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#171F24] border border-[#E5E8EC] dark:border-[#263138] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {theme === 'dark' ? (
                  <Moon className="w-5 h-5 text-[#5AA6A3]" />
                ) : (
                  <Sun className="w-5 h-5 text-[#2F6F6D]" />
                )}
                <div>
                  <p className="text-sm font-medium text-[#172026] dark:text-[#ECF1F3]">Color Theme</p>
                  <p className="text-xs text-[#52606B] dark:text-[#A3B1BA]">
                    {theme === 'dark' ? 'Dark mode active' : 'Light mode active'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="min-h-[44px] px-4 rounded-xl border border-[#E5E8EC] dark:border-[#2E3A42] bg-[#F7F8FA] dark:bg-[#11171B] text-xs font-semibold text-[#172026] dark:text-[#ECF1F3] cursor-pointer whitespace-nowrap"
              >
                Switch to {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>
          </section>

          {/* Subscription */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold text-[#687782] dark:text-[#85949F] px-1">Subscription</h3>
            <button
              type="button"
              onClick={onOpenPaywall}
              className="w-full rounded-2xl bg-[#FFFFFF] dark:bg-[#171F24] border border-[#E5E8EC] dark:border-[#263138] p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F7F8FA] dark:hover:bg-[#1D272D] transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#172026] dark:text-[#ECF1F3]">
                  {subscriptionTier === 'paid' ? 'Serenik Plus (Paid)' : 'Free Trial'}
                </p>
                <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] mt-0.5 tabular-nums truncate">
                  {quotaStatusText}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#687782] shrink-0" />
            </button>
          </section>

          {/* Daily Reminders */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold text-[#687782] dark:text-[#85949F] px-1">Daily Check-In Reminder</h3>
            <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#171F24] border border-[#E5E8EC] dark:border-[#263138] p-4 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-[#2F6F6D] dark:text-[#5AA6A3]" />
                  <div>
                    <p className="text-sm font-medium text-[#172026] dark:text-[#ECF1F3]">Evening Check-In</p>
                    <p className="text-xs text-[#52606B] dark:text-[#A3B1BA]">
                      Saved preference for local notifications
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={reminderSettings.enabled}
                  onClick={() =>
                    onUpdateReminders({ ...reminderSettings, enabled: !reminderSettings.enabled })
                  }
                  className={`relative min-h-[32px] w-12 rounded-full transition-colors cursor-pointer shrink-0 ${
                    reminderSettings.enabled ? 'bg-[#2F6F6D]' : 'bg-[#D2D8DE] dark:bg-[#313D45]'
                  }`}
                >
                  <span
                    className={`block w-6 h-6 rounded-full bg-white transition-transform mx-1 ${
                      reminderSettings.enabled ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {reminderSettings.enabled && (
                <div className="pt-3 border-t border-[#ECEFF2] dark:border-[#263138] flex items-center justify-between gap-3">
                  <label className="text-xs font-medium text-[#52606B] dark:text-[#A3B1BA] flex items-center gap-2">
                    <span>Time</span>
                    <input
                      type="time"
                      value={reminderSettings.time}
                      onChange={(e) =>
                        onUpdateReminders({ ...reminderSettings, time: e.target.value })
                      }
                      className="min-h-[44px] px-3 rounded-xl border border-[#E5E8EC] dark:border-[#2E3A42] bg-[#F7F8FA] dark:bg-[#11171B] text-sm tabular-nums text-[#172026] dark:text-[#ECF1F3]"
                    />
                  </label>
                  <div className="inline-flex p-1 rounded-xl bg-[#F7F8FA] dark:bg-[#11171B] border border-[#E5E8EC] dark:border-[#263138]">
                    {(['daily', 'weekdays'] as const).map((freq) => (
                      <button
                        key={freq}
                        type="button"
                        onClick={() =>
                          onUpdateReminders({ ...reminderSettings, frequency: freq })
                        }
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                          reminderSettings.frequency === freq
                            ? 'bg-[#FFFFFF] dark:bg-[#222D34] text-[#172026] dark:text-[#ECF1F3]'
                            : 'text-[#687782] dark:text-[#85949F]'
                        }`}
                      >
                        {freq}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Safety & Policies */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold text-[#687782] dark:text-[#85949F] px-1">Safety & Policies</h3>
            <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#171F24] border border-[#E5E8EC] dark:border-[#263138] divide-y divide-[#ECEFF2] dark:divide-[#263138]">
              <button
                type="button"
                onClick={onOpenCrisis}
                className="w-full min-h-[54px] px-4 flex items-center justify-between gap-3 text-left hover:bg-[#F7F8FA] dark:hover:bg-[#1D272D] rounded-t-2xl transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-3 text-sm font-medium text-[#172026] dark:text-[#ECF1F3]">
                  <Phone className="w-4 h-4 text-[#2F6F6D] dark:text-[#5AA6A3]" />
                  Crisis Helplines
                </span>
                <ChevronRight className="w-4 h-4 text-[#687782]" />
              </button>
              <button
                type="button"
                onClick={onOpenDisclaimer}
                className="w-full min-h-[54px] px-4 flex items-center justify-between gap-3 text-left hover:bg-[#F7F8FA] dark:hover:bg-[#1D272D] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-3 text-sm font-medium text-[#172026] dark:text-[#ECF1F3]">
                  <ShieldAlert className="w-4 h-4 text-[#2F6F6D] dark:text-[#5AA6A3]" />
                  Medical Disclaimer
                </span>
                <ChevronRight className="w-4 h-4 text-[#687782]" />
              </button>
             <a
             href="https://piyush4111.github.io/serenik-privacy/"
             target="_blank"
             rel="noopener noreferrer"
             className="w-full min-h-[54px] px-4 flex items-center justify-between gap-3 text-left hover:bg-[#F7F8FA] dark:hover:bg-[#1D272D] rounded-b-2xl transition-colors cursor-pointer"
           >
             <span className="flex items-center gap-3 text-sm font-medium text-[#172026] dark:text-[#ECF1F3]">
               <Lock className="w-4 h-4 text-[#2F6F6D] dark:text-[#5AA6A3]" />
               Privacy Policy
             </span>
             <ChevronRight className="w-4 h-4 text-[#687782]" />
           </a>
            </div>
          </section>

          {/* Data Controls */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold text-[#687782] dark:text-[#85949F] px-1">Your Local Data</h3>
            <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#171F24] border border-[#E5E8EC] dark:border-[#263138] p-4 space-y-3">
              <button
                type="button"
                onClick={handleExport}
                className="w-full min-h-[48px] rounded-xl border border-[#E5E8EC] dark:border-[#2E3A42] bg-[#F7F8FA] dark:bg-[#11171B] text-sm font-medium text-[#172026] dark:text-[#ECF1F3] flex items-center justify-center gap-2 hover:bg-[#ECEFF2] dark:hover:bg-[#1D272D] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export My Data (JSON)</span>
              </button>
              {exportMessage && (
                <p className="text-xs text-center font-medium text-[#2F6F6D] dark:text-[#7EC1BE]">
                  {exportMessage}
                </p>
              )}

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full min-h-[48px] rounded-xl border border-[#EBCBC6] dark:border-[#53342F] bg-[#FBF2F0] dark:bg-[#2C1E1C] text-sm font-medium text-[#8C3831] dark:text-[#F0BDB7] flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete All Local Data</span>
                </button>
              ) : (
                <div className="rounded-xl border border-[#EBCBC6] dark:border-[#53342F] bg-[#FBF2F0] dark:bg-[#2C1E1C] p-3.5 space-y-3">
                  <p className="text-xs text-[#7A322C] dark:text-[#F0BDB7] leading-relaxed">
                    This permanently erases all moods, journal entries, quiz results, course progress, and preferences stored on this device.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 min-h-[44px] rounded-xl bg-[#FFFFFF] dark:bg-[#171F24] text-xs font-semibold text-[#172026] dark:text-[#ECF1F3] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteAllData();
                        handleClose();
                      }}
                      className="flex-1 min-h-[44px] rounded-xl bg-[#A4463F] text-white text-xs font-semibold cursor-pointer"
                    >
                      Yes, delete all
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          <footer className="pt-2 pb-1 text-center space-y-1">
            <p className="text-xs font-medium text-[#52606B] dark:text-[#A3B1BA]">
              Serenik: Calm Overthinking · CBT Journal, Mood &amp; Self-Tests
            </p>
            <p className="text-[11px] text-[#687782] dark:text-[#85949F] leading-relaxed">
              Serenik is an educational self-reflection and wellness tool—not a medical device, diagnostic service, or substitute for licensed clinical therapy.
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
