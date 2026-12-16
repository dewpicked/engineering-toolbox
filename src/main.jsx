import React, { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { categories, libraryFilters, libraryGroups, libraryUrl, objectiveMethods, pamUrl, principleUrl, resolveRoute, sarahUrl } from './catalog.js';
import Demo from './components/Demo.jsx';
import { SarahEntrySketch } from './sarah/Illustrations.jsx';
import { PamEntrySketch } from './pam/Illustrations.jsx';
import './pam/pam.css';
import BikeCarrierSketch from './components/BikeCarrierSketch.jsx';
import TechnicalSketch from './components/TechnicalSketch.jsx';
import Blueprint from './components/Blueprint.jsx';
import MethodCard from './components/MethodCard.jsx';
import MethodDetail from './components/MethodDetail.jsx';
import Oscar from './components/Oscar.jsx';
import { PrincipleArticle, PrinciplesOverview } from './components/Principles.jsx';
import { LocaleContext, useLocale } from './LocaleContext.js';
import { getLocale, readLanguage, saveLanguage } from './locales.js';
import './style.css';

const route = resolveRoute(location.pathname);
const SarahStory = lazy(() => import('./sarah/SarahStory.jsx'));
const PamStory = lazy(() => import('./pam/PamStory.jsx'));
const GateChecker = lazy(() => import('./gates/GateChecker.jsx'));

function Mark() {
  return <span className="mark" aria-hidden="true"><span></span><span></span><span></span><span></span></span>;
}

function App() {
  const [language, setLanguage] = useState(readLanguage);
  const locale = getLocale(language);
  const { text } = locale;
  const { principles } = locale;
  useEffect(() => {
    document.documentElement.lang = language;
    const titles = {
      library: text.library,
      demo: locale.demo.title,
      sarah: text.sarahStory.title,
      pam: text.pam.title,
      gateChecker: 'Stage-Gate Checker',
      objectives: text.objectives,
      method: locale.methods.find(entry => entry.id === route.data?.id)?.title,
      recommendations: locale.objectives.find(entry => entry.id === route.data?.id)?.title,
      principles: principles.title,
      principle: principles.articles.find(entry => entry.id === route.data?.id)?.title,
      missing: text.missing,
    };
    document.title = titles[route.page] ? titles[route.page] + ' | Engineering Toolbox' : 'Engineering Toolbox';
    document.querySelector('meta[name="description"]').content = text.heroCopy;
  }, [language, locale, text, principles]);

  function changeLanguage(event) {
    const next = event.target.value;
    saveLanguage(next);
    setLanguage(next);
  }
  const destinations = [
    { page: 'library', detail: 'method', href: '/methods', label: text.library },
    { page: 'objectives', detail: 'recommendations', href: '/objectives', label: text.objectives },
    { page: 'principles', detail: 'principle', href: principleUrl(), label: principles.title },
    { page: 'demo', href: '/demo', label: text.oscarStory },
    { page: 'sarah', href: sarahUrl(), label: text.sarahStory.navigation },
    { page: 'pam', href: pamUrl(), label: text.pam.navigation },
    { page: 'gateChecker', href: '/stage-gate-checker', label: 'Stage-Gate Checker' },
  ];
  return <LocaleContext.Provider value={locale}>
    <a href="#main" className="skip">{text.skip}</a>
    <header className="site-header">
      <div className="shell header-layout">
        <a className="brand" href="/" aria-current={route.page === 'home' ? 'page' : undefined}><Mark />Engineering Toolbox</a>
        <nav className="main-nav" aria-label={text.navigation}>
          {destinations.map(({ page, detail, href, label }) => <a key={page} href={href}
            aria-current={route.page === page ? 'page' : route.page === detail ? 'location' : undefined}>{label}</a>)}
        </nav>
        <select className="language-select" aria-label={text.language} value={language} onChange={changeLanguage}>
          <option value="en" lang="en">English</option>
          <option value="sv" lang="sv">Svenska</option>
        </select>
      </div>
    </header>
    <main id="main" className="shell" tabIndex="-1"><Page /></main>
    <footer className="site-footer"><div className="shell"><a href="/#about">{text.about}</a></div></footer>
  </LocaleContext.Provider>;
}

function Page() {
  const { text, methods, objectives, principles } = useLocale();
  switch (route.page) {
    case 'home': return <Home />;
    case 'library': return <Library />;
    case 'demo': return <Demo />;
    case 'sarah': return <Suspense fallback={<p role="status">{text.sarahStory.loading}</p>}><SarahStory /></Suspense>;
    case 'pam': return <Suspense fallback={<p role="status">{text.sarahStory.loading}</p>}><PamStory /></Suspense>;
    case 'gateChecker': return <Suspense fallback={<p role="status">{text.sarahStory.loading}</p>}><GateChecker /></Suspense>;
    case 'objectives': return <Objectives />;
    case 'principles': return <PrinciplesOverview />;
    case 'principle': return <PrincipleArticle article={principles.articles.find(article => article.id === route.data.id)} />;
    case 'recommendations': return <Recommendations objective={objectives.find(entry => entry.id === route.data.id)} />;
    case 'method': return <MethodDetail method={methods.find(entry => entry.id === route.data.id)} />;
    default: return <div className="page-heading"><h1>{text.missing}</h1><a className="button" href="/">{text.home} <span aria-hidden="true">→</span></a></div>;
  }
}

function Home() {
  const { text, about, demo, principles } = useLocale();
  useEffect(() => {
    if (location.hash === '#about') document.getElementById('about')?.scrollIntoView();
  }, []);
  return <>
    <header className="page-heading home-heading">
      <div className="home-heading-copy">
        <h1>Engineering Toolbox</h1>
        <p>{text.heroCopy}</p>
      </div>
      <Blueprint />
    </header>
    <div className="entry-grid">
      <a className="entry" href="/methods" data-category="Understand needs">
        <span className="sketch-tile"><TechnicalSketch name="library" /></span>
        <h2>{text.library}<span aria-hidden="true">→</span></h2>
        <p>{text.libraryCard}</p>
      </a>
      <a className="entry" href="/objectives" data-category="Generate concepts">
        <span className="sketch-tile"><TechnicalSketch name="objectives" /></span>
        <h2>{text.objectives}<span aria-hidden="true">→</span></h2>
        <p>{text.objectivesCard}</p>
      </a>
      <a className="entry" href={principleUrl()} data-category="Evaluate and refine">
        <span className="sketch-tile"><TechnicalSketch name="principles" /></span>
        <h2>{principles.title}</h2>
        <p>{text.principlesCard}</p>
        <span className="entry-action">{text.principlesAction} <span aria-hidden="true">→</span></span>
      </a>
    </div>
    <section className="oscar-invitation" aria-labelledby="oscar-invitation-title">
      <Oscar pose="welcome" size="small" />
      <div>
        <h2 id="oscar-invitation-title">{text.oscarInvitation.title}</h2>
        <p>{text.oscarInvitation.description}</p>
        <a href="/demo?step=1">{text.oscarInvitation.action} <span aria-hidden="true">→</span></a>
      </div>
    </section>
    <a className="demo-entry" href="/demo" data-category="Define functions">
      <span className="sketch-tile demo-entry-sketch"><BikeCarrierSketch compact /></span>
      <span className="demo-entry-copy"><strong>{demo.title}</strong><span>{demo.linkDescription}</span></span>
      <span className="demo-entry-arrow" aria-hidden="true">→</span>
    </a>
    <a className="demo-entry" href={sarahUrl()} title={text.sarahStory.action} data-category="Define functions">
      <SarahEntrySketch />
      <span className="demo-entry-copy"><strong>{text.sarahStory.entry}</strong><span>{text.sarahStory.description}</span></span>
      <span className="demo-entry-arrow" aria-hidden="true">→</span>
    </a>
    <a className="demo-entry" href={pamUrl()} data-category="Define functions">
      <PamEntrySketch />
      <span className="demo-entry-copy"><strong>{text.pam.title}</strong><span>{text.pam.description}</span></span>
      <span className="demo-entry-arrow" aria-hidden="true">→</span>
    </a>
    <section id="about" className="about-section" aria-labelledby="about-title">
      <h2 id="about-title" className="section-title">{about.title}</h2>
      {about.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </section>
  </>;
}

function Library() {
  const { text, methods } = useLocale();
  const [filters, setFilters] = useState(() => libraryFilters(location.search));
  const { query, category } = filters;
  const groups = libraryGroups(filters, methods, text.categories);
  const count = groups.reduce((total, group) => total + group.methods.length, 0);
  const from = libraryUrl(filters);

  function updateFilters(values) {
    const next = { ...filters, ...values };
    setFilters(next);
    history.replaceState(null, '', libraryUrl(next));
  }

  return <>
    <header className="page-heading library-heading"><h1>{text.library}</h1></header>
    <div className="search-panel">
      <label className="search-label">{text.search}
        <input type="search" value={query} onChange={event => updateFilters({ query: event.target.value })} placeholder={text.searchHint} aria-describedby="search-scope" />
      </label>
      <label>{text.category}
        <select value={category} onChange={event => updateFilters({ category: event.target.value })}>
          <option value="">{text.allCategories}</option>
          {categories.map(value => <option key={value} value={value}>{text.categories[value] ?? value}</option>)}
        </select>
      </label>
    </div>
    <div className="library-status">
      <p id="search-scope">{text.searchAll}</p>
      <p role="status">{count} {count === 1 ? text.method : text.methods}</p>
    </div>
    {count ? groups.map(({ category, methods }) => <section key={category} className="library-category" data-category={category} aria-labelledby={'category-' + categories.indexOf(category)}>
      <h2 id={'category-' + categories.indexOf(category)}>{text.categories[category] ?? category}</h2>
      <div className="card-grid">{methods.map(method => <MethodCard key={method.id} method={method} from={from} />)}</div>
    </section>) :
      <div className="empty"><p>{text.noResults}</p><button className="button secondary" onClick={() => updateFilters({ query: '', category: '' })}>{text.clearFilters}</button></div>}
  </>;
}

function Objectives() {
  const { text, objectives, methods } = useLocale();
  return <>
    <header className="page-heading"><h1>{text.objectives}</h1><p>{text.objectivesIntro}</p></header>
    <div className="objective-grid">
      {objectives.map(objective => <a className="method-card objective-card" href={'/objectives/' + objective.id} key={objective.id} data-category={methods.find(method => method.id === objective.start)?.category}>
        <h2>{objective.title}<span aria-hidden="true">→</span></h2>
        <p>{objective.description}</p>
      </a>)}
    </div>
  </>;
}

function Recommendations({ objective }) {
  const { text, methods } = useLocale();
  const { start, complementary } = objectiveMethods(objective, methods);
  const from = '/objectives/' + objective.id;
  return <>
    <a className="back" href="/objectives">← {text.allObjectives}</a>
    <header className="page-heading"><h1>{objective.title}</h1><p>{objective.description}</p></header>
    <section className="recommendations" aria-labelledby="start-method">
      <h2 id="start-method" className="section-title">{text.startMethod}</h2>
      <MethodCard {...start} from={from} featured />
    </section>
    {complementary.length > 0 && <section className="recommendations" aria-labelledby="complementary-methods">
      <h2 id="complementary-methods" className="section-title">{text.complement}</h2>
      <div className="card-grid">
        {complementary.map(entry => <MethodCard key={entry.method.id} {...entry} from={from} />)}
      </div>
    </section>}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
