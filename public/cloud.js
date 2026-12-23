/* Supabase storage behind the same small interface the CRM uses: collection().onSnapshot, doc().set, doc().delete */
let sb = null;
const store = new Map(), subs = new Map();  // collection -> Map(id -> data), collection -> [callback, onError]
let channel = null, loadedAt = 0, loading = null;
const fail = e => { const x = new Error(e.message || 'Request failed'); x.code = e.code || 'offline'; return x };
const emit = c => { const m = store.get(c) || new Map(); subs.get(c)?.[0]({ metadata: { fromCache: false }, docs: [...m].map(([id, d]) => ({ id, data: () => d })) }) };
async function loadAll() {
  if (loading) return loading;
  return loading = (async () => {
    const all = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from('records').select('collection,id,data').order('collection').order('id').range(from, from + 999);
      if (error) throw fail(error);
      all.push(...data); if (data.length < 1000) break;
    }
    store.clear(); for (const r of all) { if (!store.has(r.collection)) store.set(r.collection, new Map()); store.get(r.collection).set(r.id, r.data) }
    loadedAt = Date.now(); for (const c of subs.keys()) emit(c);
  })().finally(() => { loading = null });
}
function listen() {
  let first = true;
  channel = sb.channel('records').on('postgres_changes', { event: '*', schema: 'public', table: 'records' }, p => {
    const r = p.eventType === 'DELETE' ? p.old : p.new; if (!r?.collection) return;
    if (!store.has(r.collection)) store.set(r.collection, new Map());
    p.eventType === 'DELETE' ? store.get(r.collection).delete(r.id) : store.get(r.collection).set(r.id, r.data);
    emit(r.collection);
  }).subscribe(s => { if (s === 'SUBSCRIBED') { if (!first) loadAll().catch(() => {}); first = false } });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && loadedAt && Date.now() - loadedAt > 12e4) loadAll().catch(() => {}) });
addEventListener('online', () => { if (loadedAt) loadAll().catch(() => {}) });
const cloudDb = {
  collection: c => ({ limit: () => ({ onSnapshot(cb, onError) {
    subs.set(c, [cb, onError]);
    if (loadedAt) emit(c); else loadAll().catch(e => subs.get(c)?.[1]?.(e));
    if (!channel) listen();
  } }) }),
  doc(k) {
    const i = k.indexOf('/'), collection = k.slice(0, i), id = k.slice(i + 1);
    return {
      async set(data) {
        const { data: ok, error } = await sb.from('records').upsert({ collection, id, data }).select('id');
        if (error) throw fail(error); if (!ok?.length) throw fail({ code: 'not saved' });
        if (!store.has(collection)) store.set(collection, new Map()); store.get(collection).set(id, data);
      },
      async delete() {
        const { error } = await sb.from('records').delete().eq('collection', collection).eq('id', id);
        if (error) throw fail(error); store.get(collection)?.delete(id);
      }
    };
  },
  async bulk(rows) { for (let i = 0; i < rows.length; i += 200) { const { error } = await sb.from('records').upsert(rows.slice(i, i + 200)); if (error) throw fail(error) } await loadAll() }
};
window.claude = { use: async n => n === 'db' ? cloudDb : n === 'downloads' ? { async save({ filename, data }) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/octet-stream' })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4) } } : null };
