import React, { useEffect, useState } from 'react';

async function request(path, options) {
  const response = await fetch('/api' + path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return { data, source: response.headers.get('X-Cache') };
}

export default function App() {
  const [branches, setBranches] = useState([]);
  const [branch, setBranch] = useState('');
  const [rows, setRows] = useState([]);
  const [draft, setDraft] = useState({});
  const [source, setSource] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    request('/branches').then(({ data }) => {
      setBranches(data);
      if (data.length) setBranch(String(data[0].id));
    }).catch(err => setError(err.message));
  }, []);

  useEffect(() => {
    if (!branch) return;
    let current = true;
    setLoaded(false); setRows([]); setDraft({}); setSource(''); setError('');
    request('/branches/' + branch + '/inventory').then(({ data, source }) => {
      if (current) { setRows(data); setSource(source); }
    }).catch(err => { if (current) setError(err.message); })
      .finally(() => { if (current) setLoaded(true); });
    return () => { current = false; };
  }, [branch, revision]);

  const updates = rows.filter(row => Object.hasOwn(draft, row.productId) &&
    (draft[row.productId] === '' || Number(draft[row.productId]) !== row.quantity))
    .map(row => ({ productId: row.productId, quantity: draft[row.productId] }));
  const invalid = updates.some(item => item.quantity === '' || !Number.isInteger(Number(item.quantity)) ||
    Number(item.quantity) < 0 || Number(item.quantity) > 1000000);

  async function save(event) {
    event.preventDefault();
    if (!updates.length || invalid || busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const { data } = await request('/branches/' + branch + '/inventory/batch', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates: updates.map(item => ({ ...item, quantity: Number(item.quantity) })) })
      });
      setNotice('Saved ' + data.updated + ' inventory records.');
      setLoaded(false);
      setRevision(value => value + 1);
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  }

  return (
    <main>
      <header><div><div className="brand">SYSTEM <span>X</span></div><h1>Inventory overview</h1><p>Manage stock across three simulated physical zones.</p></div><span className="tag">Synthetic data</span></header>
      <section className="toolbar" aria-label="Branch controls">
        <label htmlFor="branch">Physical zone</label>
        <select id="branch" value={branch} disabled={busy} onChange={e => { setLoaded(false); setNotice(''); setBranch(e.target.value); }}>
          {!branches.length && <option value="">Loading zones…</option>}
          {branches.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <button type="button" className="secondary" disabled={!branch || busy || !loaded} onClick={() => { setNotice(''); setLoaded(false); setRevision(v => v + 1); }}>Refresh</button>
        <span className="source">{source === 'HIT' ? 'Redis cache' : source === 'MISS' ? 'Database read' : ''}</span>
      </section>
      <section className="metrics" aria-label="Inventory totals">
        <article><p>Products tracked</p><strong>{loaded ? rows.length : '—'}</strong></article>
        <article><p>Units in stock</p><strong>{loaded ? rows.reduce((sum, row) => sum + row.quantity, 0).toLocaleString() : '—'}</strong></article>
        <article><p>Low stock (under 10)</p><strong>{loaded ? rows.filter(row => row.quantity < 10).length : '—'}</strong></article>
      </section>
      {error && <p className="error" role="alert">{error}</p>}
      {notice && <p className="notice" role="status">{notice}</p>}
      <form className="panel" onSubmit={save}>
        <div className="panelhead"><div><h2>Stock register</h2><p>Edit quantities, then save all changes as one batch.</p></div><button type="submit" disabled={!loaded || busy || !updates.length || invalid}>{busy ? 'Saving…' : 'Save changes (' + updates.length + ')'}</button></div>
        {!loaded && !error && <p className="empty" role="status">Loading inventory…</p>}
        {loaded && rows.length === 0 && !error && <p className="empty">No inventory records.</p>}
        <div className="tablewrap"><table><thead><tr><th>SKU</th><th>Product</th><th>Current stock</th><th>Status</th><th>New quantity</th></tr></thead>
          <tbody>{rows.map(row => <tr key={row.productId}>
            <td className="sku">{row.sku}</td><td>{row.name}</td><td>{row.quantity}</td>
            <td><span className={'stock ' + (row.quantity === 0 ? 'out' : row.quantity < 10 ? 'low' : 'ok')}>{row.quantity === 0 ? 'Out of stock' : row.quantity < 10 ? 'Low stock' : 'In stock'}</span></td>
            <td><input type="number" min="0" max="1000000" step="1" aria-label={'New quantity for ' + row.name} value={draft[row.productId] ?? row.quantity} disabled={busy || !loaded} onChange={e => setDraft(old => ({ ...old, [row.productId]: e.target.value }))}/></td>
          </tr>)}</tbody>
        </table></div>
        {invalid && <p className="error" role="alert">Quantities must be whole numbers between 0 and 1,000,000.</p>}
      </form>
    </main>
  );
}
