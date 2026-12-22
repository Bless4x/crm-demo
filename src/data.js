// Sample data for the Savanna Wealth Partners CRM demo.
// Everything here is fictional and generated in code with a seeded
// pseudo-random generator, so the dataset is identical on every load.
// Dates are anchored to "today" so the follow-ups and forecasts stay current.

import { addDays, startOfToday, toISO } from './utils.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const FIRM = 'Savanna Wealth Partners';

export const STAGES = [
  { id: 'lead', name: 'Lead', prob: 0.1, color: '#8792ab' },
  { id: 'qualified', name: 'Qualified', prob: 0.25, color: '#4f7cc9' },
  { id: 'proposal', name: 'Proposal', prob: 0.5, color: '#5b5fc7' },
  { id: 'negotiation', name: 'Negotiation', prob: 0.75, color: '#c9a54a' },
  { id: 'won', name: 'Won', prob: 1, color: '#1f8a4c' },
  { id: 'lost', name: 'Lost', prob: 0, color: '#c2410c' },
];

export const STAGE_BY_ID = Object.fromEntries(STAGES.map((s) => [s.id, s]));
export const OPEN_STAGES = ['lead', 'qualified', 'proposal', 'negotiation'];

export const PRODUCTS = ['Wealth Management', 'Real Estate', 'Investment Immigration', 'Family Office'];

export const PRODUCT_COLORS = {
  'Wealth Management': '#0f1b3d',
  'Real Estate': '#8a6a1c',
  'Investment Immigration': '#2f5d9e',
  'Family Office': '#6b3fa0',
};

export const OWNERS = [
  { id: 'wk', name: 'Wanjiru Kamau', initials: 'WK', color: '#0f1b3d' },
  { id: 'oo', name: 'Otieno Odhiambo', initials: 'OO', color: '#2f5d9e' },
  { id: 'aa', name: 'Achieng Atieno', initials: 'AA', color: '#8a6a1c' },
  { id: 'kr', name: 'Kiprop Rotich', initials: 'KR', color: '#1f7a6d' },
  { id: 'fh', name: 'Fatuma Hassan', initials: 'FH', color: '#6b3fa0' },
];

export const OWNER_BY_ID = Object.fromEntries(OWNERS.map((o) => [o.id, o]));

export const SEGMENTS = ['UHNWI', 'HNWI', 'Emerging Affluent'];
export const STATUSES = ['Active', 'Prospect', 'Dormant'];
export const ACTIVITY_TYPES = ['call', 'meeting', 'email'];
export const TASK_TYPES = ['Call', 'Meeting', 'Email', 'Admin'];
export const PRIORITIES = ['High', 'Medium', 'Low'];

const CLIENT_SEED = [
  ['James Mwangi', 'Individual', 'Nairobi'],
  ['Grace Wanjiku', 'Individual', 'Nairobi'],
  ['Peter Otieno', 'Individual', 'Kisumu'],
  ['Amina Abdalla', 'Individual', 'Mombasa'],
  ['David Kiprono', 'Individual', 'Eldoret'],
  ['Mercy Njeri', 'Individual', 'Nairobi'],
  ['Hassan Omar', 'Individual', 'Mombasa'],
  ['Lucy Akinyi', 'Individual', 'Kisumu'],
  ['Samuel Mutua', 'Individual', 'Nairobi'],
  ['Faith Chebet', 'Individual', 'Nakuru'],
  ['Brian Ochieng', 'Individual', 'Nairobi'],
  ['Esther Wambui', 'Individual', 'Nyeri'],
  ['Joseph Kariuki', 'Individual', 'Nairobi'],
  ['Zawadi Mwakio', 'Individual', 'Mombasa'],
  ['Daniel Kimani', 'Individual', 'Nairobi'],
  ['Naliaka Wekesa', 'Individual', 'Nakuru'],
  ['Ibrahim Noor', 'Individual', 'Nairobi'],
  ['Ruth Moraa', 'Individual', 'Kisumu'],
  ['George Onyango', 'Individual', 'Nairobi'],
  ['Catherine Muthoni', 'Individual', 'Nairobi'],
  ["The Ndung'u Family", 'Family', 'Nairobi'],
  ['Mwende Family Trust', 'Family', 'Nairobi'],
  ['The Shah Family', 'Family', 'Mombasa'],
  ['Kilele Holdings Ltd', 'Corporate', 'Nairobi'],
  ['Pwani Freight Ltd', 'Corporate', 'Mombasa'],
  ['Ziwani Agro Ltd', 'Corporate', 'Kisumu'],
  ['Rift Bloom Florals Ltd', 'Corporate', 'Nakuru'],
  ['Baraka Dental Group', 'Corporate', 'Nairobi'],
  ['Tausi Hospitality Group', 'Corporate', 'Mombasa'],
  ['Mlima Tech Ventures', 'Corporate', 'Nairobi'],
];

