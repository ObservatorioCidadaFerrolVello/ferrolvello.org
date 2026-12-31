(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const query = byId('u-query'), town = byId('u-town'), category = byId('u-cat'), confidence = byId('u-confidence');
  if (!query || !town || !category || !confidence) return;
  const cards = [...document.querySelectorAll('.u-case')], townButtons = [...document.querySelectorAll('.u-town')];
  const result = byId('u-result'), csv = byId('u-csv');
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const empty = byId('u-empty');
  empty.classList.add('u-empty');
  function filter() {
    const words = norm(query.value).split(/\s+/).filter(Boolean);
    let count = 0;
    for (const card of cards) {
      const match = (!town.value || town.value === card.dataset.town) &&
        (!category.value || category.value === card.dataset.category) &&
        (!confidence.value || confidence.value === card.dataset.confidence) &&
        words.every(w => norm(card.textContent).includes(w));
      card.hidden = !match; if (match) count++;
    }
    for (const button of townButtons) button.setAttribute('aria-pressed', String(button.dataset.town === town.value));
    result.textContent = count + (count === 1 ? ' actuación' : ' actuacións') + ' de ' + cards.length;
    empty.hidden = !!count;
    csv.disabled = !count;
  }
  query.addEventListener('input', filter);
  for (const control of [town, category, confidence]) control.addEventListener('change', filter);
  for (const button of townButtons) button.addEventListener('click', () => { town.value = town.value === button.dataset.town ? '' : button.dataset.town; filter(); });
  byId('u-reset').addEventListener('click', () => { for (const control of [query,town,category,confidence]) control.value = ''; filter(); query.focus(); });
  function quote(v) { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g,'""') + '"'; }
  csv.addEventListener('click', async () => {
    const visible = new Set(cards.filter(c => !c.hidden).map(c => c.id));
    if (!visible.size) return;
    try {
      const response = await fetch('urban360-data.json', { cache:'no-cache' });
      if (!response.ok) throw Error('HTTP '+response.status);
      const data = await response.json();
      const columns = ['id','title','town','zone','category','stage','confidence','date','reference','amount','kind','summary','next','sources'];
      const rows = [columns, ...data.filter(r => visible.has(r.id)).map(r => columns.map(k => k === 'sources' ? r.sources.map(s=>s[1]).join(' | ') : r[k]))];
      const blob = new Blob(['\ufeff'+ rows.map(r=>r.map(quote).join(';')).join('\r\n')], {type:'text/csv;charset=utf-8'});
      const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'OCFV_URBAN_360.csv'; document.body.append(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    } catch { result.textContent = 'Non se puido exportar. Descarga o JSON do rexistro ou inténtao de novo.'; }
  });
  filter();
})();
