import { useState } from 'react';

export default function PresentationDownload({ locale, story = 'oscar' }) {
  const { download, preparing, error } = locale.demo.presentation;
  const [status, setStatus] = useState('idle');

  async function exportPdf() {
    setStatus('preparing');
    try {
      if (story === 'sarah') {
        const { downloadSarahPdf } = await import('../sarah/presentationPdf.jsx');
        await downloadSarahPdf(locale);
      } else {
        const { downloadOscarPdf } = await import('../presentationPdf.jsx');
        await downloadOscarPdf(locale);
      }
      setStatus('idle');
    } catch {
      setStatus('error');
    }
  }

  return <>
    <button className="button secondary demo-pdf-download" type="button" onClick={exportPdf} disabled={status === 'preparing'} aria-busy={status === 'preparing'}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
      </svg>
      {status === 'preparing' ? preparing : download}
    </button>
    {status === 'error' && <p role="alert">{error}</p>}
  </>;
}
