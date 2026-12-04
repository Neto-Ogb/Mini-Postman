import { newRow } from '../lib/rows';

export default function KeyValueEditor({ rows, onChange, keyLabel, valueLabel }) {
  function update(id, patch) {
    const next = rows.map((r) => (r.id === id ? { ...r, ...patch } : r));
    const last = next[next.length - 1];
    if (last.key || last.value) next.push(newRow());
    onChange(next);
  }

  function remove(id) {
    const next = rows.filter((r) => r.id !== id);
    onChange(next.length ? next : [newRow()]);
  }

  return (
    <div className="kv">
      {rows.map((row, i) => {
        const isLast = i === rows.length - 1;
        return (
          <div className="kv-row" key={row.id}>
            <input
              type="checkbox"
              checked={row.enabled}
              onChange={(e) => update(row.id, { enabled: e.target.checked })}
              aria-label="Enabled"
              disabled={isLast}
            />
            <input
              className="mono"
              placeholder={keyLabel}
              value={row.key}
              onChange={(e) => update(row.id, { key: e.target.value })}
              spellCheck={false}
            />
            <input
              className="mono"
              placeholder={valueLabel}
              value={row.value}
              onChange={(e) => update(row.id, { value: e.target.value })}
              spellCheck={false}
            />
            <button
              type="button"
              className="icon-btn"
              onClick={() => remove(row.id)}
              aria-label="Remove row"
              disabled={isLast}
            >
              &times;
            </button>
          </div>
        );
      })}
    </div>
  );
}
