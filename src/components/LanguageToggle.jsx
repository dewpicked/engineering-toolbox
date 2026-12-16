import languageFlags from '../assets/language-flags.svg';

export default function LanguageToggle({ language, label, onToggle }) {
  return <button type="button" className="language-toggle" aria-label={label} title={label} onClick={onToggle}>
    <img src={languageFlags} width="28" height="18" alt="" />
    <span aria-hidden="true">{language.toUpperCase()}</span>
  </button>;
}
