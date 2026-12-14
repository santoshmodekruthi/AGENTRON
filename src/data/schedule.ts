export interface ScheduleMilestone {
  id: string;
  step: string;
  title: string;
  timeSlot: string;
  phaseLabel: string;
  description: string;
  accent: string;
}

/**
 * Editable schedule milestones.
 * Exact clock timings are intentionally marked as configurable placeholders until confirmed.
 */
export const SCHEDULE_MILESTONES: ScheduleMilestone[] = [
  {
    id: 'checkin',
    step: '01',
    title: 'Registration & Team Check-In',
    timeSlot: 'Time Slot: TBD (Pre-Launch)',
    phaseLabel: 'PHASE 01 • ONBOARDING',
    description: 'Squad verification, credential issuance, workspace allocation, and command center briefing.',
    accent: '#00BFFF',
  },
  {
    id: 'opening',
    step: '02',
    title: 'Opening Ceremony',
    timeSlot: 'Time Slot: TBD (Day 1)',
    phaseLabel: 'PHASE 02 • IGNITION',
    description: 'Welcome address by Vignan’s Institute of Information Technology leadership and Dept. of CSE (AI).',
    accent: '#00E5FF',
  },
  {
    id: 'problem-release',
    step: '03',
    title: 'Problem Statement Announcement',
    timeSlot: 'Time Slot: TBD (Day 1)',
    phaseLabel: 'PHASE 03 • BRIEFING',
    description: 'Release of track briefs, evaluation rubrics, and autonomous agent architecture guidelines.',
    accent: '#A855F7',
  },
  {
    id: 'hackathon-start',
    step: '04',
    title: 'Hackathon Begins',
    timeSlot: 'Time Slot: TBD (December 29th)',
    phaseLabel: 'PHASE 04 • SPRINT ZERO',
    description: 'The 24-hour build clock activates. Squads initiate architecture, tooling, and prototype loops.',
    accent: '#39FF14',
  },
  {
    id: 'mentoring',
    step: '05',
    title: 'Mentoring Sessions',
    timeSlot: 'Time Slot: TBD (Mid-Sprint)',
    phaseLabel: 'PHASE 05 • CALIBRATION',
    description: 'One-on-one architecture reviews with AI practitioners, faculty advisors, and technical mentors.',
    accent: '#FFC400',
  },
  {
    id: 'progress-review',
    step: '06',
    title: 'Progress Review',
    timeSlot: 'Time Slot: TBD (Checkpoint)',
    phaseLabel: 'PHASE 06 • TELEMETRY CHECK',
    description: 'Mid-hackathon milestone validation covering system feasibility, safety alignment, and demo readiness.',
    accent: '#00BFFF',
  },
  {
    id: 'final-submission',
    step: '07',
    title: 'Final Submission',
    timeSlot: 'Time Slot: TBD (24H Mark)',
    phaseLabel: 'PHASE 07 • CODE FREEZE',
    description: 'Repository lock, deployment verification, architecture dossier upload, and pitch deck submission.',
    accent: '#FF1744',
  },
  {
    id: 'demos',
    step: '08',
    title: 'Project Demonstrations',
    timeSlot: 'Time Slot: TBD (Day 2)',
    phaseLabel: 'PHASE 08 • LIVE SHOWCASE',
    description: 'Live autonomous system demonstrations before technical panels and domain evaluators.',
    accent: '#00E5FF',
  },
  {
    id: 'judging',
    step: '09',
    title: 'Judging & Evaluation',
    timeSlot: 'Time Slot: TBD (Day 2)',
    phaseLabel: 'PHASE 09 • DELIBERATION',
    description: 'Scoring across technical depth, agentic autonomy, reliability, user impact, and innovation.',
    accent: '#A855F7',
  },
  {
    id: 'prizes',
    step: '10',
    title: 'Prize Distribution',
    timeSlot: 'Time Slot: TBD (Closing)',
    phaseLabel: 'PHASE 10 • COMMENDATION',
    description: 'Recognition of top squads, track honors, certificate awards, and closing address.',
    accent: '#FFC400',
  },
];