const PRODUCT_RANGES = {
  'Wealth Management': [3e6, 45e6],
  'Real Estate': [8e6, 95e6],
  'Investment Immigration': [18e6, 65e6],
  'Family Office': [60e6, 320e6],
};

const ACTIVITY_NOTES = {
  call: [
    'Quarterly portfolio check-in call. Client comfortable with current allocation.',
    'Discussed moving part of the fixed-deposit holdings into a balanced fund.',
    'Client asked about returns on Nairobi Securities Exchange equities vs. T-bills.',
    'Follow-up call on {product} proposal. Wants to review figures with spouse.',
    'Confirmed receipt of the KES 500,000 M-Pesa top-up to the money-market account.',
    'Short call to reschedule the meeting to next week due to travel.',
    'Client raised questions on fees; walked through the tiered fee schedule.',
  ],
  meeting: [
    'In-person review at the Westlands office. Agreed next steps on {product}.',
    'Site visit to off-plan units in Kilimani with the client and developer.',
    'Lunch meeting in Upper Hill: discussed succession planning and trust structures.',
    'Presented the {product} proposal; strong interest, requested a revised timeline.',
    'Family meeting to align on investment goals for the next 5 years.',
    'Virtual meeting with the client\'s accountant to reconcile statements.',
  ],
  email: [
    'Sent the monthly portfolio statement and market commentary.',
    'Shared the {product} brochure and FAQ document.',
    'Emailed KYC checklist: ID, KRA PIN certificate and proof of address.',
    'Sent a draft term sheet for review.',
    'Shared the investment immigration document checklist and timelines.',
    'Sent a thank-you note and meeting summary with action points.',
  ],
};

const TASK_TEMPLATES = [
  ['Call', 'Call to review quarterly portfolio statement'],
  ['Email', 'Send {product} proposal pack'],
  ['Admin', 'Chase outstanding KYC documents (KRA PIN, ID copy)'],
  ['Meeting', 'Prepare for review meeting at Westlands office'],
  ['Call', 'Confirm M-Pesa top-up of KES 250,000 to money-market fund'],
  ['Email', 'Share revised {product} term sheet'],
  ['Call', 'Check in after the property site visit'],
  ['Meeting', 'Family office onboarding workshop'],
  ['Admin', 'Update risk-profile questionnaire'],
  ['Email', 'Send market commentary and NSE outlook'],
  ['Call', 'Discuss fee schedule questions'],
  ['Meeting', 'Sign mandate and onboarding forms'],
];

