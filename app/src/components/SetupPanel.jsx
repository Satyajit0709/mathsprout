import { FIELDS } from '../lib/config.js';

export default function SetupPanel({ tab, settings, busy, onChange }) {
  return (
    <section className="panel" aria-labelledby="setupTitle">
      <h2 id="setupTitle">Set up your round</h2>
      {FIELDS[tab].map(field => (
        <fieldset key={tab + field.key} disabled={busy}>
          <legend>{field.title}</legend>
          <div className={field.wide ? 'chips wide' : 'chips'}>
            {field.list.map(([value, text, example]) => (
              <label key={value}>
                <input type="radio" name={field.key} value={value} checked={settings[field.key] === value} onChange={() => onChange(field.key, value)} />
                <span>{text}{example && <small>{example}</small>}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </section>
  );
}
