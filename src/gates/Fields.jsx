import { statusLabels } from './copy.js';

const dateFields = new Set(['date', 'due']);
const shortFields = new Set(['owner', 'actionOwner', 'riskOwner', 'authority', 'project', 'priority', 'acceptanceRef']);

export function Field({ name, record, change, copy }) {
  const props = { value: record[name], onChange: event => change(name, event.target.value) };
  return <label className="sg-field">{copy[name]}
    {dateFields.has(name) || shortFields.has(name) ? <input {...props} type={dateFields.has(name) ? 'date' : 'text'} /> :
      <textarea {...props} rows="2" />}
  </label>;
}

export function Fields({ fields, ...props }) {
  return <div className="sg-grid">{fields.map(name => <Field key={name} name={name} {...props} />)}</div>;
}

export function StatusField({ name, value, change, options, copy, language, disabled = [] }) {
  const labels = statusLabels[name][language];
  return <label className="sg-field">{copy[name]}
    <select value={value} onChange={event => change(event.target.value)}>
      {(options ?? Object.keys(labels)).map(option => <option key={option} value={option} disabled={disabled.includes(option)}>{labels[option]}</option>)}
    </select>
  </label>;
}

export function CopyText({ value, copy }) {
  return <button type="button" className="button secondary" onClick={async event => {
    const message = event.currentTarget.nextElementSibling;
    try {
      await navigator.clipboard.writeText(value);
      message.textContent = copy.copied;
    } catch {
      message.textContent = copy.copyError;
    }
  }}>{copy.copy}</button>;
}
