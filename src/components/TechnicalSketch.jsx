import { useLocale } from '../LocaleContext.js';

// Each drawing uses the same drafting scale and the category ink of its host.
const sketches = {
  'needs-analysis': 'M8 16h26v27H8z M13 22h15m-15 6h12m-12 6h8 M43 15a9 9 0 1 1 0 18a9 9 0 0 1 0-18m6 16 9 10',
  'stakeholder-analysis': 'M32 17a6 6 0 1 0 0 .1m-6 7h12l4 9H22z M13 34a4 4 0 1 0 0 .1m42 0a4 4 0 1 0 0 .1m-9 12h10M4 46h13m2-18 5-7m16 0 5 7m-28 11h29',
  'user-scenarios': 'M6 38h52M11 38v-9h9v9m8 0V20h9v18m8 0V12h9v26M12 21l17-10 14-4m-6-2 6 2-3 5',
  'requirements-development': 'M16 9h30v39H16z M22 20l2 2 4-5m-6 13 2 2 4-5m-6 13 2 2 4-5m4-17h8m-8 10h8m-8 10h8M9 10v37m-3-33 3-4 3 4m-6 29 3 4 3-4',
  'requirements-prioritisation': 'M10 44h44M16 40V26h8v14m8 0V19h8v21m8 0V10h8v30M12 19l17-9m-6-1 6 1-2 5',
  'pairwise-comparison-chart': 'M12 10h39v39H12z M25 10v39m13-39v39M12 23h39M12 36h39m1-24 0 0M15 13l6 6m7 7 6 6m7 7 6 6m-20-26 3 2 4-6m7 15 3 2 4-6',
  'functional-analysis': 'M5 24h13v13H5zm23 0h13v13H28zm23 0h9v13h-9zM18 30h10m-4-3 4 3-4 3m17-3h10m-4-3 4 3-4 3M35 24V10h18v8m-3-4 3 4 3-4',
  'black-box': 'M19 15h27v29H19z M4 29h15m-5-4 5 4-5 4m32-4h14m-5-4 5 4-5 4',
  'transparent-box': 'M14 13h37v33H14z M3 29h17m4-5h7v10h-7zm12 0h7v10h-7zM31 29h5m7 0h18m-5-4 5 4-5 4m-36-8 4 4-4 4',
  'fast-diagram': 'M6 23h12v13H6zm20 0h12v13H26zm20 0h12v13H46zM18 29h8m12 0h8M12 15h40m-5-4 5 4-5 4M52 44H12m5-4-5 4 5 4',
  scamper: 'M12 17l20-8 19 8-19 8z M12 17v21l20 9 19-9V17M32 25v22M9 12a12 12 0 0 1 12-6m-6-3 6 3-4 4m39 24a13 13 0 0 1-10 13m6 2-6-2 3-5',
  tjalve: 'M6 43h22m8 0h22M9 40V28h11v12m20 0V28h11v12M14 15h9v8h-9z M50 20h9v8h-9zm-32 4v4m32-4h-5m-10-12v32',
  brainwriting: 'M7 16h15v19H7zm18 4h15v19H25zm18 4h15v19H43zM10 22h8m-8 5h6m12-1h8m-8 5h6m12-1h8m-8 5h6M16 43h25m-5-4 5 4-5 4',
  'morphological-matrix': 'M8 10h48v38H8zM24 10v38m16-38v38M8 23h48M8 35h48M16 17l16 12 16 12',
  'assumption-mapping': 'M10 9v38h46M33 10v37M10 28h46M21 19h0m6 17h0m15-18h0m7 20h0M18 19a3 3 0 1 0 6 0a3 3 0 0 0-6 0m-8-7 0-3 3 3',
  'killer-experiments': 'M9 46h46M15 46V16h34v30m-17-30v9m-4-4 4 4 4-4M25 29h14v9H25zM21 28v12h22V28m-25-16h28m-24-5h20',
  'pugh-matrix': 'M7 11h50v36H7z M24 11v36m16-36v36M7 23h50M7 35h50m21-6h8m-4-4v8m13-4h7m-25 12h9m11 0h7m-3-4v8',
  'design-to-cost': 'M10 43h46M16 39V26h8v13m8 0V21h8v18m8 0V14h8v25M11 21h45m-46 0v-7m0 7 4-4',
  'value-engineering': 'M32 13v31m-11 0h22M11 20l42-4M15 20l-8 17h16zM49 16l-8 17h16zM28 12h8',
  dfma: 'M13 14l19-7 19 7-19 8zM13 14v5l19 8 19-8v-5M13 35l19-7 19 7-19 8zM13 35v5l19 8 19-8v-5M32 23v9m-4-4 4 4 4-4',
  library: 'M17 11h32v34H17zM17 38h-6V6h31v5m7 6h6v32H23v-4M22 18h15m4 0h3m-22 5h10M22 28h22m-22 0v9m22-9v9m-17-1 6-5 7 5zM22 41h10m3 0h9',
  objectives: 'M9 40h8l10-13h12l10-13h8M27 27l11 12h16m-3-3 4 3-4 3M39 27V14h10m4-4 5 4-5 4M18 37v6m8-20v6',
  principles: 'M7 12h9l9 8M7 27h15M7 42h9l9-8M33 14c10 0 16 6 13 13s-14 10-21 7-5-20 8-20zM33 40c10 0 16-6 13-13s-14-10-21-7-5 20 8 20z',
  demo: 'M7 12h50v31H7z M25 20l15 8-15 8zM17 49h30m-23-6v6m16-6v6',
};

