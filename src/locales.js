import { methods, objectives } from './catalog.js';
import text from './content/interface.json' with { type: 'json' };
import englishAbout from './content/about.json' with { type: 'json' };
import englishDemo from './content/demo.json' with { type: 'json' };
import swedishDemo from './content/sv/demo.json' with { type: 'json' };
import englishDiagrams from './content/diagrams.json' with { type: 'json' };
import swedishAbout from './content/sv/about.json' with { type: 'json' };
import swedishDiagrams from './content/sv/diagrams.json' with { type: 'json' };
import swedishMethods from './content/sv/methods.json' with { type: 'json' };
import swedishObjectives from './content/sv/objectives.json' with { type: 'json' };
import englishPrinciples from './content/principles.json' with { type: 'json' };
import swedishPrinciples from './content/sv/principles.json' with { type: 'json' };

const locales = {
  en: { language: 'en', text: text.en, methods, objectives, about: englishAbout, diagrams: englishDiagrams, demo: englishDemo, principles: englishPrinciples },
  sv: {
    language: 'sv',
    text: text.sv,
    methods: methods.map(method => ({ ...method, ...swedishMethods[method.id] })),
    objectives: objectives.map(objective => {
      const { title, description, reasons } = swedishObjectives[objective.id];
      return {
        ...objective, title, description,
        recommendations: objective.recommendations.map(entry => ({ ...entry, reason: reasons[entry.method] })),
      };
    }),
    about: { ...swedishAbout, author: { ...englishAbout.author, ...swedishAbout.author } },
    demo: swedishDemo,
    diagrams: swedishDiagrams,
    principles: {
      ...swedishPrinciples,
      articles: englishPrinciples.articles.map(article => ({
        ...article, ...swedishPrinciples.articles.find(translation => translation.id === article.id),
      })),
    },
  },
};

export function getLocale(language) {
  return language === 'sv' ? locales.sv : locales.en;
}

const storageKey = 'engineering-toolbox-language';

export function readLanguage() {
  try {
    return localStorage.getItem(storageKey) === 'sv' ? 'sv' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguage(language) {
  try {
    localStorage.setItem(storageKey, language);
  } catch {
    // Switching still works for the current page if storage is unavailable.
  }
}
