# Engineering Toolbox

Engineering Toolbox is a static reference app for design engineers. Browse and search the **Method Library** or use **I want to…** to find methods for an engineering objective. Both entry points open the same method pages. Recommendations explain when each method can help and are optional.

## Start locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. For a production check:

```sh
npm test
npm run build
npm run preview
```

The build produces `dist/`. The tests cover route resolution, catalog completeness, search and recommendation integrity. In preview, follow both home links, try search and category filters, reload a method URL directly and check that **Copy prompt** copies the visible text. Clipboard access requires a secure context such as localhost or HTTPS.

## Architecture

| Location | Responsibility |
| --- | --- |
| `src/content/methods.json` | English method records keyed by stable URL slugs |
| `src/content/objectives.json` | Engineering objectives and method IDs with recommendation reasons |
| `src/catalog.js` | Content access, search, route resolution and recommendation lookup |
| `src/main.jsx` | React page views, navigation and library filter state |
| `src/components/` | Reusable cards, method detail and the home illustration |
| `src/style.css` | Tailwind CSS and shared typography, layout and colour rules |
| `vercel.json` | Vite build settings and the HTML fallback for deep links |

Vite bundles the React app, styles and JSON into static assets. The browser resolves routes and filters the catalog locally. Search and category filters are stored in the URL so a filtered library can be shared or revisited. Clipboard access copies plain text for use in Microsoft Copilot. The app has no backend, database, authentication or AI integration.

## Extend the toolbox

1. Add a record to `methods.json` with a unique, URL-safe `id`, a title, a category and all nine method sections. Follow an existing record for the string and list fields.
2. Reference that ID from relevant objectives. Each recommendation includes a short reason explaining the fit. Use the existing category spelling unless introducing a new category.
3. Run `npm test` and `npm run build`. Open the new method directly and from an objective.

Add calculators or other interactive tools as separate React page modules with their own route and local state. Keep calculations in ordinary JavaScript modules so they can be tested independently. Keep explanatory copy or reference data in JSON when it belongs in the content catalog.

## Deploy from GitHub to Vercel

1. Commit the project in its local Git repository and push it to the intended GitHub repository. Keep the lockfile under version control.
2. Import that repository into Vercel with the Vite preset. If this project lives inside a larger repository, set the Root Directory to the folder containing this README.
3. Deploy. The checked-in configuration uses `npm run build`, publishes `dist/` and rewrites page routes to the app entry point.
4. Open the production URL and reload a deep link such as `/methods/dfma`. Check the objective route `/objectives/optimise` and the clipboard action over HTTPS.

[Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)

## Method graphics

Original diagrams are defined by method ID in `src/content/diagrams.json` and rendered as HTML and CSS by `src/components/MethodDiagram.jsx`. They appear alongside the examples and use selectable text. Wide tables scroll inside their figure on small screens.

| Methods | What the graphic explains |
| --- | --- |
| Stakeholder Analysis, Assumption Mapping | How to place entries against two independent dimensions |
| User Scenarios, Brainwriting | Where a scenario branches and how ideas move between rounds |
| Functional Analysis, Black Box, Transparent Box, FAST Diagram | Functions, system boundaries, internal flows and how–why relationships |
| Tjalve, DFMA | Spatial alternatives and the impact of a design change on assembly |
| Morphological Matrix, Pugh Matrix | How to combine working principles or compare alternatives with a datum |

Needs Analysis, Requirements Development, Requirements Prioritisation, SCAMPER, Killer Experiments, Design to Cost and Value Engineering use worked text examples. For these examples, the important points are the wording, selection criteria, test conditions or reasoning. A future diagram is worth adding when an example needs to show a relationship those details alone do not convey, such as a cost breakdown with multiple contributors.

## Use on a phone

Open the deployed HTTPS URL in Safari on iPhone or Chrome on Android. To launch from the Home Screen, use Safari’s **Share → Add to Home Screen** and enable **Open as Web App**, or use Chrome’s **Add to Home screen → Install** when available. The app uses the deployed site and requires an internet connection.

## Languages

The app starts in English and saves the selected language in the browser. Shared interface labels are in `src/content/interface.json`. Swedish method and objective translations use the existing IDs in `src/content/sv/`. Use the same method IDs for translated diagrams and recommendation reasons. Routes and category filter values are shared across languages. Reference titles stay in their published language.
