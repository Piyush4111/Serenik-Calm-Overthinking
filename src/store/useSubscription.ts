import { useCallback, useEffect, useState } from 'react';
import { CustomLessonUsageState, SubscriptionTier } from '../types/wellness';

const TIER_KEY = 'stillmind_subscription_tier';
const USAGE_KEY = 'stillmind_custom_lesson_usage';

export const TRIAL_CUSTOM_LESSON_LIMIT = 1;
export const PAID_WEEKLY_CUSTOM_LESSON_LIMIT = 5;

/**
 * Computes the upcoming Monday at 00:00:00 local time.
 * Ensures paid weekly quotas cleanly reset every Monday.
 */
export function getNextMondayISO(from: Date = new Date()): string {
  const next = new Date(from);
  next.setHours(0, 0, 0, 0);
  const day = next.getDay(); // 0 = Sun, 1 = Mon, ... 6 = Sat
  const daysUntilMonday = day === 0 ? 1 : 8 - day;
  next.setDate(next.getDate() + daysUntilMonday);
  return next.toISOString();
}

export function formatResetDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'next Monday';
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

function createInitialUsage(): CustomLessonUsageState {
  return {
    trialCustomLessonsUsed: 0,
    weeklyCustomLessonsUsed: 0,
    weekResetDate: getNextMondayISO(),
  };
}

function readTier(): SubscriptionTier {
  try {
    const raw = localStorage.getItem(TIER_KEY);
    return raw === 'paid' ? 'paid' : 'trial';
  } catch {
    return 'trial';
  }
}