function makeRng() {
  return mulberry32(20261222);
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function between(rng, min, max) {
  return min + rng() * (max - min);
}

function intBetween(rng, min, max) {
  return Math.floor(between(rng, min, max + 1));
}

function slugEmail(name, type) {
  const clean = name
    .replace(/^The\s+/i, '')
    .replace(/['’]/g, '')
    .toLowerCase();
  if (type === 'Individual') {
    const [first, last] = clean.split(' ');
    return `${first}.${last}@example.com`;
  }
  return `office@${clean.replace(/\s+(ltd|group|ventures|family|trust)$/g, '').replace(/\s+/g, '')}.example.co.ke`;
}

function phone(rng) {
  const p = () => String(intBetween(rng, 0, 999)).padStart(3, '0');
  return `+254 7${intBetween(rng, 0, 9)}${intBetween(rng, 0, 9)} ${p()} ${p()}`;
}

export function buildSeed() {
  const rng = makeRng();
  const today = startOfToday();
  const iso = (offset) => toISO(addDays(today, offset));

  // Clients
  const clients = CLIENT_SEED.map(([name, type, city], i) => {
    const r = rng();
    const segment = type === 'Family' ? (r < 0.7 ? 'UHNWI' : 'HNWI') : r < 0.2 ? 'UHNWI' : r < 0.7 ? 'HNWI' : 'Emerging Affluent';
    const aumRange = segment === 'UHNWI' ? [350e6, 1.8e9] : segment === 'HNWI' ? [60e6, 340e6] : [8e6, 55e6];
    const s = rng();
    const status = s < 0.7 ? 'Active' : s < 0.9 ? 'Prospect' : 'Dormant';
    const aum = status === 'Prospect' ? 0 : Math.round(between(rng, aumRange[0], aumRange[1]) / 1e5) * 1e5;
    return {
      id: `c${i + 1}`,
      name,
      type,
      city,
      segment,
      status,
      aum,
      owner: OWNERS[i % OWNERS.length].id,
      phone: phone(rng),
      email: slugEmail(name, type),
      since: iso(-intBetween(rng, 20, 1900)),
      risk: pick(rng, ['Conservative', 'Balanced', 'Growth', 'Aggressive']),
      source: pick(rng, ['Referral', 'Event', 'Website', 'LinkedIn', 'Existing client']),
    };
  });

  // Deals: fixed stage mix, shuffled deterministically
  const stageMix = [
    ...Array(8).fill('lead'),
    ...Array(8).fill('qualified'),
    ...Array(7).fill('proposal'),
    ...Array(6).fill('negotiation'),
    ...Array(7).fill('won'),
    ...Array(4).fill('lost'),
  ];
  for (let i = stageMix.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [stageMix[i], stageMix[j]] = [stageMix[j], stageMix[i]];
  }

  const dayOfMonth = today.getDate();
  let wonThisMonthCount = 0;
  const deals = stageMix.map((stage, i) => {
    const pr = rng();
    const product = pr < 0.38 ? PRODUCTS[0] : pr < 0.68 ? PRODUCTS[1] : pr < 0.88 ? PRODUCTS[2] : PRODUCTS[3];
    const [lo, hi] = PRODUCT_RANGES[product];
    const value = Math.round(between(rng, lo, hi) / 5e4) * 5e4;
    const client = clients[intBetween(rng, 0, clients.length - 1)];
    let closeDate;
    let closedOn = null;
    if (stage === 'won' || stage === 'lost') {
      let off;
      if (stage === 'won' && wonThisMonthCount < 3) {
        wonThisMonthCount += 1;
        off = -intBetween(rng, 0, Math.max(0, dayOfMonth - 1));
      } else {
        off = -intBetween(rng, dayOfMonth + 2, dayOfMonth + 120);
      }
      closedOn = iso(off);
      closeDate = closedOn;
    } else {
      const late = rng() < 0.1;
      closeDate = iso(late ? -intBetween(rng, 1, 6) : intBetween(rng, 4, 110));
    }
    return {
      id: `d${i + 1}`,
      clientId: client.id,
      product,
      value,
      stage,
      owner: rng() < 0.75 ? client.owner : pick(rng, OWNERS).id,
      closeDate,
      closedOn,
      createdOn: iso(-intBetween(rng, 25, 200)),
    };
  });

  // Activities
  const activities = [];
  clients.forEach((c) => {
    const n = intBetween(rng, 3, 7);
    const clientDeals = deals.filter((d) => d.clientId === c.id);
    for (let k = 0; k < n; k += 1) {
      const type = pick(rng, ACTIVITY_TYPES);
      const product = clientDeals.length ? pick(rng, clientDeals).product : pick(rng, PRODUCTS);
      activities.push({
        id: `a-${c.id}-${k}`,
        clientId: c.id,
        type,
        date: iso(-intBetween(rng, 1, 150)),
        note: pick(rng, ACTIVITY_NOTES[type]).replace('{product}', product),
        by: rng() < 0.8 ? c.owner : pick(rng, OWNERS).id,
      });
    }
  });

  // Follow-up tasks: a spread of overdue, today, upcoming and completed
  const dueOffsets = [-6, -4, -3, -2, -1, 0, 0, 0, 0, 0, 1, 1, 2, 3, 3, 4, 5, 6, 8, 9, 11, 14, -8, -10];
  const tasks = dueOffsets.map((off, i) => {
    const client = clients[(i * 7 + 3) % clients.length];
    const [type, title] = TASK_TEMPLATES[i % TASK_TEMPLATES.length];
    const clientDeals = deals.filter((d) => d.clientId === client.id);
    const product = clientDeals.length ? clientDeals[0].product : pick(rng, PRODUCTS);
    const done = i >= 22;
    return {
      id: `t${i + 1}`,
      clientId: client.id,
      title: title.replace('{product}', product),
      type,
      due: iso(off),
      owner: client.owner,
      priority: off <= 0 ? pick(rng, ['High', 'High', 'Medium']) : pick(rng, PRIORITIES),
      done,
      doneOn: done ? iso(off + 1) : null,
    };
  });

  // Monthly closed-won revenue: forecast vs actual for the last 5 months.
  // The current month's actual is computed live from deals marked Won.
  const monthly = [];
  for (let m = 5; m >= 0; m -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth() - m, 1);
    const forecast = Math.round(between(rng, 85e6, 150e6) / 1e6) * 1e6;
    const actual = m === 0 ? null : Math.round((forecast * between(rng, 0.72, 1.18)) / 1e6) * 1e6;
    monthly.push({
      key: toISO(d).slice(0, 7),
      label: d.toLocaleDateString('en-US', { month: 'short' }),
      forecast,
      actual,
      current: m === 0,
    });
  }

  return { clients, deals, activities, tasks, monthly };
}
