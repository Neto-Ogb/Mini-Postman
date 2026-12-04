'use client';

import { useEffect, useState } from 'react';
import KeyValueEditor from '../components/KeyValueEditor';
import ResponsePanel from '../components/ResponsePanel';
import History from '../components/History';
import { newRow, activeRows, rowsToObject } from '../lib/rows';

const METHODS = ['GET', 'POST', 'PUT', 'DELETE'];
const STORAGE_KEY = 'mini-postman-history';

function buildUrl(raw, params) {
  const withScheme = /^https?:\/\//i.test(raw.trim()) ? raw.trim() : `http://${raw.trim()}`;
  const url = new URL(withScheme);
  activeRows(params).forEach((p) => url.searchParams.append(p.key.trim(), p.value));
  return url.toString();
}

function isValidJson(text) {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

export default function Home() {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('');
  const [params, setParams] = useState([newRow()]);
  const [headers, setHeaders] = useState([newRow()]);
  const [bodyType, setBodyType] = useState('json');
  const [body, setBody] = useState('');
  const [tab, setTab] = useState('params');

  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    try {
      setHistory(JSON.parse(localStorage.getItem(STORAGE_KEY)) || []);
    } catch {
      setHistory([]);
    }
  }, []);

  function saveHistory(next) {
    setHistory(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  async function send() {
    if (!url.trim() || loading) return;
    setError(null);

    let target;
    try {
      target = buildUrl(url, params);
    } catch {
      setResponse(null);
      setError('That URL is not valid.');
      return;
    }

    const headerObj = rowsToObject(headers);
    const sendsBody = method !== 'GET' && bodyType !== 'none' && body.trim();
    const hasContentType = Object.keys(headerObj).some((k) => k.toLowerCase() === 'content-type');
    if (sendsBody && bodyType === 'json' && !hasContentType) {
      headerObj['Content-Type'] = 'application/json';
    }

    setLoading(true);
    try {
      const res = await fetch('/api/proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method, url: target, headers: headerObj, body: sendsBody ? body : undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');

      setResponse(data);
      const entry = { id: Date.now(), method, url: url.trim(), params, headers, bodyType, body };
      saveHistory([entry, ...history].slice(0, 30));
    } catch (err) {
      setResponse(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function restore(item) {
    setMethod(item.method);
    setUrl(item.url);
    setParams(item.params);
    setHeaders(item.headers);
    setBodyType(item.bodyType);
    setBody(item.body);
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey || e.target.id === 'url')) {
      e.preventDefault();
      send();
    }
  }

  const paramCount = activeRows(params).length;
  const headerCount = activeRows(headers).length;
  const jsonProblem = bodyType === 'json' && body.trim() && !isValidJson(body);

  return (
    <div className="app" onKeyDown={onKeyDown}>
      <History items={history} onSelect={restore} onClear={() => saveHistory([])} />

      <main className="main">
        <div className="request-bar">
          <select
            className={`method-select m-${method}`}
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            aria-label="Method"
          >
            {METHODS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <input
            id="url"
            className="url-input mono"
            placeholder="https://api.example.com/users"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            spellCheck={false}
            autoFocus
          />
          <button className="send" onClick={send} disabled={loading || !url.trim()}>
            {loading ? 'Sending' : 'Send'}
          </button>
        </div>

        <section className="pane">
          <div className="tabs">
            <button className={tab === 'params' ? 'on' : ''} onClick={() => setTab('params')}>
              Params{paramCount > 0 && ` (${paramCount})`}
            </button>
            <button className={tab === 'headers' ? 'on' : ''} onClick={() => setTab('headers')}>
              Headers{headerCount > 0 && ` (${headerCount})`}
            </button>
            <button className={tab === 'body' ? 'on' : ''} onClick={() => setTab('body')}>
              Body
            </button>
          </div>

          <div className="pane-scroll">
            {tab === 'params' && (
              <KeyValueEditor rows={params} onChange={setParams} keyLabel="Name" valueLabel="Value" />
            )}
            {tab === 'headers' && (
              <KeyValueEditor rows={headers} onChange={setHeaders} keyLabel="Header" valueLabel="Value" />
            )}
            {tab === 'body' && (
              <div className="body-editor">
                <div className="radios">
                  {['none', 'json', 'text'].map((t) => (
                    <label key={t}>
                      <input type="radio" name="bodyType" checked={bodyType === t} onChange={() => setBodyType(t)} />
                      {t === 'json' ? 'JSON' : t === 'none' ? 'None' : 'Text'}
                    </label>
                  ))}
                </div>
                {method === 'GET' && bodyType !== 'none' && (
                  <p className="hint">GET requests are sent without a body.</p>
                )}
                {bodyType !== 'none' && (
                  <textarea
                    className="mono"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder={bodyType === 'json' ? '{\n  "name": "Ada"\n}' : 'Request body'}
                    spellCheck={false}
                  />
                )}
                {jsonProblem && <p className="hint warn">This is not valid JSON yet.</p>}
              </div>
            )}
          </div>
        </section>

        <section className="pane response">
          <ResponsePanel response={response} error={error} loading={loading} />
        </section>
      </main>
    </div>
  );
}