function readAndNormalizeUsage(): CustomLessonUsageState {
  const fallback = createInitialUsage();
  try {
    const raw = localStorage.getItem(USAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<CustomLessonUsageState>;

    const trialUsed = Math.min(
      TRIAL_CUSTOM_LESSON_LIMIT,
      Math.max(0, Number(parsed.trialCustomLessonsUsed) || 0)
    );

    const parsedReset =
      typeof parsed.weekResetDate === 'string' && !Number.isNaN(Date.parse(parsed.weekResetDate))
        ? parsed.weekResetDate
        : getNextMondayISO();

    const now = Date.now();
    const resetTime = new Date(parsedReset).getTime();

    // Only reset the paid weekly counter when Monday has passed.
    // trialCustomLessonsUsed is NEVER reset.
    if (now >= resetTime) {
      const normalized: CustomLessonUsageState = {
        trialCustomLessonsUsed: trialUsed,
        weeklyCustomLessonsUsed: 0,
        weekResetDate: getNextMondayISO(),
      };
      localStorage.setItem(USAGE_KEY, JSON.stringify(normalized));
      return normalized;
    }

    const weeklyUsed = Math.min(
      PAID_WEEKLY_CUSTOM_LESSON_LIMIT,
      Math.max(0, Number(parsed.weeklyCustomLessonsUsed) || 0)
    );

    return {
      trialCustomLessonsUsed: trialUsed,
      weeklyCustomLessonsUsed: weeklyUsed,
      weekResetDate: parsedReset,
    };
  } catch {
    return fallback;
  }
}

function writeUsage(next: CustomLessonUsageState): void {
  try {
    localStorage.setItem(USAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Mockable entitlement & quota hook structured to swap cleanly to RevenueCat
 * (`@revenuecat/purchases-capacitor`) before Apple App Store submission.
 *
 * Integration point:
 * - Replace `readTier()` / `setSubscriptionTier()` with RevenueCat `Purchases.getCustomerInfo()`
 *   checking `customerInfo.entitlements.active['plus']`.
 */
export function useSubscription() {
  const [subscriptionTier, setTierState] = useState<SubscriptionTier>(readTier);
  const [usage, setUsage] = useState<CustomLessonUsageState>(readAndNormalizeUsage);

  // Periodically check if a Monday reset boundary passed while the app stays open
  useEffect(() => {
    const interval = window.setInterval(() => {
      setUsage((prev) => {
        if (Date.now() >= new Date(prev.weekResetDate).getTime()) {
          const next: CustomLessonUsageState = {
            ...prev,
            weeklyCustomLessonsUsed: 0,
            weekResetDate: getNextMondayISO(),
          };
          writeUsage(next);
          return next;
        }
        return prev;
      });
    }, 60_000);

    return () => window.clearInterval(interval);
  }, []);

  const setSubscriptionTier = useCallback((tier: SubscriptionTier) => {
    setTierState(tier);
    try {
      localStorage.setItem(TIER_KEY, tier);
    } catch {
      // Ignore storage error
    }
    // Re-normalize weekly counter if switching to paid after a past reset date
    setUsage((prev) => {
      if (Date.now() >= new Date(prev.weekResetDate).getTime()) {
        const next: CustomLessonUsageState = {
          ...prev,
          weeklyCustomLessonsUsed: 0,
          weekResetDate: getNextMondayISO(),
        };
        writeUsage(next);
        return next;
      }
      return prev;
    });
  }, []);

  const upgradeToPaid = useCallback(() => {
    setSubscriptionTier('paid');
  }, [setSubscriptionTier]);

  const switchToTrial = useCallback(() => {
    setSubscriptionTier('trial');
  }, [setSubscriptionTier]);

  /**
   * Call ONLY after a custom lesson is successfully generated and saved.
   * Tracks trial usage separately from paid weekly usage so upgrading never miscounts.
   */
  const recordCustomLessonGenerated = useCallback(() => {
    setUsage((prev) => {
      const now = Date.now();
      const pastReset = now >= new Date(prev.weekResetDate).getTime();

      if (subscriptionTier === 'trial') {
        const next: CustomLessonUsageState = {
          ...prev,
          trialCustomLessonsUsed: Math.min(
            TRIAL_CUSTOM_LESSON_LIMIT,
            prev.trialCustomLessonsUsed + 1
          ),
          weekResetDate: pastReset ? getNextMondayISO() : prev.weekResetDate,
          weeklyCustomLessonsUsed: pastReset ? 0 : prev.weeklyCustomLessonsUsed,
        };
        writeUsage(next);
        return next;
      }

      const baseWeekly = pastReset ? 0 : prev.weeklyCustomLessonsUsed;
      const next: CustomLessonUsageState = {
        ...prev,
        weeklyCustomLessonsUsed: Math.min(
          PAID_WEEKLY_CUSTOM_LESSON_LIMIT,
          baseWeekly + 1
        ),
        weekResetDate: pastReset ? getNextMondayISO() : prev.weekResetDate,
      };
      writeUsage(next);
      return next;
    });
  }, [subscriptionTier]);

  const resetSubscriptionAndUsage = useCallback(() => {
    try {
      localStorage.removeItem(TIER_KEY);
      localStorage.removeItem(USAGE_KEY);
    } catch {
      // Ignore error
    }
    setTierState('trial');
    setUsage(createInitialUsage());
  }, []);

  const isTrial = subscriptionTier === 'trial';
  const isPaid = subscriptionTier === 'paid';

  const trialRemaining = Math.max(
    0,
    TRIAL_CUSTOM_LESSON_LIMIT - usage.trialCustomLessonsUsed
  );
  const weeklyRemaining = Math.max(
    0,
    PAID_WEEKLY_CUSTOM_LESSON_LIMIT - usage.weeklyCustomLessonsUsed
  );

  const remainingCustomLessons = isTrial ? trialRemaining : weeklyRemaining;
  const maxCustomLessons = isTrial
    ? TRIAL_CUSTOM_LESSON_LIMIT
    : PAID_WEEKLY_CUSTOM_LESSON_LIMIT;
  const canGenerateCustomLesson = remainingCustomLessons > 0;
  const nextResetLabel = formatResetDate(usage.weekResetDate);

  const quotaStatusText = isTrial
    ? trialRemaining > 0
      ? `${trialRemaining} of ${TRIAL_CUSTOM_LESSON_LIMIT} trial custom lesson remaining`
      : 'Trial custom lesson used — upgrade to unlock 5/week'
    : `${weeklyRemaining} of ${PAID_WEEKLY_CUSTOM_LESSON_LIMIT} custom lessons remaining this week`;

  return {
    subscriptionTier,
    isTrial,
    isPaid,
    trialCustomLessonsUsed: usage.trialCustomLessonsUsed,
    weeklyCustomLessonsUsed: usage.weeklyCustomLessonsUsed,
    weekResetDate: usage.weekResetDate,
    nextResetLabel,
    remainingCustomLessons,
    maxCustomLessons,
    canGenerateCustomLesson,
    quotaStatusText,
    setSubscriptionTier,
    upgradeToPaid,
    switchToTrial,
    recordCustomLessonGenerated,
    resetSubscriptionAndUsage,
  };
}
