import { useState } from 'react';

function prettify(text) {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function ResponsePanel({ response, error, loading }) {
  const [tab, setTab] = useState('body');
  const [copied, setCopied] = useState(false);

  if (loading) return <div className="empty">Waiting for a response...</div>;
  if (error) return <div className="error-box">{error}</div>;
  if (!response) return <div className="empty">Enter a URL and press Send.</div>;

  const headerEntries = Object.entries(response.headers);
  const body = prettify(response.body);

  async function copy() {
    await navigator.clipboard.writeText(body);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <>
      <div className="res-meta">
        <span className={`status s${String(response.status)[0]}`}>
          {response.status} {response.statusText}
        </span>
        <span>{response.time} ms</span>
        <span>{formatSize(response.size)}</span>
      </div>

      <div className="tabs">
        <button className={tab === 'body' ? 'on' : ''} onClick={() => setTab('body')}>
          Body
        </button>
        <button className={tab === 'headers' ? 'on' : ''} onClick={() => setTab('headers')}>
          Headers ({headerEntries.length})
        </button>
        {tab === 'body' && (
          <button className="tab-action" onClick={copy}>
            {copied ? 'Copied' : 'Copy'}
          </button>
        )}
      </div>

      <div className="pane-scroll">
        {tab === 'body' ? (
          <pre className="mono output">{body || '(empty body)'}</pre>
        ) : (
          <table className="mono headers-table">
            <tbody>
              {headerEntries.map(([k, v]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
