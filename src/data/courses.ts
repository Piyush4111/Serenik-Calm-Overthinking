import { GuidedCourse } from '../types/wellness';

export const GUIDED_COURSES: GuidedCourse[] = [
  {
    id: 'overthinking-uncertainty',
    title: 'Breaking the Overthinking & Uncertainty Loop',
    shortTitle: 'Overthinking Loop',
    category: 'ERP & CBT Basics',
    subtitle: 'Learn why reassurance feeds doubt and practice steadier responses to anxious thoughts.',
    estimatedMinutes: 18,
    lessons: [
      {
        id: 'ou-1',
        title: 'Why your brain treats doubt like danger',
        readTimeMinutes: 3,
        summary:
          'When uncertainty shows up, the threat system sends a loud signal to “figure this out right now.” Checking, googling, or replaying the moment lowers anxiety briefly—which accidentally teaches your brain that the thought really was dangerous.',
        keyTakeaway: 'Short-term relief keeps the worry loop alive; gentle pauses break the habit.',
        example:
          'After sending an important email, Sam re-reads it six times looking for typos. Relief lasts ten minutes, then a new doubt pops up: “What if my tone sounded blunt?”',
        exercise: {
          type: 'text',
          prompt: 'Name one thought loop you noticed this week and what “checking” action usually follows it.',
          placeholder: 'e.g., After a meeting I replay what I said and ask a coworker if it sounded okay...',
        },
      },
      {
        id: 'ou-2',
        title: 'Label the thought, not the verdict',
        readTimeMinutes: 3,
        summary:
          'In CBT, cognitive defusion separates you from the stream of mental chatter. Adding five words—“I notice the thought that…”—creates a small pocket of distance so you can choose your next move.',
        keyTakeaway: 'A loud thought is still just a thought, not a fact or command.',
        example:
          'Instead of “I ruined that conversation,” Maya tries: “I’m having the thought that I ruined that conversation.” Her shoulders drop enough to get back to work.',
        exercise: {
          type: 'text',
          prompt: 'Rewrite one sticky worry below starting with “I notice the thought that…”',
          placeholder: 'I notice the thought that...',
        },
      },
      {
        id: 'ou-3',
        title: 'Delaying reassurance by five minutes',
        readTimeMinutes: 4,
        summary:
          'A core ERP-inspired skill is response delay. Instead of forbidding yourself from checking forever, you simply add a calm 5- or 10-minute buffer. Often the emotional peak drops naturally before the timer ends.',
        keyTakeaway: 'You do not have to win an argument with anxiety—just wait out the crest of the wave.',
        example:
          'When Priya feels the urge to search a symptom online, she starts a 10-minute timer, drinks a glass of water, and returns to her book. Halfway through, the urgency fades.',
        exercise: {
          type: 'checklist',
          prompt: 'Practice steps for your next urge to check or ruminate:',
          steps: [
            'Name the urge quietly (“I want certainty right now”).',
            'Delay the checking action for at least 5 minutes.',
            'Drop your shoulders and stay in the physical room around you.',
          ],
        },
      },
      {
        id: 'ou-4',
        title: 'Practicing “maybe, maybe not”',
        readTimeMinutes: 4,
        summary:
          'Arguing with worst-case scenarios keeps debate mode running. Neutral uncertainty phrases—like “Maybe that will happen, maybe it won’t”—politely close the courtroom without forcing fake positivity.',
        keyTakeaway: 'Neutral acceptance quiets loops faster than forced reassurance.',
        example:
          'Instead of promising himself “Everything is 100% fine,” Leo answers the worry with: “I can’t guarantee that today, and I can handle whatever shows up.”',
        exercise: {
          type: 'text',
          prompt: 'Write one grounded “maybe / maybe not” sentence you could use for a current uncertainty.',
          placeholder: 'e.g., Maybe this project hits a snag, maybe it goes smoothly—I can respond step by step.',
        },
      },
      {
        id: 'ou-5',
        title: 'Choosing a small next value-aligned action',
        readTimeMinutes: 4,
        summary:
          'Recovery from overthinking isn’t about emptying your mind—it’s about acting on what matters even while a quiet worry rides in the passenger seat.',
        keyTakeaway: 'Let the worry ride along while you steer toward something real.',
        example:
          'David still feels slightly unsure about tomorrow’s presentation, yet closes his laptop at 7 PM to cook dinner and call his sister.',
        exercise: {
          type: 'checklist',
          prompt: 'Pick one anchor action to carry into tomorrow:',
          steps: [
            'Set a realistic worry stop-time before bed (e.g., 10 minutes of writing).',
            'Respond to one minor uncertainty without seeking extra reassurance.',
            'Celebrate showing up calmly, even if the doubt lingered.',
          ],
        },
      },
    ],
  },
  {
    id: 'procrastination-paralysis',
    title: 'Overcoming Procrastination & Task Paralysis',
    shortTitle: 'Task Paralysis',
    category: 'Focus & Habits',
    subtitle: 'Understand emotional avoidance and lower the activation energy needed to begin.',
    estimatedMinutes: 14,
    lessons: [
      {
        id: 'pp-1',
        title: 'Procrastination is mood repair, not laziness',
        readTimeMinutes: 3,
        summary:
          'We rarely avoid tasks because we lack discipline. More often, our brain avoids the subtle discomfort of ambiguity, boredom, or fear of doing it poorly.',
        keyTakeaway: 'Name the feeling guarding the task—frustration, confusion, or pressure.',
        example:
          'Jordan puts off filing receipts for two weeks. Looking closer, it isn’t laziness—it’s frustration over not remembering the login password.',
        exercise: {
          type: 'text',
          prompt: 'Think of one task you have been putting off. What uncomfortable feeling shows up when you picture starting it?',
          placeholder: 'e.g., I feel unsure how to format the first page and worry it will look sloppy...',
        },
      },
      {
        id: 'pp-2',
        title: 'Shrink the opening move to two minutes',
        readTimeMinutes: 3,
        summary:
          '“Finish the report” triggers overwhelm because it is a mountain. “Open the document and write three rough bullet points” is a pebble your brain can step onto immediately.',
        keyTakeaway: 'Always separate starting from finishing.',
        example:
          'Instead of “clean the whole apartment,” Elena sets a goal to clear only the corner of the kitchen counter while the kettle boils.',
        exercise: {
          type: 'text',
          prompt: 'Shrink one intimidating task down to a concrete 2-minute opening move.',
          placeholder: 'My 2-minute opening move is...',
        },
      },
      {
        id: 'pp-3',
        title: 'Use a forgiving “ugly first draft”',
        readTimeMinutes: 4,
        summary:
          'Waiting to feel inspired usually keeps you frozen. Giving yourself permission to produce a deliberately rough first version removes the pressure that stalls focus.',
        keyTakeaway: 'Editing an imperfect draft is ten times easier than editing a blank page.',
        example:
          'Amir tells himself he can write the worst possible draft of an email in three minutes—and never has to send it until he reviews it.',
        exercise: {
          type: 'checklist',
          prompt: 'Check off your draft reset:',
          steps: [
            'Put your phone in another room or face-down for 10 minutes.',
            'Write the messiest, most literal version of the task without polishing.',
            'Pause briefly once the draft exists—you already broke the seal.',
          ],
        },
      },
      {
        id: 'pp-4',
        title: 'Drop the shame hangover',
        readTimeMinutes: 4,
        summary:
          'Self-criticism after procrastinating increases stress, which ironically makes starting the next day even harder. Calm accountability works much better than guilt.',
        keyTakeaway: 'Resetting kindly speeds up tomorrow’s momentum.',
        example:
          'Instead of spiraling at 9 PM about wasted hours, Tessa writes one line: “Today ran away from me. Tomorrow at 9:30 I’ll start with the draft outline.”',
        exercise: {
          type: 'text',
          prompt: 'Write a neutral, matter-of-fact restart sentence you can use after an unfocused afternoon.',
          placeholder: 'e.g., That block didn’t go to plan. Next I’ll spend 10 minutes on...',
        },
      },
    ],
  },
  {
    id: 'letting-go-perfectionism',
    title: 'Letting Go of Perfectionism',
    shortTitle: 'Perfectionism',
    category: 'Self-Standards',
    subtitle: 'Build sustainable high standards without all-or-nothing rules or burnout.',
    estimatedMinutes: 14,
    lessons: [
      {
        id: 'lp-1',
        title: 'Healthy care vs. rigid perfectionism',
        readTimeMinutes: 3,
        summary:
          'Healthy standards feel energizing and flexible. Perfectionism feels fragile—it insists that anything less than flawless is unacceptable, tying your self-respect to the outcome.',
        keyTakeaway: 'Notice whether your standard invites curiosity or dread.',
        example:
          'Preparing a dinner for friends, Owen catches himself remaking the sauce a third time while growing tense—instead of enjoying the evening.',
        exercise: {
          type: 'text',
          prompt: 'Where in your week does “caring well” start tipping into tension or over-polishing?',
          placeholder: 'e.g., Rewriting short messages three times before hitting send...',
        },
      },
      {
        id: 'lp-2',
        title: 'Spot the all-or-nothing trap',
        readTimeMinutes: 3,
        summary:
          'All-or-nothing thinking deletes the middle 80% of life. A 15-minute walk still counts, even if you planned 45. Progress lives in the gray zone.',
        keyTakeaway: 'Partially done beats perfectly postponed.',
        example:
          'When Nadia misses her morning workout, she used to abandon the whole week. Now she simply stretches for ten minutes after lunch.',
        exercise: {
          type: 'text',
          prompt: 'Take one “all-or-nothing” rule you hold and write its realistic middle ground.',
          placeholder: 'Instead of all or nothing, good enough looks like...',
        },
      },
      {
        id: 'lp-3',
        title: 'Run a safe “80% experiment”',
        readTimeMinutes: 4,
        summary:
          'Perfectionism predicts disaster if you ease up. Test that prediction gently on a low-stakes task: deliver solid 80% effort and observe whether anything actually goes wrong.',
        keyTakeaway: 'Real-world evidence softens rigid fears faster than reasoning alone.',
        example:
          'Rachel sends a team update after one clear proofread instead of four. Everyone appreciates the promptness and no one notices the minor phrasing choice.',
        exercise: {
          type: 'checklist',
          prompt: 'Plan one low-stakes 80% experiment:',
          steps: [
            'Pick one routine task where extra polishing adds minimal real value.',
            'Cap your editing or prep time at half your usual amount.',
            'Notice afterwards whether the actual outcome was completely fine.',
          ],
        },
      },
      {
        id: 'lp-4',
        title: 'Speak like a steady mentor',
        readTimeMinutes: 4,
        summary:
          'Ask yourself: would I speak this bluntly to a close friend who made the exact same mistake? Switching to grounded, respectful self-talk builds resilience without lowering ambition.',
        keyTakeaway: 'Kind precision corrects course; harsh criticism freezes it.',
        example:
          'After forgetting one bullet point on a slide, Ben shifts from “I’m careless” to “I missed one item under tight time; I’ll add a quick checklist next time.”',
        exercise: {
          type: 'text',
          prompt: 'Write a recent self-critical thought, then rewrite it in the tone of a fair, steady mentor.',
          placeholder: 'Balanced mentor response...',
        },
      },
    ],
  },
  {
    id: 'calm-firm-boundaries',
    title: 'Setting Calm, Firm Boundaries',
    shortTitle: 'Calm Boundaries',
    category: 'Relationships',
    subtitle: 'Protect your time and energy with simple, kind sentences—without guilt spirals.',
    estimatedMinutes: 15,
    lessons: [
      {
        id: 'cb-1',
        title: 'Boundaries are requests about you, not demands on others',
        readTimeMinutes: 3,
        summary:
          'A clear boundary states what you will do or are available for—it does not try to force someone else to agree or change their mood.',
        keyTakeaway: 'Short and clear feels kinder in the long run than vague resentment.',
        example:
          'Instead of hinting that she is exhausted, Claire says: “I’m heading offline at 8 PM tonight, and I’ll catch up with you tomorrow.”',
        exercise: {
          type: 'text',
          prompt: 'Recall one moment this week where you felt stretched thin. What simple boundary would have protected your energy?',
          placeholder: 'e.g., Telling my team I can review the draft Thursday morning rather than tonight...',
        },
      },
      {
        id: 'ou-b2',
        title: 'Skip the over-explaining trap',
        readTimeMinutes: 4,
        summary:
          'Long excuses often invite negotiation and signal guilt. You can be genuinely warm while offering one brief, honest reason—or simply stating your availability.',
        keyTakeaway: 'Warmth plus brevity is stronger than a paragraph of apologies.',
        example:
          '“Thanks for thinking of me! I’m keeping my weekend quiet, so I’ll pass this time—hope you all have a great night.”',
        exercise: {
          type: 'text',
          prompt: 'Draft a warm 1–2 sentence “no” you can save for the next time your schedule is full.',
          placeholder: 'Warm, concise boundary script...',
        },
      },
      {
        id: 'cb-3',
        title: 'Let mild disappointment be okay',
        readTimeMinutes: 4,
        summary:
          'When you say no, the other person may feel briefly disappointed—and that does not mean you did something cruel. Two adults can handle small moments of mismatch.',
        keyTakeaway: 'Discomfort after a boundary is normal growing pain, not a mistake.',
        example:
          'When her manager looks mildly surprised that she can’t take on an extra project, Elena pauses calmly and lets the moment settle without retracting her no.',
        exercise: {
          type: 'checklist',
          prompt: 'Prepare for the post-boundary wobble:',
          steps: [
            'Expect a brief spike of guilt—treat it as habit, not evidence.',
            'Resist sending a follow-up text apologizing again.',
            'Remind yourself: honesty protects the relationship from quiet resentment.',
          ],
        },
      },
      {
        id: 'cb-4',
        title: 'Build your boundary bank with small reps',
        readTimeMinutes: 4,
        summary:
          'Just like physical strength, boundary comfort grows in low-stakes moments first—waiting an hour before replying to a non-urgent chat or stating where you prefer to eat.',
        keyTakeaway: 'Small daily honesty prepares you for big conversations.',
        example:
          'Marcus practices silencing non-urgent notifications after 9 PM for a week, noticing how much calmer his mornings start.',
        exercise: {
          type: 'checklist',
          prompt: 'Pick one tiny practice rep for this week:',
          steps: [
            'Wait before giving an immediate yes (“Let me check my calendar and get back to you”).',
            'State one small preference clearly without softening it away.',
            'Notice how steady it feels afterward.',
          ],
        },
      },
    ],
  },
];
