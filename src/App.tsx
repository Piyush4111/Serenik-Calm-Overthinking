/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Purchases } from '@revenuecat/purchases-capacitor';
import {
  BarChart3,
  BookOpen,
  ClipboardList,
  Compass,
  Moon,
  NotebookPen,
  Settings,
  Sun,
} from 'lucide-react';
import { OnboardingFlow } from './components/OnboardingFlow';
import { CreateLessonModal } from './components/modals/CreateLessonModal';
import { CrisisModal } from './components/modals/CrisisModal';
import { DisclaimerModal } from './components/modals/DisclaimerModal';
import { PaywallModal } from './components/modals/PaywallModal';
import { PrivacyModal } from './components/modals/PrivacyModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { TermsModal } from './components/modals/TermsModal';
import { UrgeTimerModal } from './components/modals/UrgeTimerModal';
import { CoursesTab } from './components/tabs/CoursesTab';
import { InsightsTab } from './components/tabs/InsightsTab';
import { JournalTab } from './components/tabs/JournalTab';
import { TestsTab } from './components/tabs/TestsTab';
import { TodayTab } from './components/tabs/TodayTab';
import { useSubscription } from './store/useSubscription';
import { useWellnessStore } from './store/useWellnessStore';
import { TabId } from './types/wellness';

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: typeof Compass }> = [
  { id: 'today', label: 'Today', icon: Compass },
  { id: 'tests', label: 'Tests', icon: ClipboardList },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'journal', label: 'Journal', icon: NotebookPen },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
];

