/* La Nena Pet Shop · dos locales (Sáenz Peña y Barranqueras)
   - Arriba: en qué local estás. El empleado siempre en el suyo; la dueña elige (o "Los dos" para mirar todo junto).
   - Compras > Pasar mercadería entre locales.
   - Datos > Locales (nombre, dirección y WhatsApp de cada uno: el WhatsApp es al que llegan los pedidos del catálogo). */
(function () {
  const locs = () => (typeof ME !== 'undefined' && ME && ME.locales) || [];
  window.nombreLocalVista = () => { const l = locs().find(x => x.id === (ME.local_vista || 0)); return l ? l.nombre : 'los dos locales'; };
  /* stock de cada local (cuando la dueña mira "Los dos") */
  window.stockPorLocal = p => {
    if (locs().length < 2 || ME.local_vista) return '';
    const kg = p.por_kilo ? ' kg' : '';
    return `<div class="muted chico">${locs().map(l => { const n = p.variantes.filter(v => v.activo).reduce((a, v) => a + ((v.stocks || {})[l.id] || 0), 0);
      return `${esc(l.nombre)}: <b class="${n <= 0 ? 'neg' : ''}">${num(n)}${kg}</b>`; }).join(' · ')}</div>`;
  };

  /* menú */
  const compras = MENU.find(m => m.titulo === 'COMPRAS Y STOCK');
  if (compras) compras.sub.splice(1, 0, { id: 'pase', t: 'Pasar mercadería entre locales', i: 'bajar', p: 'productos|compras' });
  const datos = MENU.find(m => m.titulo === 'DATOS');
  if (datos) datos.sub.unshift({ id: 'locales', t: 'Locales', i: 'home', p: 'ADMIN' });
  const prod = MENU.find(m => m.id === 'productos'); if (prod) prod.i = 'huella';

  /* el selector de arriba */
  function pintarSelector() {
    if (typeof ME === 'undefined' || !ME || locs().length < 2) return;
    let el = document.getElementById('locSel');
    if (!el) { el = document.createElement('div'); el.id = 'locSel'; el.className = 'loc-sel'; const t = document.getElementById('topTit'); t.parentNode.insertBefore(el, t.nextSibling); }
    if (ME.local_fijo) { el.innerHTML = `📍 <b>${esc(nombreLocalVista())}</b>`; return; }
    el.innerHTML = `📍 <select id="locSelS" title="En qué local estás">${[{ id: 0, nombre: 'Los dos locales' }, ...locs()].map(l => `<option value="${l.id}" ${l.id === (ME.local_vista || 0) ? 'selected' : ''}>${esc(l.nombre)}</option>`).join('')}</select>`;
    el.querySelector('select').onchange = async e => {
      try { const r = await api('/api/local/elegir', { local_id: +e.target.value }); ME.local_vista = r.local_vista; toast('Ahora estás viendo: ' + r.nombre); ir(actual || 'principal'); }
      catch (x) { fallo(x); }
    };
  }
  const esperar = setInterval(() => { if (typeof ME !== 'undefined' && ME && ME.locales) { clearInterval(esperar); pintarSelector(); } }, 300);

  /* ---------------------------------------------------- pasar mercadería entre locales */
  P.pase = async main => {
    const ls = locs(); if (ls.length < 2) { main.innerHTML = cabecera('bajar', 'Pasar mercadería', '') + '<div class="card">Hay un solo local.</div>'; return; }
    const prods = await api('/api/productos');
    const desde0 = ME.local_fijo || ME.local_vista || ls[0].id, hacia0 = (ls.find(l => l.id !== desde0) || ls[1]).id;
    let items = [];
    main.innerHTML = cabecera('bajar', 'Pasar mercadería entre locales', 'Lo que sale de un local entra en el otro. Queda en Movimientos de stock.') + `
      <div class="card"><div class="g2">
        <div><label>Sale de</label><select id="paDe" ${ME.local_fijo ? 'disabled' : ''}>${ls.map(l => `<option value="${l.id}" ${l.id === desde0 ? 'selected' : ''}>${esc(l.nombre)}</option>`).join('')}</select></div>
        <div><label>Va a</label><select id="paA">${ls.map(l => `<option value="${l.id}" ${l.id === hacia0 ? 'selected' : ''}>${esc(l.nombre)}</option>`).join('')}</select></div>
        <div class="full"><label>Agregar producto</label><input id="paQ" placeholder="Buscá por nombre o código" autocomplete="off"><div id="paRes"></div></div>
      </div>
      <div id="paL" style="margin-top:12px"></div>
      <div class="g2" style="margin-top:10px"><div class="full"><label>Nota (opcional)</label><input id="paN" placeholder="Ej. lo llevó Juan en la camioneta"></div></div>
      <div class="acciones"><button class="btn pri grande" id="paOk">${ico('check')} Pasar mercadería</button></div></div>`;
    const de = () => +$('#paDe').value;
    const stockEn = (v, l) => (v.stocks || {})[l] || 0;
    const todas = prods.filter(p => p.activo).flatMap(p => p.variantes.filter(v => v.activo).map(v => Object.assign({}, v, { desc: p.nombre + (v.nombre ? ' · ' + v.nombre : ''), kg: p.por_kilo, buscar: (p.nombre + ' ' + v.nombre + ' ' + v.codigo + ' ' + (p.marca || '')).toLowerCase() })));
    const pintarL = () => {
      $('#paL').innerHTML = items.length ? `<table class="t"><thead><tr><th>Producto</th><th class="r">Hay en ${esc((ls.find(l => l.id === de()) || {}).nombre)}</th><th class="r">Cantidad</th><th></th></tr></thead><tbody>
        ${items.map((it, i) => `<tr><td>${esc(it.desc)}</td><td class="r">${num(stockEn(it, de()))}${it.kg ? ' kg' : ''}</td>
          <td class="r"><input data-c="${i}" value="${String(it.cant).replace('.', ',')}" inputmode="decimal" style="width:90px;text-align:right"></td><td><button class="btn chico" data-x="${i}">${ico('x')}</button></td></tr>`).join('')}</tbody></table>`
        : '<div class="muted">Todavía no agregaste productos.</div>';
    };
    pintarL();
    $('#paQ').oninput = e => { const t = e.target.value.trim().toLowerCase(); if (!t) { $('#paRes').innerHTML = ''; return; }
      const r = todas.filter(v => t.split(/\s+/).every(w => v.buscar.includes(w))).slice(0, 8);
      $('#paRes').innerHTML = `<div class="lista-res">${r.map(v => `<div class="it" data-v="${v.id}">${esc(v.desc)} <span class="muted chico">· hay ${num(stockEn(v, de()))}${v.kg ? ' kg' : ''}</span></div>`).join('') || '<div class="muted">Nada</div>'}</div>`; };
    $('#paRes').onclick = e => { const x = e.target.closest('[data-v]'); if (!x) return; const v = todas.find(y => y.id === +x.dataset.v);
      if (!items.some(i => i.id === v.id)) items.push(Object.assign({ cant: 1 }, v)); $('#paQ').value = ''; $('#paRes').innerHTML = ''; pintarL(); $('#paQ').focus(); };
    $('#paL').oninput = e => { const c = e.target.closest('[data-c]'); if (c) items[+c.dataset.c].cant = aNum(c.value) || 0; };
    $('#paL').onclick = e => { const x = e.target.closest('[data-x]'); if (x) { items.splice(+x.dataset.x, 1); pintarL(); } };
    $('#paDe').onchange = pintarL;
    $('#paOk').onclick = async () => {
      if (!items.length) return toast('Agregá al menos un producto', 'err');
      try { const r = await api('/api/stock/pase', { desde: de(), hacia: +$('#paA').value, nota: $('#paN').value, items: items.map(i => ({ variante_id: i.id, cantidad: i.cant })) });
        toast(`Listo: ${r.items} producto(s) pasados`); ir('pase'); } catch (x) { fallo(x); }
    };
  };

  /* ---------------------------------------------------- Datos > Locales */
  P.locales = async main => {
    const ls = await api('/api/locales');
    main.innerHTML = cabecera('home', 'Locales', 'El WhatsApp de cada local es al que llegan los pedidos del catálogo online.',
      `<button class="btn pri" id="loN">${ico('plus')} Agregar local</button>`) + `<div class="card"><table class="t"><thead><tr><th>Local</th><th>Dirección</th><th>WhatsApp</th><th class="r">Empleados</th><th></th></tr></thead><tbody>
      ${ls.map(l => `<tr><td><b>${esc(l.nombre)}</b></td><td>${esc(l.direccion || '')}</td><td>${esc(l.whatsapp || '—')}</td><td class="r">${l.usuarios}</td>
        <td class="r"><button class="btn chico" data-e="${l.id}">${ico('lapiz')} Modificar</button></td></tr>`).join('')}</tbody></table></div>`;
    const editar = l => {
      const m = modal(l ? 'Modificar local' : 'Nuevo local', `<div class="g2"><div class="full"><label>Nombre</label><input name="nombre" value="${esc(l ? l.nombre : '')}"></div>
        <div class="full"><label>Dirección</label><input name="direccion" value="${esc(l ? l.direccion : '')}"></div>
        <div><label>WhatsApp (con característica)</label><input name="whatsapp" value="${esc(l ? l.whatsapp : '')}" placeholder="Ej. 3624 759699" inputmode="tel"></div></div>`,
        `<button class="btn" data-cerrar>Cancelar</button><button class="btn pri" id="loOk">${ico('check')} Guardar</button>`, '', 'home');
      $('#loOk', m).onclick = async () => { const d = leer($('.mb', m)); if (l) d.id = l.id;
        try { await api('/api/locales', d); m.cerrar(); toast('Local guardado'); ME = await api('/api/me'); ir('locales'); } catch (x) { fallo(x); } };
    };
    $('#loN').onclick = () => editar(null);
    main.onclick = e => { const b = e.target.closest('[data-e]'); if (b) editar(ls.find(x => x.id === +b.dataset.e)); };
  };
})();
