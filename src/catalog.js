import methods from './content/methods.json' with { type: 'json' };
import objectives from './content/objectives.json' with { type: 'json' };

export { methods, objectives };
export const categories = [...new Set(methods.map(method => method.category))];

export function searchMethods(query, category = '', entries = methods, categoryLabels = {}) {
  const terms = query.toLowerCase().trim().split(/\s+/);
  return entries.filter(method => {
    const searchable = [method.title, method.category, categoryLabels[method.category], method.purpose, method.when, method.example].join(' ').toLowerCase();
    return (!category || category === method.category) && terms.every(term => searchable.includes(term));
  });
}

export function resolveRoute(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return { page: 'home', title: 'Engineering Toolbox' };
  if (path === '/demo') return { page: 'demo', title: 'Demo' };
  if (path === '/methods') return { page: 'library', title: 'Method Library' };
  if (path === '/objectives') return { page: 'objectives', title: 'I want to…' };
  const method = methods.find(entry => path === '/methods/' + entry.id);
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
