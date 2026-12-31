import copy from './site-copy.json';

export const { profile, publication, experience } = copy;

export const education = [
  {
    institution: profile.currentStudy.fullInstitution,
    degree: profile.currentStudy.degree,
    period: `${profile.currentStudy.start} – ${profile.currentStudy.graduation}`,
  },
  ...copy.education,
];
