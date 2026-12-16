import methods from './content/methods.json' with { type: 'json' };
import objectives from './content/objectives.json' with { type: 'json' };
import principles from './content/principles.json' with { type: 'json' };

import aliases from './content/search-aliases.json' with { type: 'json' };
import swedish from './content/sv/methods.json' with { type: 'json' };

const searchNames = new Map(methods.map(({ id, title }) => [
  id, [title, swedish[id].title, ...(aliases[id] ?? [])].map(name => name.toLowerCase()),
]));

export { methods, objectives };
export const categories = [...new Set(methods.map(method => method.category))];

export function searchMethods(query, category = '', entries = methods, categoryLabels = {}) {
  const phrase = query.trim().toLowerCase();
  const candidates = entries.filter(method => !category || category === method.category);
  if (!phrase) return candidates;
  const terms = phrase.split(/\s+/);
  const matches = [];
  for (const method of candidates) {
    const names = searchNames.get(method.id) ?? [];
    const searchable = [...names, method.title, method.category, categoryLabels[method.category], method.purpose, method.when, method.example].join(' ').toLowerCase();
    if (terms.every(term => searchable.includes(term))) {
      const rank = names.includes(phrase) ? 2 : Number(names.some(name => name.includes(phrase)));
      matches.push({ method, rank });
    }
  }
  return matches.sort((a, b) => b.rank - a.rank).map(match => match.method);
}

export function resolveRoute(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return { page: 'home', title: 'Engineering Toolbox' };
  if (path === sarahUrl() || path === '/sara') return { page: 'sarah', title: 'The Adventures of Set-Based Sarah' };
  if (path === pamUrl()) return { page: 'pam', title: 'The Adventures of Project Manager Pam' };
  if (path === '/stage-gate-checker') return { page: 'pam', title: 'Pam', redirect: pamUrl('checklist') };
  if (path === '/demo') return { page: 'demo', title: 'Demo' };
  if (path === '/methods') return { page: 'library', title: 'Method Library' };
  if (path === '/objectives') return { page: 'objectives', title: 'I want to…' };
  if (path === principleUrl()) return { page: 'principles', title: principles.title };
  const principle = principles.articles.find(article => path === principleUrl(article.id));
  if (principle) return { page: 'principle', title: principle.title, data: principle };
  const methodPath = path === '/methods/omcf-classification' ? '/methods/ocmf-classification' : path;
  const method = methods.find(entry => methodPath === '/methods/' + entry.id);
  if (method) return { page: 'method', title: method.title, data: method };
  const objective = objectives.find(entry => path === '/objectives/' + entry.id);
  if (objective) return { page: 'recommendations', title: objective.title, data: objective };
  return { page: 'missing', title: 'Page not found' };
}

export function recommendedMethods(objective, entries = methods) {
  return objective.recommendations.map(({ method, reason }) => ({
    method: entries.find(entry => entry.id === method),
    reason,
  }));
}

export function libraryFilters(search) {
  const params = new URLSearchParams(search);
  const category = params.get('category');
  return {
    query: params.get('q') ?? '',
    category: categories.includes(category) ? category : '',
  };
}

export function libraryUrl({ query, category }) {
  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query);
  if (category) params.set('category', category);
  return '/methods' + (params.size ? '?' + params : '');
}

export function libraryGroups({ query, category }, entries, categoryLabels) {
  const matches = searchMethods(query, category, entries, categoryLabels);
  const orderedCategories = query.trim() ? [...new Set(matches.map(method => method.category))] : categories;
  return orderedCategories.map(category => ({
    category,
    methods: matches.filter(method => method.category === category),
  })).filter(group => group.methods.length > 0);
}

export function methodUrl(id, from) {
  const href = '/methods/' + id;
  return from ? href + '?' + new URLSearchParams({ from }) : href;
}

export function principleUrl(id) {
  return id ? '/principles/' + id : '/principles';
}

export function sarahUrl(chapter) {
  return chapter ? '/sarah?' + new URLSearchParams({ chapter }) : '/sarah';
}

export function pamUrl(chapter) {
  return chapter ? '/pam?' + new URLSearchParams({ chapter }) : '/pam';
}

export function methodContext(search) {
  const from = new URLSearchParams(search).get('from');
  if (from?.startsWith('/methods?') || from === '/methods') {
    return { href: libraryUrl(libraryFilters(from.slice('/methods'.length))), label: 'backResults' };
  }
  if (objectives.some(objective => from === '/objectives/' + objective.id)) {
    return { href: from, label: 'backRecommendations' };
  }
  if (from && /^\/demo\?step=[1-9]\d*$/.test(from)) {
    return { href: from, label: 'backDemo' };
  }
  if (from && /^\/sarah?\?chapter=[a-z]+(?:-[a-z]+)*$/.test(from)) {
    return { href: from, label: 'backSarah' };
  }
  if (from && /^\/pam\?chapter=[a-z]+(?:-[a-z]+)*$/.test(from)) return { href: from, label: 'backPam' };
  if (from && /^\/stage-gate-checker(?:#[a-z]+(?:-[a-z]+)*)?$/.test(from)) return { href: pamUrl('checklist'), label: 'backPam' };
  if (principles.articles.some(article => from === principleUrl(article.id))) {
    return { href: from, label: 'backPrinciple' };
  }
  return { href: '/methods', label: 'library' };
}

export function objectiveMethods(objective, entries) {
  const available = recommendedMethods(objective, entries);
  return {
    start: available.find(({ method }) => method.id === objective.start),
    complementary: available.filter(({ method }) => method.id !== objective.start),
  };
}
