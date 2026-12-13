import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { categories, resolveRoute, recommendedMethods, searchMethods } from './catalog.js';
import Demo from './components/Demo.jsx';
import Blueprint from './components/Blueprint.jsx';
import MethodCard from './components/MethodCard.jsx';
import MethodDetail from './components/MethodDetail.jsx';
import { LocaleContext, useLocale } from './LocaleContext.js';
import { getLocale, readLanguage, saveLanguage } from './locales.js';
import './style.css';

const route = resolveRoute(location.pathname);


function Mark() {
  return <span className="mark" aria-hidden="true"><span></span><span></span><span></span><span></span></span>;
}

function App() {
  const [language, setLanguage] = useState(readLanguage);
  const locale = getLocale(language);
  const { text } = locale;
  useEffect(() => {
    document.documentElement.lang = language;
    const titles = {
      library: text.library,
      demo: locale.demo.title,
      objectives: text.objectives,
      method: locale.methods.find(entry => entry.id === route.data?.id)?.title,
      recommendations: locale.objectives.find(entry => entry.id === route.data?.id)?.title,
      missing: text.missing,
    };
    document.title = titles[route.page] ? titles[route.page] + ' | Engineering Toolbox' : 'Engineering Toolbox';
    document.querySelector('meta[name="description"]').content = text.heroCopy;
  }, [language, locale, text]);

  function changeLanguage(event) {
    const next = event.target.value;
    saveLanguage(next);
    setLanguage(next);
  }
  const libraryActive = ['library', 'method'].includes(route.page);
  const objectivesActive = ['objectives', 'recommendations'].includes(route.page);
  return <LocaleContext.Provider value={locale}>
    <a href="#main" className="skip">{text.skip}</a>
    <header className="site-header">
      <div className="shell header-layout">
        <a className="brand" href="/"><Mark />Engineering Toolbox</a>
        <nav className="main-nav" aria-label={text.navigation}>
          <a className={libraryActive ? 'active' : ''} aria-current={route.page === 'library' ? 'page' : undefined} href="/methods">{text.library}</a>
          <a className={objectivesActive ? 'active' : ''} aria-current={route.page === 'objectives' ? 'page' : undefined} href="/objectives">{text.objectives}</a>
          <select className="language-select" aria-label={text.language} value={language} onChange={changeLanguage}>
            <option value="en" lang="en">English</option>
            <option value="sv" lang="sv">Svenska</option>
          </select>
        </nav>
      </div>
    </header>
    <main id="main" className="shell" tabIndex="-1"><Page /></main>
    <footer className="site-footer"><div className="shell"><a className="brand" href="/"><Mark />Engineering Toolbox</a><a href="/#about">{text.about}</a></div></footer>
  </LocaleContext.Provider>;
}

function Page() {
  const { text, methods, objectives } = useLocale();
  switch (route.page) {
    case 'home': return <Home />;
    case 'library': return <Library />;
    case 'demo': return <Demo />;
    case 'objectives': return <Objectives />;
    case 'recommendations': return <Recommendations objective={objectives.find(entry => entry.id === route.data.id)} />;
    case 'method': return <MethodDetail method={methods.find(entry => entry.id === route.data.id)} />;
    default: return <div className="page-heading"><h1>{text.missing}</h1><a className="button" href="/">{text.home} <span aria-hidden="true">→</span></a></div>;
  }
}

function Home() {
  const { text, methods, about, demo } = useLocale();
  useEffect(() => {
    if (location.hash === '#about') document.getElementById('about')?.scrollIntoView();
  }, []);
  return <>
    <section className="hero">
      <div className="hero-content">
        <span className="eyebrow hero-label">{text.heroLabel}</span>
        <h1>Engineering<br />Toolbox<span className="period">.</span></h1>
        <p>{text.heroCopy}</p>
        <a className="button" href="/methods">{text.explore} <span aria-hidden="true">↗</span></a>
      </div>
      <Blueprint />
    </section>
    <section className="mt-10 sm:mt-14" aria-labelledby="start">
      <h2 id="start" className="section-title">{text.start}</h2>
      <div className="entry-grid">
        <a className="entry" href="/methods">
          <span className="entry-icon library-icon" aria-hidden="true">▤</span>
          <span className="entry-arrow" aria-hidden="true">↗</span>
          <h3>{text.library}</h3>
          <p>{text.libraryCard.replace('{count}', methods.length)}</p>
        </a>
        <a className="entry" href="/objectives">
          <span className="entry-icon objective-icon" aria-hidden="true">◎</span>
          <span className="entry-arrow" aria-hidden="true">↗</span>
          <h3>{text.objectives}</h3>
          <p>{text.objectivesCard}</p>
        </a>
      </div>
    </section>
    <div className="demo-entry">
      <a href="/demo">{text.demo} <span aria-hidden="true">→</span></a>
      <p>{demo.linkDescription}</p>
    </div>
    <section id="about" className="about-section" aria-labelledby="about-title">
      <h2 id="about-title" className="section-title">{about.title}</h2>
      {about.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </section>
  </>;
}

function Library() {
  const { text, methods } = useLocale();
  const params = new URLSearchParams(location.search);
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [category, setCategory] = useState(categories.find(value => value === params.get('category')) ?? '');
  const results = searchMethods(query, category, methods, text.categories);

  function updateSearch(nextQuery, nextCategory) {
    setQuery(nextQuery);
    setCategory(nextCategory);
    const next = new URLSearchParams();
    if (nextQuery.trim()) next.set('q', nextQuery);
    if (nextCategory) next.set('category', nextCategory);
    history.replaceState(null, '', '/methods' + (next.size ? '?' + next : ''));
  }

  return <>
    <header className="page-heading"><h1>{text.library}</h1><p>{text.libraryIntro}</p></header>
    <div className="search-panel">
      <label className="search-label">{text.search}
        <input type="search" value={query} onChange={event => updateSearch(event.target.value, category)} placeholder={text.searchHint} />
      </label>
      <label>{text.category}
        <select value={category} onChange={event => updateSearch(query, event.target.value)}>
          <option value="">{text.allCategories}</option>
          {categories.map(value => <option key={value} value={value}>{text.categories[value] ?? value}</option>)}
        </select>
      </label>
    </div>
    <p className="result-count" role="status">{results.length} {results.length === 1 ? text.method : text.methods}</p>
    {results.length ? <div className="card-grid">{results.map(method => <MethodCard key={method.id} method={method} />)}</div> :
      <div className="empty"><p>{text.noResults}</p><button className="button secondary" onClick={() => updateSearch('', '')}>{text.clearFilters}</button></div>}
  </>;
}

function Objectives() {
  const { text, objectives } = useLocale();
  return <>
    <header className="page-heading"><h1>{text.objectives}</h1><p>{text.objectivesIntro}</p></header>
    <div className="card-grid objective-grid">
      {objectives.map(objective => <a className="method-card" href={'/objectives/' + objective.id} key={objective.id}>
        <h2>{objective.title}<span aria-hidden="true">↗</span></h2>
        <p>{objective.description}</p>
      </a>)}
    </div>
  </>;
}

function Recommendations({ objective }) {
  const { text, methods } = useLocale();
  return <>
    <a className="back" href="/objectives">← {text.allObjectives}</a>
    <header className="page-heading"><h1>{objective.title}</h1><p>{objective.description}</p></header>
    <h2 className="section-title">{text.recommended}</h2>
    <div className="card-grid">
      {recommendedMethods(objective, methods).map(({ method, reason }) => <MethodCard key={method.id} method={method} reason={reason} />)}
    </div>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
