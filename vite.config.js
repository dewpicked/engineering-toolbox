import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import methods from './src/content/methods.json' with { type: 'json' };
import objectives from './src/content/objectives.json' with { type: 'json' };
import principles from './src/content/principles.json' with { type: 'json' };

const primaryOrigin = 'https://www.thepdtoolbox.com';

function deploymentMetadata(domainReady) {
  return {
    name: 'deployment-metadata',
    transformIndexHtml(html) {
      if (!domainReady) return html;
      return html.replace('content="/sharing.png"', `content="${primaryOrigin}/sharing.png"`)
        .replace('</head>', `  <meta name="pd-toolbox-primary-origin" content="${primaryOrigin}">
  </head>`);
    },
    generateBundle() {
      const robots = 'User-agent: *\nAllow: /\n';
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: domainReady ? robots + `Sitemap: ${primaryOrigin}/sitemap.xml\n` : robots,
      });
      if (!domainReady) return;
      const paths = [
        '/', '/methods', '/objectives', '/principles', '/demo', '/sarah', '/pam',
        ...methods.map(({ id }) => '/methods/' + id),
        ...objectives.map(({ id }) => '/objectives/' + id),
        ...principles.articles.map(({ id }) => '/principles/' + id),
      ];
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          paths.map(path => `  <url><loc>${primaryOrigin}${path}</loc></url>\n`).join('') +
          '</urlset>\n',
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const { PD_TOOLBOX_DOMAIN_READY } = loadEnv(mode, process.cwd(), 'PD_TOOLBOX_');
  return {
    plugins: [tailwindcss(), deploymentMetadata(PD_TOOLBOX_DOMAIN_READY === 'true')],
    esbuild: { jsx: 'automatic' },
  };
});