const accents = {
  'needs-analysis': 'M13 22h15', 'stakeholder-analysis': 'M17 39h29',
  'user-scenarios': 'M12 21l17-10 14-4', 'requirements-development': 'M22 20l2 2 4-5 M22 30l2 2 4-5',
  'requirements-prioritisation': 'M48 40V10h8v30', 'pairwise-comparison-chart': 'M27 19l3 2 4-6m7 15 3 2 4-6',
  'functional-analysis': 'M35 24V10h18v8', 'black-box': 'M22 19h21v21H22z',
  'transparent-box': 'M24 24h7v10h-7zm12 0h7v10h-7z', 'fast-diagram': 'M12 15h40m-5-4 5 4-5 4',
  scamper: 'M9 12a12 12 0 0 1 12-6m-6-3 6 3-4 4', tjalve: 'M14 15h9v8h-9z M50 20h9v8h-9z',
  brainwriting: 'M16 43h25m-5-4 5 4-5 4', 'morphological-matrix': 'M16 17l16 12 16 12',
  'assumption-mapping': 'M18 19a3 3 0 1 0 6 0a3 3 0 0 0-6 0', 'killer-experiments': 'M32 16v9m-4-4 4 4 4-4',
  'pugh-matrix': 'M28 29h8m-4-4v8m13 8h7m-3-4v8', 'design-to-cost': 'M11 21h45',
  'value-engineering': 'M11 20l42-4', dfma: 'M32 23v9m-4-4 4 4 4-4',
  library: 'M27 36l6-5 7 5z',
  objectives: 'M9 40h8l10-13h12l10-13h8m-4-4 5 4-5 4', demo: 'M25 20l15 8-15 8z',
  principles: 'M28 27h22m0 0 5-5 5 5-5 5z',
};

// Wash marks the working part or the result. Broken lines show references and limits.
const wash = {
  library: 'M17 11h32v34H17z',
  objectives: 'M27 23l4 4-4 4-4-4z',
  principles: 'M25 20q10-4 21 7-11 11-21 7-6-7 0-14z',
  'needs-analysis': 'M43 15a9 9 0 1 1 0 18a9 9 0 0 1 0-18',
  'stakeholder-analysis': 'M26 26h12l4 9H22z',
  'user-scenarios': 'M45 38V12h9v26z',
  'requirements-development': 'M16 9h30v39H16z',
  'requirements-prioritisation': 'M48 40V10h8v30z',
  'pairwise-comparison-chart': 'M25 10h13v13H25zM38 23h13v13H38z',
  'functional-analysis': 'M28 24h13v13H28z',
  'black-box': 'M19 15h27v29H19z',
  'transparent-box': 'M24 24h7v10h-7zM36 24h7v10h-7z',
  'fast-diagram': 'M26 23h12v13H26z',
  scamper: 'M12 17l20-8 19 8-19 8z',
  tjalve: 'M9 40V28h11v12zm31 0V28h11v12z',
  brainwriting: 'M25 20h15v19H25z',
  'morphological-matrix': 'M8 10h16v13H8zM24 23h16v12H24zM40 35h16v13H40z',
  'assumption-mapping': 'M33 10h23v18H33z',
  'killer-experiments': 'M25 29h14v9H25z',
  'pugh-matrix': 'M24 11h16v36H24z',
  'design-to-cost': 'M40 21V14h8v7z',
  'value-engineering': 'M15 20l-8 17h16z',
  dfma: 'M13 14l19-7 19 7-19 8z',
};

const guides = {
  library: 'M9 47h48',
  objectives: 'M17 46H58M27 33v13m12-16v16m10-26v26',
  principles: 'M13 47h46m-25 0v-8m21 0v8',
  'needs-analysis': 'M43 12v24m-12-12h24',
  'user-scenarios': 'M11 43h43',
  'requirements-development': 'M9 10h7m-7 37h7',
  'black-box': 'M19 12H46m-27 35h27',
  'transparent-box': 'M21 20h25v18H21z',
  tjalve: 'M7 37h48',
  'killer-experiments': 'M32 10v32',
  'design-to-cost': 'M11 23h44',
  dfma: 'M32 5v44',
};

export default function TechnicalSketch({ name }) {
  const { diagrams } = useLocale();
  if (name === 'ocmf-classification') {
    return <svg className="technical-sketch" viewBox="0 0 128 54" aria-hidden="true" focusable="false">
      {diagrams[name].panels.map(({ code, label }, index) => <g key={code} transform={`translate(${index % 2 * 62 + 4} ${Math.floor(index / 2) * 23 + 5})`}>
        <rect width="15" height="20" rx="2" fill="currentColor" opacity=".14" />
        <rect width="58" height="20" rx="2" fill="none" stroke="currentColor" />
        <path d="M15 0v20" fill="none" stroke="currentColor" />
        <text x="7.5" y="13" textAnchor="middle" fill="currentColor" fontSize="10" fontWeight="700">{code}</text>
        <text x="18" y="13" fill="currentColor" fontSize={label.length > 10 ? '6.3' : '7.4'}>{label}</text>
      </g>)}
    </svg>;
  }
  return <svg className="technical-sketch" viewBox="0 3 66 49" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <g transform="translate(1 0)">
      {wash[name] && <path d={wash[name]} fill="currentColor" opacity=".15" />}
      {guides[name] && <path d={guides[name]} stroke="currentColor" opacity=".4" strokeDasharray="2 2" />}
      <path d={sketches[name]} stroke="currentColor" />
      <path className="sketch-accent" d={accents[name]} />

      {name === 'assumption-mapping' && <g fill="currentColor">
        <circle cx="27" cy="36" r="1.7" /><circle cx="42" cy="18" r="1.7" /><circle cx="49" cy="38" r="1.7" />
      </g>}
    </g>
  </svg>;
}
