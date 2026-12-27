export const profile = {
  name: 'Rishi Ajith',
  introduction: 'I build and evaluate machine learning systems for hybrid retrieval, symbolic sequence modeling, and visual speech recognition. I’m seeking ML/AI engineering internships and research roles.',
  currentStudy: {
    fullInstitution: 'New York University · Tandon School of Engineering',
    degree: 'MS in Computer Science',
    start: 'Sep 2025',
    graduation: 'May 2027 (expected)',
  },
  description: 'Rishi Ajith is an MS Computer Science student at NYU Tandon working on machine learning, information retrieval, and sequence modeling.',
  location: 'Brooklyn, NY',
  email: 'suryaajith21@gmail.com',
  links: [
    { label: 'Résumé', href: '/resume.pdf', detail: 'PDF' },
    { label: 'GitHub', href: 'https://github.com/suryaajith21' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/rishiajith21' },
  ],
};

export const publication = {
  title: 'A comprehensive review of use cases, misuses, and potential mitigation techniques in generative artificial intelligence',
  authors: ['Kalp Patel', 'Rishi Ajith', 'Surendrabikram Thapa', 'Surabhi Adhikari', 'M. Tanveer', 'Usman Naseem'],
  journal: 'Neural Networks',
  citation: 'Vol. 202 · Article 109073 · 2026',
  url: 'https://doi.org/10.1016/j.neunet.2026.109073',
};

export const research = {
  institution: 'Macquarie University',
  role: 'Research Assistant',
  period: 'May 2024 – Aug 2025',
  description: 'I reviewed more than 300 papers and co-authored a survey that compares generative AI techniques, applications, risks, and mitigation strategies in a single framework.',
};

interface ExperienceEntry {
  institution: string;
  role: string;
  period: string;
  description: string;
  project?: string;
}

export const experience: ExperienceEntry[] = [
  {
    institution: 'Phonato Studios',
    role: 'Data Science Intern',
    period: 'Jun – Dec 2024',
    description: 'Built Python analytics for game metrics, analyzed advertising across at least five countries, and trained a churn model from 90 days of player session logs.',
    project: 'player-churn-model',
  },
  {
    institution: 'National University of Singapore',
    role: 'Data Analytics Intern',
    period: 'Jun – Dec 2023',
    description: 'Built a LipNet model for video-to-text transcription and deployed a real-time inference pipeline with OpenCV.',
    project: 'real-time-lip-reading',
  },
];

export const education = [
  {
    institution: profile.currentStudy.fullInstitution,
    degree: profile.currentStudy.degree,
    period: `${profile.currentStudy.start} – ${profile.currentStudy.graduation}`,
  },
  {
    institution: 'Vellore Institute of Technology',
    degree: 'BTech in Computer Science and Engineering',
    period: 'Sep 2020 – Jun 2024',
  },
];
