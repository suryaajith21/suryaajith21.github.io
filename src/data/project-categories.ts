export const projectCategories = {
  'retrieval-and-sequences': 'Retrieval and sequence modeling',
  'visual-localization': 'Visual localization',
  'image-and-video': 'Image and video analysis',
} as const;

export const projectCategoryIds = [
  'retrieval-and-sequences',
  'visual-localization',
  'image-and-video',
] as const satisfies readonly (keyof typeof projectCategories)[];
