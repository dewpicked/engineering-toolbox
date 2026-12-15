import englishStory from '../content/sarah.json' with { type: 'json' };
import swedishStory from '../content/sv/sarah.json' with { type: 'json' };

export function getSarahStory(language) {
  return language === 'sv' ? swedishStory : englishStory;
}
