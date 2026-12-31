import copy from './site-copy.json';

export const projectCategories = copy.categories;

export const projectCategoryIds = [
  'retrieval-and-sequences',
  'visual-localization',
  'image-and-video',
] as const satisfies readonly (keyof typeof projectCategories)[];
