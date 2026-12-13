import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { categories, methods, objectives, resolveRoute, recommendedMethods, searchMethods } from './catalog.js';
import Blueprint from './components/Blueprint.jsx';
import MethodCard from './components/MethodCard.jsx';
import MethodDetail from './components/MethodDetail.jsx';
import about from './content/about.json';
import './style.css';

const route = resolveRoute(location.pathname);
if (route.page !== 'home') document.title = route.title + ' | Engineering Toolbox';

function Mark() {
  return <span className="mark" aria-hidden="true"><span></span><span></span><span></span><span></span></span>;
}

function App() {
  const libraryActive = ['library', 'method'].includes(route.page);
  const objectivesActive = ['objectives', 'recommendations'].includes(route.page);
  return <>
    <a href="#main" className="skip">Skip to content</a>
    <header className="site-header">
      <div className="shell header-layout">
        <a className="brand" href="/"><Mark />Engineering Toolbox</a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className={libraryActive ? 'active' : ''} aria-current={route.page === 'library' ? 'page' : undefined} href="/methods">Method Library</a>
          <a className={objectivesActive ? 'active' : ''} aria-current={route.page === 'objectives' ? 'page' : undefined} href="/objectives">I want to…</a>
        </nav>
      </div>
    </header>
    <main id="main" className="shell" tabIndex="-1"><Page /></main>
    <footer className="site-footer"><div className="shell"><a className="brand" href="/"><Mark />Engineering Toolbox</a><a href="/#about">About</a></div></footer>
  </>;
}

function Page() {
  switch (route.page) {
    case 'home': return <Home />;
    case 'library': return <Library />;
    case 'objectives': return <Objectives />;
    case 'recommendations': return <Recommendations objective={route.data} />;
    case 'method': return <MethodDetail method={route.data} />;
    default: return <div className="page-heading"><h1>Page not found</h1><a className="button" href="/">Back to home <span aria-hidden="true">→</span></a></div>;
  }
}

function Home() {
  useEffect(() => {
    if (location.hash === '#about') document.getElementById('about')?.scrollIntoView();
  }, []);
  return <>
    <section className="hero">
      <div className="hero-content">
        <span className="eyebrow hero-label">Product development methods</span>
        <h1>Engineering<br />Toolbox<span className="period">.</span></h1>
        <p>Practical methods for design engineers. Find an approach for the problem you’re working on, from early needs to design refinement.</p>
        <a className="button" href="/methods">Explore methods <span aria-hidden="true">↗</span></a>
      </div>
      <Blueprint />
    </section>
    <section className="mt-10 sm:mt-14" aria-labelledby="start">
      <h2 id="start" className="section-title">Choose where to start</h2>
      <div className="entry-grid">
        <a className="entry" href="/methods">
          <span className="entry-icon library-icon" aria-hidden="true">▤</span>
          <span className="entry-arrow" aria-hidden="true">↗</span>
          <h3>Method Library</h3>
          <p>Browse and search {methods.length} engineering methods with worked examples and copyable prompts.</p>
        </a>
        <a className="entry" href="/objectives">
          <span className="entry-icon objective-icon" aria-hidden="true">◎</span>
          <span className="entry-arrow" aria-hidden="true">↗</span>
          <h3>I want to…</h3>
          <p>Choose an objective and see which methods fit, with a reason for each recommendation.</p>
        </a>
      </div>
    </section>
    <section id="about" className="about-section" aria-labelledby="about-title">
      <h2 id="about-title" className="section-title">{about.title}</h2>
      {about.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </section>
  </>;
}

function Library() {
  const params = new URLSearchParams(location.search);
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [category, setCategory] = useState(categories.find(value => value === params.get('category')) ?? '');
  const results = searchMethods(query, category);

  function updateSearch(nextQuery, nextCategory) {
    setQuery(nextQuery);
    setCategory(nextCategory);
    const next = new URLSearchParams();
    if (nextQuery.trim()) next.set('q', nextQuery);
    if (nextCategory) next.set('category', nextCategory);
    history.replaceState(null, '', '/methods' + (next.size ? '?' + next : ''));
  }

  return <>
    <header className="page-heading"><h1>Method Library</h1><p>Browse the library or look for a method by name, purpose or application.</p></header>
    <div className="search-panel">
      <label className="search-label">Search methods
        <input type="search" value={query} onChange={event => updateSearch(event.target.value, category)} placeholder="e.g. concept, assembly or Pugh" />
      </label>
      <label>Category
        <select value={category} onChange={event => updateSearch(query, event.target.value)}>
          <option value="">All categories</option>
          {categories.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
    </div>
    <p className="result-count" role="status">{results.length} {results.length === 1 ? 'method' : 'methods'}</p>
    {results.length ? <div className="card-grid">{results.map(method => <MethodCard key={method.id} method={method} />)}</div> :
      <div className="empty"><p>No methods match your search.</p><button className="button secondary" onClick={() => updateSearch('', '')}>Clear filters</button></div>}
  </>;
}

function Objectives() {
  return <>
    <header className="page-heading"><h1>I want to…</h1><p>Choose the objective closest to the decision or problem in front of you.</p></header>
    <div className="card-grid objective-grid">
      {objectives.map(objective => <a className="method-card" href={'/objectives/' + objective.id} key={objective.id}>
        <h2>{objective.title}<span aria-hidden="true">↗</span></h2>
        <p>{objective.description}</p>
      </a>)}
    </div>
  </>;
}

function Recommendations({ objective }) {
  return <>
    <a className="back" href="/objectives">← All objectives</a>
    <header className="page-heading"><h1>{objective.title}</h1><p>{objective.description}</p></header>
    <h2 className="section-title">Recommended methods</h2>
    <div className="card-grid">
      {recommendedMethods(objective).map(({ method, reason }) => <MethodCard key={method.id} method={method} reason={reason} />)}
    </div>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
