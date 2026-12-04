export default function History({ items, onSelect, onClear }) {
  return (
    <aside className="sidebar">
      <div className="brand">Mini Postman</div>
      <div className="side-head">
        <span>History</span>
        {items.length > 0 && (
          <button className="link-btn" onClick={onClear}>
            Clear
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="side-empty">Requests you send will show up here.</p>
      ) : (
        <ul className="history">
          {items.map((item) => (
            <li key={item.id}>
              <button onClick={() => onSelect(item)} title={item.url}>
                <span className={`method m-${item.method}`}>{item.method}</span>
                <span className="history-url mono">{item.url.replace(/^https?:\/\//, '')}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
