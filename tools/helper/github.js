/* 我的特教小助理：GitHub 版專用。
   在 Claude 以外開啟時，用瀏覽器本身的功能代替 Claude 的儲存、下載和 AI。
   資料只存在這台裝置的這個瀏覽器，不會上傳。 */
(() => {
  if (window.claude?.use) return;
  const K = 'helper.v1.', subs = {}, BLOBS = window.BLOBS = {};
  const read = c => { try { return JSON.parse(localStorage.getItem(K + c)) || {}; } catch (e) { return {}; } };
  const write = (c, o) => { localStorage.setItem(K + c, JSON.stringify(o)); };
  const fire = c => { const o = read(c); (subs[c] || []).forEach(f => f({ docs: Object.entries(o).map(([id, d]) => ({ id, data: () => d })) })); };
  const split = p => { const i = p.lastIndexOf('/'); return [p.slice(0, i), p.slice(i + 1)]; };
  const db = {
    doc: p => { const [c, id] = split(p); return {
      set: async d => { const o = read(c); o[id] = d; write(c, o); fire(c); },
      delete: async () => { const o = read(c); delete o[id]; write(c, o); fire(c); } }; },
    collection: c => ({ onSnapshot: f => { (subs[c] ??= []).push(f); setTimeout(() => fire(c)); } })
  };
  addEventListener('storage', e => { if (e.key?.startsWith(K)) fire(e.key.slice(K.length)); });

  // 圖片存在 IndexedDB
  const idb = new Promise((y, n) => { const r = indexedDB.open('helper-pics', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); });
  const tx = async (m, f) => { const d = await idb; return new Promise((y, n) => { const t = d.transaction('p', m), r = f(t.objectStore('p')); t.oncomplete = () => y(r?.result); t.onerror = t.onabort = () => n(t.error); }); };
  const pics = (async () => { const k = await tx('readonly', s => s.getAllKeys()), v = await tx('readonly', s => s.getAll()); k.forEach((x, i) => BLOBS[x] = URL.createObjectURL(v[i])); })().catch(() => {});
  const assets = {
    upload: async b => { const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); await tx('readwrite', s => s.put(b, id)); BLOBS[id] = URL.createObjectURL(b); return { id }; },
    delete: async id => { await tx('readwrite', s => s.delete(id)); if (BLOBS[id]) URL.revokeObjectURL(BLOBS[id]); delete BLOBS[id]; }
  };
  const downloads = { save: async ({ filename, data }) => { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])), a = document.createElement('a'); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); } };

  // AI：複製指令到 Gemini，再把結果貼回來
  const relay = (text, signal) => new Promise((yes, no) => {
    const d = document.createElement('dialog'); d.id = 'relay'; d.setAttribute('aria-labelledby', 'rlH');
    d.innerHTML = '<h3 id="rlH">請 Gemini 幫忙</h3><ol><li>按「複製指令並開啟 Gemini」，貼上後送出。</li><li>等它寫完，複製整個回答。</li><li>回到這裡貼上，按「放進小助理」。</li></ol><p class="m">送出前請確認指令裡沒有學生姓名或個資。</p><div class="row"><a class="bt go" id="rlC" href="https://gemini.google.com/app" target="_blank" rel="noopener">複製指令並開啟 Gemini</a></div><label for="rlQ">指令</label><textarea id="rlQ" rows="4" readonly></textarea><label for="rlA">把回答貼在這裡</label><textarea id="rlA" rows="6"></textarea><p class="err" id="rlE" role="status"></p><div class="row"><button type="button" class="go" id="rlY">放進小助理</button><button type="button" id="rlN">取消</button></div>';
    document.body.append(d); const q = s => d.querySelector(s); q('#rlQ').value = text;
    let over = false; const end = (f, v) => { if (over) return; over = true; signal?.removeEventListener('abort', stop); d.close(); d.remove(); f(v); };
    const stop = () => end(no, { code: 'cancelled' });
    q('#rlC').onclick = () => { const t = q('#rlQ'); t.focus(); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} navigator.clipboard?.writeText(text).catch(() => { if (!ok) q('#rlE').textContent = '沒有複製成功，請長按指令框自己複製。'; }); };
    q('#rlY').onclick = () => { const v = q('#rlA').value.trim(); if (!v) { q('#rlE').textContent = '請先貼上 Gemini 的回答。'; q('#rlA').focus(); return; } end(yes, v); };
    q('#rlN').onclick = stop; d.addEventListener('cancel', e => { e.preventDefault(); stop(); });
    if (signal?.aborted) return stop(); signal?.addEventListener('abort', stop); d.showModal();
  });
  const flat = m => typeof m == 'string' ? m : m.length == 1 ? m[0].content : m.map(x => (x.role == 'user' ? '【我的要求】\n' : '【你之前的回答】\n') + x.content).join('\n\n');
  const sample = async (m, o = {}) => {
    const t = flat(m); if (/^請用 SVG/.test(t)) throw new Error('GitHub 版不畫 SVG');
    let r = await relay(t, o.signal); r = r.replace(/^```\w*\n([\s\S]*?)\n```$/, '$1'); o.onText?.({ text: r, delta: r }); return { text: r, truncated: false };
  };
  sample.json = async (m, o) => { const r = (await sample(flat(m) + '\n\n只輸出 JSON，不要其他文字。', o)).text; return JSON.parse(r.match(/[[{][\s\S]*[\]}]/)[0]); };
  sample.limits = async () => ({ images: false });
  const embed = { render: async el => { el.style.height = 'auto'; el.innerHTML = '<p class="m">GitHub 版不能直接顯示上課百寶箱，請按上面的「另開全螢幕」，並登入你的 Claude。</p>'; } };

  const N = { db, assets, downloads, sample, embed, user: { id: async () => 'me' } };
  window.claude = { use: async n => { if (n == 'db') await pics; return N[n] || null; } };
})();
