import { FocusAreaOption } from '../types/wellness';

export interface Affirmation {
  id: string;
  text: string;
  theme: string;
}

export const FOCUS_AREAS: FocusAreaOption[] = [
  {
    id: 'overthinking',
    title: 'Overthinking & OCD loops',
    subtitle: 'Sit with uncertainty and step out of mental checking',
  },
  {
    id: 'focus',
    title: 'Procrastination & ADHD focus',
    subtitle: 'Lower friction to start tasks without self-criticism',
  },
  {
    id: 'stress',
    title: 'Stress & anxiety',
    subtitle: 'Slow your nervous system and respond with steadiness',
  },
  {
    id: 'perfectionism',
    title: 'Perfectionism',
    subtitle: 'Replace all-or-nothing rules with good-enough progress',
  },
  {
    id: 'boundaries',
    title: 'Boundaries & relationships',
    subtitle: 'Communicate limits calmly without guilt or over-explaining',
  },
];

export const AFFIRMATIONS: Affirmation[] = [
  { id: 'aff-01', text: 'Not every urgent thought deserves an immediate response.', theme: 'Uncertainty' },
  { id: 'aff-02', text: 'A small, imperfect step finished today teaches my brain more than a flawless plan.', theme: 'Action' },
  { id: 'aff-03', text: 'Discomfort is a signal passing through, not proof that something is wrong.', theme: 'Regulation' },
  { id: 'aff-04', text: 'I can leave a question unanswered for the next ten minutes and still be safe.', theme: 'Uncertainty' },
  { id: 'aff-05', text: 'Rest is maintenance, not a reward I have to earn through exhaustion.', theme: 'Pace' },
  { id: 'aff-06', text: 'My worth does not rise and fall with one productive afternoon or one off day.', theme: 'Self-Worth' },
  { id: 'aff-07', text: 'Notice the story my mind is offering without treating it as a court verdict.', theme: 'Perspective' },
  { id: 'aff-08', text: 'Starting messy is still starting.', theme: 'Action' },
  { id: 'aff-09', text: 'I am allowed to be disappointed about someone’s reaction without abandoning my boundary.', theme: 'Boundaries' },
  { id: 'aff-10', text: 'Clarity usually arrives after I begin, not before.', theme: 'Focus' },
  { id: 'aff-11', text: 'I do not need to solve next month’s worries with today’s tired mind.', theme: 'Pace' },
  { id: 'aff-12', text: 'Feeling anxious does not mean I am failing at calm.', theme: 'Regulation' },
  { id: 'aff-13', text: 'One honest sentence is better than rehearsing ten perfect ones.', theme: 'Boundaries' },
  { id: 'aff-14', text: 'I can pause between the urge and the action.', theme: 'Mindfulness' },
  { id: 'aff-15', text: 'Good enough today preserves energy for what matters tomorrow.', theme: 'Perfectionism' },
  { id: 'aff-16', text: 'My brain tries to keep me safe by predicting worst cases; I can thank it and look at the facts.', theme: 'Perspective' },
  { id: 'aff-17', text: 'Changing my mind when I have new information is steadiness, not weakness.', theme: 'Self-Worth' },
  { id: 'aff-18', text: 'Slow breathing gives my body permission to downgrade the alarm.', theme: 'Regulation' },
  { id: 'aff-19', text: 'I do not owe instant replies to every message that arrives on my phone.', theme: 'Boundaries' },
  { id: 'aff-20', text: 'Two minutes of focus builds momentum that willpower alone rarely creates.', theme: 'Focus' },
  { id: 'aff-21', text: 'An intrusive thought is mental noise, not a statement of who I am.', theme: 'Uncertainty' },
  { id: 'aff-22', text: 'I can care deeply about doing well while letting go of doing it flawlessly.', theme: 'Perfectionism' },
  { id: 'aff-23', text: 'Naming a feeling gently lowers its volume.', theme: 'Mindfulness' },
  { id: 'aff-24', text: 'What I do repeatedly when things feel hard shapes me more than my best days.', theme: 'Action' },
  { id: 'aff-25', text: 'Others are allowed to misunderstand me while I stay clear and kind.', theme: 'Boundaries' },
  { id: 'aff-26', text: 'There is room in this day for one priority and several imperfect moments.', theme: 'Pace' },
  { id: 'aff-27', text: 'Seeking certainty rarely ends anxiety; practicing tolerance shrinks it.', theme: 'Uncertainty' },
  { id: 'aff-28', text: 'I can treat myself like a thoughtful colleague instead of a harsh supervisor.', theme: 'Self-Worth' },
  { id: 'aff-29', text: 'Forgetting a step does not erase the progress I already built.', theme: 'Focus' },
  { id: 'aff-30', text: 'A pause is not procrastination when I use it to reset my attention.', theme: 'Pace' },
  { id: 'aff-31', text: 'I can handle the discomfort of saying no for five minutes better than the resentment of saying yes for weeks.', theme: 'Boundaries' },
  { id: 'aff-32', text: 'My attention is finite; choosing where it goes is a quiet form of care.', theme: 'Focus' },
  { id: 'aff-33', text: 'When a task feels huge, shrink the first step until it feels almost trivial.', theme: 'Action' },
  { id: 'aff-34', text: 'I do not have to feel completely ready to act with steadiness.', theme: 'Perspective' },
  { id: 'aff-35', text: 'Letting a mistake stay ordinary keeps me learning instead of spiraling.', theme: 'Perfectionism' },
  { id: 'aff-36', text: 'This hour is allowed to be quiet and uncomplicated.', theme: 'Mindfulness' },
];
