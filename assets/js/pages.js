/* Page scripts: shop listing and product page */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const qs = new URLSearchParams(location.search);
  const img = (n) => `assets/img/${n}.webp`;

  /* ---------- Shop ---------- */
  const grid = $('#shop-grid');
  if (grid) {
    const st = { cat: qs.get('c') || '', edit: qs.get('edit') || '', q: (qs.get('q') || '').toLowerCase(), wish: qs.has('wish'), sort: 'rec' };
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
    function render() {
      const wish = (() => { try { return JSON.parse(localStorage.getItem('pbp2-wish')) || []; } catch { return []; } })();
      let list = PBP.products.filter((p) => (!st.cat || p.cat === st.cat) && (!st.edit || p.line === st.edit) && (!st.wish || wish.includes(p.id)) &&
        (!st.q || (p.name + ' ' + p.line + ' ' + p.cat).toLowerCase().includes(st.q)));
      if (st.sort === 'lo') list.sort((a, b) => a.price - b.price);
      if (st.sort === 'hi') list.sort((a, b) => b.price - a.price);
      const c = PBP.categories.find((x) => x.id === st.cat);
      $('#title').textContent = st.wish ? 'Wishlist' : st.q ? `“${st.q}”` : c ? c.name : st.edit || 'Shop All';
      $('#count').textContent = `${list.length} product${list.length === 1 ? '' : 's'}`;
      grid.innerHTML = list.length ? list.map(PBP.card).join('') : `<p class="none">${st.wish ? 'Nothing saved yet' : 'Nothing here yet'}</p>`;
      PBP.syncWish();
    }
    render();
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
