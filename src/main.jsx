import React, { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { categories, libraryFilters, libraryGroups, libraryUrl, objectiveMethods, pamUrl, principleUrl, resolveRoute, sarahUrl } from './catalog.js';
import Oscar from './components/Oscar.jsx';
import Demo from './components/Demo.jsx';
import LanguageToggle from './components/LanguageToggle.jsx';
import { SarahEntrySketch } from './sarah/Illustrations.jsx';
import { PamEntrySketch } from './pam/Illustrations.jsx';
import './pam/pam.css';
import BikeCarrierSketch from './components/BikeCarrierSketch.jsx';
import TechnicalSketch from './components/TechnicalSketch.jsx';
import Blueprint from './components/Blueprint.jsx';
import MethodCard from './components/MethodCard.jsx';
import MethodDetail from './components/MethodDetail.jsx';
import { PrincipleArticle, PrinciplesOverview } from './components/Principles.jsx';
import { LocaleContext, useLocale } from './LocaleContext.js';
import { getLocale, readLanguage, saveLanguage } from './locales.js';
import './style.css';

const brand = 'The Product Development Toolbox';
const wordmark = 'Product Development Toolbox';

const route = resolveRoute(location.pathname);
if (route.redirect) location.replace(route.redirect);
const SarahStory = lazy(() => import('./sarah/SarahStory.jsx'));
const PamStory = lazy(() => import('./pam/PamStory.jsx'));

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
      objectives: text.objectives,
      method: locale.methods.find(entry => entry.id === route.data?.id)?.title,
      recommendations: locale.objectives.find(entry => entry.id === route.data?.id)?.title,
      principles: principles.title,
      principle: principles.articles.find(entry => entry.id === route.data?.id)?.title,
      missing: text.missing,
    };
    const pageTitle = titles[route.page];
    document.title = pageTitle ? `${pageTitle} | ${brand}` : `${brand} | ${text.seoTitle}`;
    document.querySelector('meta[name="description"]').content = text.seoDescription;
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('meta[property="og:description"]').content = text.seoDescription;
    document.querySelector('meta[property="og:locale"]').content = language === 'sv' ? 'sv_SE' : 'en_GB';
    const primaryOrigin = document.querySelector('meta[name="pd-toolbox-primary-origin"]')?.content;
    if (primaryOrigin && route.page !== 'missing' && !route.redirect) {
      const canonical = document.querySelector('link[rel="canonical"]') ?? document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = new URL(location.pathname.replace(/\/+$/, '') || '/', primaryOrigin).href;
      document.head.append(canonical);
      const ogUrl = document.querySelector('meta[property="og:url"]') ?? document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      ogUrl.content = canonical.href;
      document.head.append(ogUrl);
    }
  }, [language, locale, text, principles]);

  function toggleLanguage() {
    const next = language === 'en' ? 'sv' : 'en';
    saveLanguage(next);
    setLanguage(next);
  }
  const destinations = [
    { page: 'home', href: '/', label: text.navHome },
    { page: 'library', detail: 'method', href: '/methods', label: text.library },
    { page: 'objectives', detail: 'recommendations', href: '/objectives', label: text.objectives },
    { page: 'principles', detail: 'principle', href: principleUrl(), label: principles.title },
  ];
  return <LocaleContext.Provider value={locale}>
    <a href="#main" className="skip">{text.skip}</a>
    <header className="site-header">
      <div className="shell header-layout">
        <a className="brand" href="/"><Mark />{wordmark}</a>
        <nav className="main-nav" aria-label={text.navigation}>
          {destinations.map(({ page, detail, href, label }) => <a key={page} href={href}
            aria-current={route.page === page ? 'page' : route.page === detail ? 'location' : undefined}>{label}</a>)}
        </nav>
        <LanguageToggle language={language} label={text.switchLanguage} onToggle={toggleLanguage} />
      </div>
    </header>
    <main id="main" className="shell" tabIndex="-1"><Page /></main>
    <footer className="site-footer"><div className="shell"><span>{brand}</span><a href="/#about">{text.about}</a></div></footer>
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
        <p className="eyebrow">{text.heroEyebrow}</p>
        <h1>{wordmark}</h1>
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
    <section className="home-stories" aria-labelledby="stories-title">
      <h2 id="stories-title" className="section-title">{text.storiesHeading}</h2>
      <a className="demo-entry" href="/demo?step=1" data-category="Define functions">
        <span className="sketch-tile demo-entry-sketch oscar-entry-sketch" aria-hidden="true">
          <Oscar /><BikeCarrierSketch compact />
        </span>
        <span className="demo-entry-copy"><strong>{demo.title}</strong><span>{text.oscarByline}</span></span>
        <span className="demo-entry-arrow" aria-hidden="true">→</span>
      </a>
      <a className="demo-entry" href={sarahUrl()} title={text.sarahStory.action} data-category="Define functions">
        <SarahEntrySketch />
        <span className="demo-entry-copy"><strong>{text.sarahStory.title}</strong><span>{text.sarahStory.description}</span></span>
        <span className="demo-entry-arrow" aria-hidden="true">→</span>
      </a>
      <a className="demo-entry" href={pamUrl()} data-category="Define functions">
        <PamEntrySketch />
        <span className="demo-entry-copy"><strong>{text.pam.title}</strong><span>{text.pam.description}</span></span>
        <span className="demo-entry-arrow" aria-hidden="true">→</span>
      </a>
    </section>
    <section id="about" className="about-section" aria-labelledby="about-title">
      <h2 id="about-title" className="section-title">{about.title}</h2>
      <p className="about-opening"><strong>{about.opening}</strong></p>
      {about.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      <footer className="about-signature">
        <p><strong>{about.author.name}</strong><br />{about.author.role}</p>
        <a href={about.author.linkedIn} target="_blank" rel="noopener noreferrer" aria-label={about.author.newTabLabel}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">
            <path d="M1.2 0h13.6c.7 0 1.2.5 1.2 1.2v13.6c0 .7-.5 1.2-1.2 1.2H1.2C.5 16 0 15.5 0 14.8V1.2C0 .5.5 0 1.2 0Zm1.2 6.1v7.5h2.3V6.1H2.4Zm1.2-3.7a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7Zm2.9 3.7v7.5h2.3V9.9c0-1 .2-1.9 1.4-1.9 1.2 0 1.2 1.1 1.2 2v3.6h2.3V9.4c0-2.1-.4-3.5-2.7-3.5-.9 0-1.7.4-2.1 1.2h-.1v-1H6.5Z" fillRule="evenodd" />
          </svg>
          LinkedIn
        </a>
      </footer>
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