export default function App() {
  const store = useWellnessStore();
  const subscription = useSubscription();

  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [courseDeepLink, setCourseDeepLink] = useState<{ courseId: string; lessonId?: string } | null>(null);

  const [urgeTimerOpen, setUrgeTimerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [crisisOpen, setCrisisOpen] = useState(false);
  const [crisisHighlighted, setCrisisHighlighted] = useState(false);
  const [disclaimerOpen, setDisclaimerOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [createLessonOpen, setCreateLessonOpen] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);
  useEffect(() => {
    const initRevenueCat = async () => {
      if (!Capacitor.isNativePlatform()) return;

      await Purchases.configure({
        apiKey: 'appl_OHzLgWydKLGeuPghtuHdJEJYfWY',
      });
    };

    initRevenueCat().catch((err) => {
      console.error('RevenueCat init failed:', err);
    });
  }, []);

  const openCrisisModal = (highlight = false) => {
    setCrisisHighlighted(highlight);
    setCrisisOpen(true);
  };

  if (!store.onboardingComplete) {
    return (
      <>
        <OnboardingFlow
          onComplete={(areas) => store.completeOnboarding(areas)}
          onOpenCrisis={() => openCrisisModal(false)}
        />
        <CrisisModal
          open={crisisOpen}
          onClose={() => setCrisisOpen(false)}
          highlighted={crisisHighlighted}
        />
      </>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full bg-[#ECEFF2] dark:bg-[#090C0E] flex justify-center">
      <div className="relative w-full max-w-md min-h-[100dvh] flex flex-col bg-[#F7F8FA] dark:bg-[#0F1417] sm:border-x sm:border-[#E2E6EA] dark:sm:border-[#1E262C]">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 bg-[#F7F8FA]/92 dark:bg-[#0F1417]/92 backdrop-blur-md border-b border-[#E7EAEE] dark:border-[#1F2930] pt-safe-header pb-2.5 px-5 flex items-center justify-between gap-4">
          <div className="min-w-0 leading-tight">
            <span className="font-display text-lg font-medium tracking-tight text-[#172026] dark:text-[#ECF1F3] block truncate">
              Serenik: Calm Overthinking
            </span>
            <span className="text-[11px] text-[#687782] dark:text-[#85949F] block truncate">
              CBT Journal, Mood &amp; Self-Tests
            </span>
          </div>

          <div className="flex items-center gap-1 -mr-2">
            <button
              type="button"
              onClick={store.toggleTheme}
              aria-label={store.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#52606B] dark:text-[#A3B1BA] hover:bg-[#ECEFF2] dark:hover:bg-[#1D272D] transition-colors cursor-pointer"
            >
              {store.theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings and privacy"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#52606B] dark:text-[#A3B1BA] hover:bg-[#ECEFF2] dark:hover:bg-[#1D272D] transition-colors cursor-pointer"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Scrollable Tab Body */}
        <main className="flex-1 px-4 pt-4 pb-28 overflow-x-hidden">
          {activeTab === 'today' && (
            <TodayTab
              moodLogs={store.moodLogs}
              favoriteAffirmationIds={store.favoriteAffirmationIds}
              courseProgress={store.courseProgress}
              focusAreas={store.focusAreas}
              onSaveMood={store.addMoodEntry}
              onToggleFavoriteAffirmation={store.toggleFavoriteAffirmation}
              onOpenUrgeTimer={() => setUrgeTimerOpen(true)}
              onContinueCourse={(courseId, lessonId) => {
                setCourseDeepLink({ courseId, lessonId });
                setActiveTab('courses');
              }}
            />
          )}

          {activeTab === 'tests' && (
            <TestsTab
              quizHistory={store.quizHistory}
              onSaveResult={store.saveQuizResult}
            />
          )}

          {activeTab === 'courses' && (
            <CoursesTab
              customCourses={store.customCourses}
              courseProgress={store.courseProgress}
              subscriptionTier={subscription.subscriptionTier}
              canGenerateCustomLesson={subscription.canGenerateCustomLesson}
              quotaStatusText={subscription.quotaStatusText}
              nextResetLabel={subscription.nextResetLabel}
              initialCourseId={courseDeepLink?.courseId}
              initialLessonId={courseDeepLink?.lessonId}
              onClearInitialTarget={() => setCourseDeepLink(null)}
              onUpdateLesson={store.updateLessonProgress}
              onDeleteCustomCourse={store.deleteCustomCourse}
              onOpenCreateLesson={() => setCreateLessonOpen(true)}
              onOpenPaywall={() => setPaywallOpen(true)}
            />
          )}

          {activeTab === 'journal' && (
            <JournalTab
              entries={store.journalEntries}
              latestMood={store.moodLogs[0] ?? null}
              onAddEntry={store.addJournalEntry}
              onDeleteEntry={store.deleteJournalEntry}
              onCrisisDetected={() => openCrisisModal(true)}
            />
          )}

          {activeTab === 'insights' && (
            <InsightsTab
              moodLogs={store.moodLogs}
              journalEntries={store.journalEntries}
              quizHistory={store.quizHistory}
              courseProgress={store.courseProgress}
              weeklySummary={store.weeklySummary}
              theme={store.theme}
              onSaveWeeklySummary={store.saveWeeklySummary}
              onOpenSettings={() => setSettingsOpen(true)}
              onOpenCrisis={() => openCrisisModal(false)}
            />
          )}
        </main>

        {/* Fixed Bottom 5-Tab Navigation Bar */}
        <nav
          aria-label="Primary navigation"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-40 bg-[#FFFFFF]/95 dark:bg-[#131A1E]/95 backdrop-blur-md border-t border-[#E5E8EC] dark:border-[#232D34] pt-1.5 pb-safe-nav px-1"
        >
          <div className="grid grid-cols-5">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[52px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#2F6F6D] dark:text-[#7EC1BE]'
                      : 'text-[#687782] dark:text-[#85949F] hover:text-[#172026] dark:hover:text-[#ECF1F3]'
                  }`}
                >
                  <Icon className="w-[21px] h-[21px]" strokeWidth={isActive ? 2.3 : 1.8} />
                  <span className={`text-[11px] leading-none whitespace-nowrap ${isActive ? 'font-semibold' : 'font-medium'}`}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Modals */}
        <UrgeTimerModal open={urgeTimerOpen} onClose={() => setUrgeTimerOpen(false)} />
        <SettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          theme={store.theme}
          onToggleTheme={store.toggleTheme}
          subscriptionTier={subscription.subscriptionTier}
          quotaStatusText={subscription.quotaStatusText}
          onOpenPaywall={() => {
            setSettingsOpen(false);
            setPaywallOpen(true);
          }}
          reminderSettings={store.reminderSettings}
          onUpdateReminders={store.updateReminderSettings}
          onExportData={store.exportAllData}
          onDeleteAllData={() => {
            store.deleteAllLocalData();
            subscription.resetSubscriptionAndUsage();
          }}
          onOpenDisclaimer={() => {
            setSettingsOpen(false);
            setDisclaimerOpen(true);
          }}
          onOpenCrisis={() => {
            setSettingsOpen(false);
            openCrisisModal(false);
          }}
          onOpenPrivacy={() => {
            setSettingsOpen(false);
            setPrivacyOpen(true);
          }}
        />
        <CreateLessonModal
          open={createLessonOpen}
          onClose={() => setCreateLessonOpen(false)}
          subscriptionTier={subscription.subscriptionTier}
          remainingCustomLessons={subscription.remainingCustomLessons}
          maxCustomLessons={subscription.maxCustomLessons}
          canGenerateCustomLesson={subscription.canGenerateCustomLesson}
          quotaStatusText={subscription.quotaStatusText}
          nextResetLabel={subscription.nextResetLabel}
          focusAreas={store.focusAreas}
          onLessonCreated={(course) => {
            store.addCustomCourse(course);
            subscription.recordCustomLessonGenerated();
            setCreateLessonOpen(false);
            setCourseDeepLink({
              courseId: course.id,
              lessonId: course.lessons[0]?.id,
            });
            setActiveTab('courses');
          }}
          onOpenPaywall={() => setPaywallOpen(true)}
          onCrisisDetected={() => openCrisisModal(true)}
        />
        <PaywallModal
          open={paywallOpen}
          onClose={() => setPaywallOpen(false)}
          subscriptionTier={subscription.subscriptionTier}
          trialCustomLessonsUsed={subscription.trialCustomLessonsUsed}
          weeklyCustomLessonsUsed={subscription.weeklyCustomLessonsUsed}
          nextResetLabel={subscription.nextResetLabel}
          onUpgradeToPaid={subscription.upgradeToPaid}
          onSwitchToTrial={subscription.switchToTrial}
          onOpenTerms={() => setTermsOpen(true)}
          onOpenPrivacy={() => setPrivacyOpen(true)}
        />
        <CrisisModal
          open={crisisOpen}
          onClose={() => setCrisisOpen(false)}
          highlighted={crisisHighlighted}
        />
        <DisclaimerModal
          open={disclaimerOpen}
          onClose={() => setDisclaimerOpen(false)}
          onOpenCrisis={() => openCrisisModal(false)}
        />
        <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
        <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
      </div>
    </div>
  );
}
