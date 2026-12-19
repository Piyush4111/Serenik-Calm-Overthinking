export interface CrisisLine {
  region: string;
  name: string;
  contact: string;
  note: string;
  href: string;
}

export const CRISIS_HELPLINES: CrisisLine[] = [
  {
    region: 'US & Canada',
    name: '988 Suicide & Crisis Lifeline',
    contact: 'Call or text 988',
    note: 'Free, confidential, available 24/7 in English and Spanish.',
    href: 'tel:988',
  },
  {
    region: 'United Kingdom',
    name: 'NHS 111 Mental Health',
    contact: 'Call 111',
    note: 'Press 2 for urgent mental health support. Samaritans: 116 123.',
    href: 'tel:111',
  },
  {
    region: 'India',
    name: 'Tele-MANAS',
    contact: 'Call 14416',
    note: 'Free 24/7 national tele-mental health support (also 1-800-891-4416).',
    href: 'tel:14416',
  },
  {
    region: 'Australia',
    name: 'Lifeline Australia',
    contact: 'Call 13 11 14',
    note: '24/7 crisis support and suicide prevention.',
    href: 'tel:131114',
  },
  {
    region: 'European Union',
    name: 'Emergency Services',
    contact: 'Call 112',
    note: 'Immediate emergency response across EU member countries.',
    href: 'tel:112',
  },
];

export const INTERNATIONAL_DIRECTORIES = [
  {
    name: 'Find A Helpline (Global Directory)',
    url: 'https://findahelpline.com/',
    description: 'Search free, confidential support in 130+ countries.',
  },
  {
    name: 'Befrienders Worldwide',
    url: 'https://www.befrienders.org/',
    description: 'International emotional support centers and listening lines.',
  },
];

export const MEDICAL_DISCLAIMER_TEXT =
  'Serenik is an educational self-reflection and wellness tool—not a medical device, diagnostic service, or substitute for licensed clinical therapy. If you are experiencing a mental health crisis or thoughts of self-harm, please contact emergency services or a local crisis helpline immediately.';
