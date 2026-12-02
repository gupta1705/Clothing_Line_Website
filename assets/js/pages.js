/* Page scripts: shop listing and product page */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const qs = new URLSearchParams(location.search);
  const img = (n) => `assets/img/${n}.webp`;

  /* ---------- Shop ---------- */
  const grid = $('#shop-grid');
  if (grid) {
    const st = { cat: qs.get('c') || '', edit: qs.get('edit') || '', q: (qs.get('q') || '').toLowerCase(), wish: qs.has('wish'), sort: 'rec', sizes: new Set(), cols: new Set(), price: '' };
    const links = $('#links');
    const edits = [['Phulera Everyday', 'Phulera Drops'], ['Pradhan Office Edit', 'Office Edit'], ['Festive Edit', 'Festive Edit'], ['Loom Fresh', 'Loom Fresh'], ['Gifting', 'Shaadi Gifting']];
    links.innerHTML = `<button data-k="all" aria-pressed="${!st.cat && !st.edit && !st.wish}">All</button>`
      + PBP.categories.map((c) => `<button data-c="${c.id}" aria-pressed="${c.id === st.cat}">${c.name}</button>`).join('')
      + edits.map(([id, n]) => `<button data-e="${id}" aria-pressed="${id === st.edit}">${n}${id === 'Gifting' ? '<span class="tag">Free wrap</span>' : ''}</button>`).join('')
      + `<button data-w aria-pressed="${st.wish}">Wishlist</button>`;
    links.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      Object.assign(st, { cat: b.dataset.c || '', edit: b.dataset.e || '', wish: b.hasAttribute('data-w'), q: '' });
      $$('button', links).forEach((x) => x.setAttribute('aria-pressed', x === b));
      history.replaceState(null, '', 'shop.html' + (st.cat ? '?c=' + st.cat : st.edit ? '?edit=' + encodeURIComponent(st.edit) : st.wish ? '?wish=1' : ''));
      render();
    });
    $('#sort').addEventListener('change', (e) => { st.sort = e.target.value; render(); });

    /* filter panel: size, colour and price; results update behind it as you pick */
    const PRICES = [['u1500', 'Under ₹1,500', (n) => n < 1500], ['1500', '₹1,500 to ₹2,499', (n) => n >= 1500 && n < 2500], ['2500', '₹2,500 to ₹3,999', (n) => n >= 2500 && n < 4000], ['4000', '₹4,000 and above', (n) => n >= 4000]];
    const allSizes = [...new Set(PBP.products.flatMap((p) => p.sizes))];
    const usedCols = PBP.colours.filter((c) => PBP.products.some((p) => p.colour === c.id));
    const fg = $('#fgroups');
    fg.innerHTML = `<fieldset><legend>Size</legend><div class="fopts">${allSizes.map((s) => `<button type="button" data-fs="${s}" aria-pressed="false">${s}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Colour</legend><div class="fopts">${usedCols.map((c) => `<button type="button" data-fc="${c.id}" aria-pressed="false"><i style="background:${c.hex}"></i>${c.name}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Price</legend><div class="fopts col">${PRICES.map(([id, n]) => `<button type="button" data-fp="${id}" aria-pressed="false">${n}</button>`).join('')}</div></fieldset>`;
    const syncF = () => {
      $$('[data-fs]', fg).forEach((b) => b.setAttribute('aria-pressed', st.sizes.has(b.dataset.fs)));
      $$('[data-fc]', fg).forEach((b) => b.setAttribute('aria-pressed', st.cols.has(b.dataset.fc)));
      $$('[data-fp]', fg).forEach((b) => b.setAttribute('aria-pressed', st.price === b.dataset.fp));
      const n = st.sizes.size + st.cols.size + (st.price ? 1 : 0);
      $('.fct').textContent = n ? ` (${n})` : '';
    };
    const toggle = (set, v) => (set.has(v) ? set.delete(v) : set.add(v));
    fg.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.fs) toggle(st.sizes, b.dataset.fs);
      if (b.dataset.fc) toggle(st.cols, b.dataset.fc);
      if (b.dataset.fp) st.price = st.price === b.dataset.fp ? '' : b.dataset.fp;
      syncF(); render();
    });
    const clearF = () => { st.sizes.clear(); st.cols.clear(); st.price = ''; syncF(); render(); };
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-filters]')) PBP.open('filters');
      if (e.target.closest('[data-fclear]')) clearF();
    });

    /* empty states: say why, give a way out, and show a few pieces */
    const picks = () => PBP.products.slice(0, 4).map(PBP.card).join('');
    const empty = (msg, sub, action) => `<div class="none"><p class="nt">${msg}</p><p>${sub}</p>${action}</div><p class="none-k">You might like</p>${picks()}`;

    function render() {
      const wish = (() => { try { return JSON.parse(localStorage.getItem('pbp2-wish')) || []; } catch { return []; } })();
      const pr = PRICES.find(([id]) => id === st.price);
      let list = PBP.products.filter((p) => (!st.cat || p.cat === st.cat) && (!st.edit || p.line === st.edit) && (!st.wish || wish.includes(p.id)) && PBP.match(p, st.q)
        && (!st.sizes.size || p.sizes.some((s) => st.sizes.has(s))) && (!st.cols.size || st.cols.has(p.colour)) && (!pr || pr[2](p.price)));
      if (st.sort === 'lo') list.sort((a, b) => a.price - b.price);
      if (st.sort === 'hi') list.sort((a, b) => b.price - a.price);
      const c = PBP.categories.find((x) => x.id === st.cat);
      $('#title').textContent = st.wish ? 'Wishlist' : st.q ? `“${st.q}”` : c ? c.name : (edits.find(([id]) => id === st.edit) || [])[1] || st.edit || 'Shop All';
      $('#count').textContent = `${list.length} product${list.length === 1 ? '' : 's'}`;
      const filtered = st.sizes.size || st.cols.size || st.price;
      grid.innerHTML = list.length ? list.map(PBP.card).join('')
        : filtered ? empty('Nothing matches these filters', 'Try fewer sizes or colours, or a wider price.', '<button class="btn" type="button" data-fclear>Clear filters</button>')
        : st.wish ? empty('Nothing saved yet', 'Tap the heart on any piece to keep it here.', '<a class="btn" href="shop.html">Shop all</a>')
        : st.q ? empty(`No pieces match “${st.q}”`, 'Try kurta, shirt, sweater or gift.', '<a class="btn" href="shop.html">Shop all</a>')
        : empty('Nothing here yet', 'New pieces are on the loom.', '<a class="btn" href="shop.html">Shop all</a>');
      const fs = $('[data-fshow]'); if (fs) fs.textContent = `Show ${list.length} product${list.length === 1 ? '' : 's'}`;
      PBP.syncWish();
    }
    syncF(); render();
  }
  /* ---------- Product ---------- */
  const pdp = $('#pdp');
  if (pdp) {
    const p = PBP.byId(qs.get('id')) || PBP.products[0];
    const cat = PBP.categories.find((c) => c.id === p.cat);
    const col = PBP.colours.find((c) => c.id === p.colour);
    document.title = `${p.name} | Pradhan by Panchayat`;
    const canon = document.createElement('link'); canon.rel = 'canonical'; canon.href = new URL(`product.html?id=${p.id}`, location.href).href;
    const ld = document.createElement('script'); ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, image: new URL(img(p.img), location.href).href, brand: { '@type': 'Brand', name: 'Pradhan by Panchayat' }, offers: { '@type': 'Offer', price: p.price, priceCurrency: 'INR', availability: 'https://schema.org/InStock', url: canon.href } });
    document.head.append(canon, ld);
    let size = p.sizes.length === 1 ? p.sizes[0] : '';
    const others = PBP.products.filter((x) => x.id !== p.id);
    const voices = { sweaters: ['Pradhan ji', 'r01', 'Panchayat meeting or a wedding, this never lets me down.'], shirts: ['Sachiv ji', 'r02', 'Fine for the office. Even better on the bike to Phulera.'], kurtas: ['Prahlad Cha', 'r03', 'Cloth is only good when a village’s hands have made it.'], 'nehru-jackets': ['Pradhan ji', 'r09', 'Wear it once to a shaadi and everyone asks who the Pradhan is.'], pajamas: ['Vikas', 'r04', 'For the evenings when the panchayat office is finally shut.'], gifts: ['Sachiv ji', 'r02', 'Sent one home to Papa. He called twice.'] };
    const [who, face, line] = voices[p.cat] || voices.shirts;
    /* headline: the character or first word light, the garment bold */
    const w = p.name.split(' '); let k = w.findIndex((x) => x === 'ji' || x === 'Cha') + 1; if (!k) k = w[0] === 'The' ? 2 : 1;
    const title = `<span class="lt">${w.slice(0, k).join(' ')}</span> <b>${w.slice(k).join(' ')}</b>`;
    /* optional details: each shows only once data.js has it (maker, village, cloth, care, model) */
    const story = p.maker ? `<div class="story"><b>Made by ${p.maker}${p.village ? ', ' + p.village : ''}</b>${p.cloth ? `<p>${p.cloth}</p>` : ''}</div>` : '';
    const fabric = [p.cloth && !p.maker ? `<p>${p.cloth}</p>` : '', p.care ? `<p><b>Care</b> ${p.care}</p>` : '', p.model ? `<p><b>Fit on the model</b> ${p.model}</p>` : ''].join('');
    /* gallery: the photo, then a closer look at the cloth (the only honest views until product photography arrives) */
    const shots = [{ alt: p.name, b: 1, pos: '50% 50%' }, { alt: `${p.name}, closer look`, b: 1.6, pos: '50% 50%', oy: '85%' }];
    pdp.innerHTML = `
      <div class="pgal">
        <div class="pg-track">${shots.map((s, i) => `<figure class="pg" style="--b:${s.b}${s.oy ? ';--oy:' + s.oy : ''}"><img src="${img(p.img)}" alt="${s.alt}" width="480" height="640" style="object-position:${s.pos}"${i ? ' loading="lazy"' : ''}></figure>`).join('')}</div>
        <div class="pg-dots" aria-hidden="true">${shots.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>
        <button class="heart" data-wish="${p.id}" aria-pressed="false" aria-label="Save to wishlist">${PBP.HEART}</button>
      </div>
      <div class="pinfo">
        <div class="crumb"><a href="shop.html">Shop</a> / <a href="shop.html?c=${cat.id}">${cat.name}</a></div>
        <h1>${title}</h1>
        <div class="price">${PBP.inr(p.price)}<small>MRP inclusive of all taxes</small></div>
        <div class="offer"><b>Shaadi gifting</b>Free gift wrap, a handwritten note and a price-free invoice on this piece.</div>
        <div class="lbl"><span>Selected colour · <b>${col.name}</b></span></div>
        <div class="swatch"><img src="${img(p.img)}" alt="${col.name}" width="480" height="640"></div>
        <div class="lbl"><span>Select size</span><a href="#size-guide" onclick="document.getElementById('size-guide').open=true">Size guide</a></div>
        <div class="sizes" role="group" aria-label="Size">${p.sizes.map((s) => `<button data-s="${s}" aria-pressed="${s === size}">${s}</button>`).join('')}</div>
        <p class="size-err" role="alert"></p>
        <div class="ship">FREE delivery across India</div>
        <button class="btn" id="padd">Add to bag</button>
        ${story}
        <div class="acc">
          <details open><summary>Delivery</summary><div class="pin" style="margin-top:10px"><input placeholder="Enter pincode" inputmode="numeric" aria-label="Pincode" maxlength="6"><button type="button" data-soon="Delivery dates appear at launch">Check</button></div></details>
          <details><summary>Description &amp; fit</summary><p>${p.craft} ${p.fit}</p></details>
          ${fabric ? `<details><summary>Fabric &amp; care</summary>${fabric}</details>` : ''}
          <details id="size-guide"><summary>Size guide</summary><p>Buying for Papa? Measure a shirt or kurta he already loves, flat across the chest, and double it.</p><table class="size-table"><tr><th>Size</th><th>Chest (in)</th><th>Length (in)</th></tr><tr><td>S</td><td>38</td><td>28</td></tr><tr><td>M</td><td>40</td><td>29</td></tr><tr><td>L</td><td>42</td><td>30</td></tr><tr><td>XL</td><td>44</td><td>31</td></tr><tr><td>XXL</td><td>46</td><td>32</td></tr></table></details>
          <details><summary>Returns</summary><p>Easy size exchange within 15 days. Gift orders can be exchanged by the person who receives them.</p></details>
        </div>
        <div class="char"><img src="assets/img/ring/${face}.webp" alt="" width="56" height="56" loading="lazy"><div><b>Straight from Phulera · ${who}</b><q>${line}</q></div></div>
      </div>`;

    /* phones: a bar with price, size and Add to bag stays at the bottom once the main button scrolls away */
    const bar = document.createElement('div'); bar.className = 'pbar';
    bar.innerHTML = `<div><b>${PBP.inr(p.price)}</b><span class="pbar-s"></span></div><button class="btn" type="button" data-padd>Add to bag</button>`;
    document.body.append(bar);
    const padd = $('#padd'), err = $('.size-err', pdp), sizes = $('.sizes', pdp);
    const showSize = () => { $('.pbar-s', bar).textContent = size ? `Size ${size}` : 'Pick a size'; };
    showSize();
    addEventListener('scroll', () => document.body.classList.toggle('pbar-on', padd.getBoundingClientRect().bottom < 0), { passive: true });

    const add = () => {
      if (!size) {
        err.textContent = 'Pick a size first';
        sizes.classList.remove('err'); void sizes.offsetWidth; sizes.classList.add('err');
        sizes.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
        return;
      }
      PBP.add({ id: p.id, name: p.name, price: p.price, img: p.img, size, qty: 1 });
      const btns = [padd, $('[data-padd]', bar)];
      btns.forEach((b) => { b.textContent = 'Added ✓'; b.classList.add('done'); });
      setTimeout(() => btns.forEach((b) => { b.textContent = 'Add to bag'; b.classList.remove('done'); }), 1800);
      PBP.openCart();
    };
    bar.addEventListener('click', (e) => { if (e.target.closest('[data-padd]')) add(); });
    pdp.addEventListener('click', (e) => {
      const b = e.target.closest('[data-s]');
      if (b) { size = b.dataset.s; $$('[data-s]', pdp).forEach((x) => x.setAttribute('aria-pressed', x === b)); err.textContent = ''; sizes.classList.remove('err'); showSize(); }
      if (e.target.closest('#padd')) add();
    });

    /* gallery: swipe on phones (scroll snap, dots follow); click to zoom on desktop, the zoom follows the pointer */
    const track = $('.pg-track', pdp), dots = $$('.pg-dots i', pdp);
    track.addEventListener('scroll', () => { const i = Math.round(track.scrollLeft / track.clientWidth); dots.forEach((d, k2) => d.classList.toggle('on', k2 === i)); }, { passive: true });
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const pan = (e, f) => { const r = f.getBoundingClientRect(); f.style.setProperty('--ox', ((e.clientX - r.left) / r.width * 100) + '%'); f.style.setProperty('--oy', ((e.clientY - r.top) / r.height * 100) + '%'); };
    track.addEventListener('click', (e) => {
      const f = e.target.closest('.pg'); if (!f || !fine.matches) return;
      f.classList.toggle('zoom'); if (f.classList.contains('zoom')) pan(e, f);
    });
    track.addEventListener('mousemove', (e) => { const f = e.target.closest('.pg.zoom'); if (f) pan(e, f); });
    track.addEventListener('mouseleave', () => $$('.pg.zoom', track).forEach((f) => f.classList.remove('zoom')));
    $('#more').innerHTML = others.filter((x) => x.cat === p.cat).concat(others.filter((x) => x.cat !== p.cat)).slice(0, 5).map(PBP.card).join('');
    PBP.syncWish();
  }
})();
