import re
"""Pradhan by Panchayat: builds the static pages from shared partials. Run: python build.py"""
import hashlib
from pathlib import Path

ROOT = Path(__file__).parent
# shortcut: GitHub Pages address, swap for the real domain when it is bought (canonical, OG and sitemap use it)
SITE = 'https://gupta1705.github.io/Clothing_Line_Website/'
PREVIEW = True  # flip to False when the real catalogue and prices are in data.js
TBC = lambda s: f'<mark class="tbc">{s}</mark>'  # placeholder TVF must fill before launch
CONTACT = {'entity': TBC('Registered company name'), 'address': TBC('Registered office address, Mumbai'), 'email': TBC('care@ email'),
           'phone': TBC('Customer care phone'), 'gstin': TBC('GSTIN'), 'hours': 'Monday to Saturday, 10 am to 6 pm'}


def ver(f):
    return hashlib.md5((ROOT / f).read_bytes()).hexdigest()[:8]


def svg(body, sw='1.4'):
    return f'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{body}</svg>'


I = {
    'menu': svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    'search': svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    'bag': svg('<path d="M5 8h14l-1 13H6Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    'heart': svg('<path d="M12 20s-7-4.4-9.2-9A4.9 4.9 0 0 1 12 6.2 4.9 4.9 0 0 1 21.2 11C19 15.6 12 20 12 20Z"/>'),
    'user': svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    'close': svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    'home': svg('<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4Z"/>'),
    'new': svg('<path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5Z"/>'),
    'next': svg('<path d="m9 6 6 6-6 6"/>', '1.8'),
}

CATS = [('kurtas', 'Kurtas', 'p-cotton-kurta'), ('shirts', 'Shirts', 'p-check-shirt'), ('nehru-jackets', 'Nehru Jackets', 'p-nehru-jacket'),
        ('sweaters', 'Half Sweaters', 'p-half-sweater'), ('pajamas', 'Pajamas', 'p-pajama'), ('gifts', 'Gift Sets', 'p-gift-box')]

LOGO = '<span class="logo" aria-label="Pradhan by Panchayat"><span class="w" aria-hidden="true">PRADHAN</span><span class="s" aria-hidden="true">BY PANCHAYAT</span></span>'


def head(title, desc, preload=''):
    return f'''<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#f6efe2">
<link rel="icon" href="assets/img/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/img/icon-180.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;700&display=swap">
{preload}<link rel="stylesheet" href="assets/css/site.css?v={ver('assets/css/site.css')}">
</head>
'''


def header(active):
    cats = ''.join(f'<a href="shop.html?c={c}">{n}<span>›</span></a>' for c, n, _ in CATS)
    return f'''<a class="sr-only" href="#main">Skip to content</a>
<header class="hdr">
  <div class="l"><button class="ib" data-menu aria-label="Menu">{I['menu']}</button></div>
  <a href="store.html" aria-label="Pradhan by Panchayat store home">{LOGO}</a>
  <div class="icons">
    <button class="ib" data-search aria-label="Search">{I['search']}</button>
    <button class="ib" data-open-cart aria-label="Bag">{I['bag']}<span class="ct" data-count></span></button>
    <button class="ib hide-m" data-wishlist aria-label="Wishlist">{I['heart']}<span class="ct" data-wcount></span></button>
    <button class="ib hide-m" data-soon="Accounts open at launch. Guest checkout needs none" aria-label="Account">{I['user']}</button>
  </div>
</header>
<nav class="menu" id="menu" aria-label="Menu">
  <div class="top">{LOGO}<button class="ib" data-close aria-label="Close menu">{I['close']}</button></div>
  <h4>MEN</h4>{cats}<a href="shop.html">Shop All<span>›</span></a>
  <h4>EDITS</h4><a href="shop.html?edit=Phulera%20Everyday">Phulera Drops<span class="tag">NEW</span></a><a href="shop.html?edit=Pradhan%20Office%20Edit">Office Edit<span>›</span></a><a href="shop.html?edit=Festive%20Edit">Festive Edit<span>›</span></a><a href="shop.html?edit=Gifting">Shaadi Gifting<span class="tag">FREE WRAP</span></a>
  <h4>WOMEN</h4><a href="#" class="soon" data-soon="Women’s wear is coming soon">Coming soon<span>›</span></a>
  <h4>MORE</h4><a href="about.html">About Pradhan<span>›</span></a><a href="shop.html?wish=1">Wishlist<span>›</span></a><a href="lab/index.html">Experimental pages<span class="tag">LAB</span></a>
</nav>
<div class="search" id="search"><form action="shop.html" role="search"><input id="search-q" name="q" type="search" placeholder="Search for kurtas, shirts…" aria-label="Search products"><button class="btn" type="submit">Search</button><button class="ib" type="button" data-close aria-label="Close search">{I['close']}</button></form><div class="sres" id="sres" aria-live="polite"></div></div>
'''


def footer(active):
    tags = ' '.join(f'<a href="shop.html?c={c}">{n}</a>' for c, n, _ in CATS)
    mbar = [('home', 'Home', 'store.html', I['home']), ('menu', 'Menu', None, I['menu']), ('new', 'New', 'shop.html?edit=Phulera%20Everyday', I['new']), ('bag', 'Bag', None, I['bag']), ('wish', 'Saved', None, I['heart'])]
    mb = ''
    for k, n, href, ic in mbar:
        on = ' class="on"' if k == active else ''
        if k == 'menu':
            mb += f'<button data-menu{on}>{ic}{n}</button>'
        elif k == 'bag':
            mb += f'<button data-open-cart{on}>{ic}{n}<span class="ct" data-count></span></button>'
        elif k == 'wish':
            mb += f'<button data-wishlist{on}>{ic}{n}<span class="ct" data-wcount></span></button>'
        else:
            mb += f'<a href="{href}"{on}>{ic}{n}</a>'
    return f'''<footer class="foot">
  <div class="ftop">
    <p class="ftag"><span class="lt">Every thread</span> <b>has a village.</b></p>
    <div class="fnews"><h2>Letters from Phulera</h2><p>New drops, the artisans behind them and the odd note from Sachiv ji. Once a month, no more.</p><form class="news"><input type="email" placeholder="Email address" aria-label="Email address" autocomplete="email" required><button type="submit">Join</button></form></div>
  </div>
  <div class="fcols">
    <div><h3>Shop</h3><ul><li><a href="shop.html">Shop All</a></li><li><a href="shop.html?edit=Phulera%20Everyday">Phulera Drops</a></li><li><a href="shop.html?edit=Gifting">Gift Sets</a></li><li><a href="shop.html?wish=1">Wishlist</a></li></ul></div>
    <div><h3>Help</h3><ul><li><a href="product.html#size-guide">Size Guide</a></li><li><a href="shipping.html">Shipping &amp; Delivery</a></li><li><a href="returns.html">Returns, Exchange &amp; Refunds</a></li><li><a href="contact.html">Contact Us</a></li></ul></div>
    <div><h3>Company</h3><ul><li><a href="about.html">About Pradhan</a></li><li><a href="about.html#enquire">Bulk &amp; Office Gifting</a></li><li><a href="terms.html">Terms &amp; Conditions</a></li><li><a href="privacy.html">Privacy Policy</a></li><li><a href="lab/index.html">Experimental pages</a></li></ul></div>
    <div><h3>Follow</h3><ul><li><a href="#" data-soon="Our Instagram opens at launch">Instagram</a></li><li><a href="#" data-soon="Our YouTube opens at launch">YouTube</a></li><li><a href="#" data-soon="Our Facebook page opens at launch">Facebook</a></li></ul></div>
  </div>
  <div class="ftrust"><span class="made">Made by hand in India</span><span class="pay" aria-label="Payment methods">{''.join(f'<i>{m}</i>' for m in ['UPI', 'Cards', 'RuPay', 'Netbanking', 'Wallets'])}</span><span class="sec">Secure payment with Razorpay</span></div>
  <div class="fabout">
    <h2><span class="lt">More about shopping</span> at Pradhan by Panchayat</h2>
    <div class="about">
      <p>Every village has its pradhan: the one people trust, who stands up for the community. We took the name because that is the role we want to play for India’s village artisans. We carry their craft to people who will value it, and bring a fair living back home.</p>
      <p>Pradhan by Panchayat is the clothing line from TVF’s Panchayat: kurtas, Nehru jackets, half sweaters, shirts and pajamas inspired by Phulera, and made by hand by weavers, knitters and tailors in villages across India. Every thread has a village.</p>
    </div>
    <h3>Top categories</h3><div class="tags">{tags}</div>
    <h3>Edits</h3><div class="tags"><a href="shop.html?edit=Phulera%20Everyday">Phulera Drops</a> <a href="shop.html?edit=Pradhan%20Office%20Edit">Office Edit</a> <a href="shop.html?edit=Festive%20Edit">Festive Edit</a> <a href="shop.html?edit=Loom%20Fresh">Loom Fresh</a> <a href="shop.html?edit=Gifting">Shaadi Gifting</a></div>
  </div>
  <div class="legal">{LOGO}<span>© 2026 Pradhan by Panchayat · A TVF brand{' · Preview: sample products and prices' if PREVIEW else ''}</span></div>
</footer>
<nav class="mbar" aria-label="Quick">{mb}</nav>
<div class="scrim" id="scrim" data-close></div>
<aside class="drawer" id="drawer" aria-label="Your bag">
  <header>Your Bag <button class="ib" data-close aria-label="Close bag">{I['close']}</button></header>
  <div class="items" id="cart-items"></div>
  <footer>
    <div class="gift-opts"><b>Sending a gift?</b>
      <label><input type="checkbox" data-gift="wrap"> Free gift wrap in handmade paper</label>
      <label><input type="checkbox" data-gift="hide"> Hide prices on the invoice</label>
      <label><input type="checkbox" data-gift="note"> Add a handwritten note</label>
      <div id="gift-msg-wrap" hidden><textarea data-gift="msg" aria-label="Gift message" placeholder="Papa, ab aap bhi Pradhan ji lagoge…"></textarea></div>
    </div>
    <div class="subtotal"><span>Subtotal</span><span id="cart-sub">₹0</span></div>
    <button class="btn" data-checkout>Checkout</button>
    <p class="note">Free delivery across India. Secure payment with Razorpay.</p>
  </footer>
</aside>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="assets/js/data.js?v={ver('assets/js/data.js')}"></script>
<script src="assets/js/site.js?v={ver('assets/js/site.js')}"></script>
<script src="assets/js/pages.js?v={ver('assets/js/pages.js')}"></script>
</body>
</html>
'''


# Opening screen (home only). Hidden unless the head script opts in: skipped for reduced motion, data saver,
# back/forward, deep links and navigation inside the site; plays on a fresh visit or reload.
INTRO_HEAD = r'''<script>(function(){try{var d=document.documentElement,m=matchMedia('(prefers-reduced-motion: reduce)').matches,c=navigator.connection,s=c&&(c.saveData||/2g/.test(c.effectiveType||'')),n=performance.getEntriesByType('navigation')[0],t=n&&n.type,b=location.href.replace(/[^/]*([?#].*)?$/,''),i=document.referrer.indexOf(b)===0;if(m||s||location.hash||t==='back_forward'||(t==='navigate'&&i))return;d.classList.add('intro-on','intro-lock');var w=innerWidth<=900?'-sm':'';['a','b'].forEach(function(x){var l=document.createElement('link');l.rel='preload';l.as='image';l.href='assets/img/intro-'+x+w+'.webp';document.head.appendChild(l)})}catch(e){}})()</script>
'''

INTRO = f'''<div id="intro" role="region" aria-label="Welcome to Pradhan by Panchayat">
  <div class="intro-stage">
    <div class="intro-contours" aria-hidden="true"></div>
    <div class="intro-figure" aria-hidden="true"><canvas id="intro-canvas"></canvas></div>
    <div class="intro-top">{LOGO}<button class="intro-store" type="button" data-intro-open>{I['bag']}Store</button></div>
    <p class="intro-line l"><span><i>Every</i></span><span><i><b>Thread</b></i></span></p>
    <p class="intro-line r"><span><i>has a</i></span><span><i><b>Village.</b></i></span></p>
    <a class="intro-wear" href="product.html?id=pradhan-linen-shirt" data-a="pradhan-linen-shirt" data-b="pradhan-half-sweater"><small>Pradhan ji is wearing</small><b>Pradhan ji Linen Shirt</b><em></em></a>
    <p class="intro-credit">A clothing line from TVF’s Panchayat</p>
    <div class="intro-bottom"><div class="intro-hint"><span class="m">Hover over Pradhan ji’s face</span><span class="t">Touch Pradhan ji’s face</span></div><button class="intro-enter" type="button" data-intro-open>Enter the store {I['next']}</button></div>
  </div>
  <div class="intro-curtain" aria-hidden="true">{LOGO}<span class="intro-bar"><i></i></span></div>
</div>
'''


INTRO_HEAD_PHULERA = r'''<script>(function(){try{var d=document.documentElement,m=matchMedia('(prefers-reduced-motion: reduce)').matches,c=navigator.connection,s=c&&(c.saveData||/2g/.test(c.effectiveType||'')),n=performance.getEntriesByType('navigation')[0],t=n&&n.type,b=location.href.replace(/[^/]*([?#].*)?$/,''),i=document.referrer.indexOf(b)===0;if(m||s||location.hash||t==='back_forward'||(t==='navigate'&&i))return;d.classList.add('intro-on','intro-lock');var v=innerWidth/innerHeight<.85?'p':Math.max(innerWidth,innerHeight)*(devicePixelRatio||1)>1300?'w':'m';['a','b'].forEach(function(x){var l=document.createElement('link');l.rel='preload';l.as='image';l.href='assets/img/op/1'+x+'-'+(v==='w'?'w':'m')+'.webp';document.head.appendChild(l)})}catch(e){}})()</script>
'''

STOP_NAMES = ['Almirah', 'Tanki', 'Deewar', 'Lauki', 'Pradhan ji']
ROUTE = ''.join(f'<li><button type="button" aria-label="Go to stop {i + 1}, {n}"><span>{n}</span></button></li>' for i, n in enumerate(STOP_NAMES))
INTRO_PHULERA = f'''<div id="intro" role="region" aria-label="Welcome to Pradhan by Panchayat" data-tone="light">
  <div class="intro-stage">
    <div class="intro-figure" aria-hidden="true"><canvas id="intro-a"></canvas><canvas id="intro-canvas"></canvas></div>
    <div class="intro-shade" aria-hidden="true"></div>
    <div class="intro-top">{LOGO}<button class="intro-store" type="button" data-intro-open>{I['bag']}Store</button></div>
    <h2 class="intro-line l" aria-live="polite"></h2>
    <p class="intro-line r" aria-hidden="true"></p>
    <div class="intro-pin" aria-hidden="true"><span class="ring"></span><span class="dot"></span></div>
    <div class="intro-side"><p class="intro-ref"></p><a class="intro-shop" href="shop.html"><span class="t"></span><span class="f"></span></a></div>
    <a class="intro-wear" href="shop.html"><img alt="" width="62" height="78"><small></small><b></b><em></em></a>
    <div class="intro-bottom">
      <div class="intro-hint"><span class="m"></span><span class="t"></span></div>
      <button class="intro-next" type="button"><span class="t"></span>{I['next']}</button>
      <nav class="intro-route" aria-label="Stops in Phulera"><span class="intro-count" aria-hidden="true"></span><ol>{ROUTE}</ol></nav>
    </div>
  </div>
  <div class="intro-curtain" aria-hidden="true">{LOGO}<p class="intro-board" lang="hi">ग्राम पंचायत फुलेरा में आपका स्वागत है।</p><span class="intro-bar"><i></i></span></div>
</div>
'''


def page(fname, title, desc, active, body, preload='', intro=None, base=None, badge=''):
    h = head(title, desc, preload)
    url = SITE + ('' if fname == 'index.html' else fname)
    # product.html is one file for every product, so pages.js writes its canonical per ?id
    seo = ('<meta name="robots" content="noindex">\n' if fname.startswith('lab/') or fname == '404.html' else '' if fname == 'product.html' else f'<link rel="canonical" href="{url}">\n') + \
        f'<meta property="og:type" content="website">\n<meta property="og:site_name" content="Pradhan by Panchayat">\n<meta property="og:title" content="{title}">\n' \
        f'<meta property="og:description" content="{desc}">\n<meta property="og:url" content="{url}">\n<meta property="og:image" content="{SITE}assets/img/banner.webp">\n<meta name="twitter:card" content="summary_large_image">\n'
    h = h.replace('</head>', seo + '</head>', 1)
    if base:
        h = h.replace('<head>\n', f'<head>\n<base href="{base}">\n', 1)
    html = h + '<body>\n' + badge + ((INTRO if intro is None else intro) if active == 'home' else '') + header(active) + body + footer(active)
    (ROOT / fname).parent.mkdir(parents=True, exist_ok=True)
    (ROOT / fname).write_text(html, encoding='utf-8')
    print('built', fname, len(html.encode()) // 1024, 'KB')


HERO = [
    ('s-hero-festive', 'The <b>Gifting</b> <b>Edit</b>', 'w', 'fade', 'shop.html?edit=Gifting'),
    ('s-hero-pradhan', 'The <b>Half</b> <b>Sweater</b> Edit', 'lite', ''),
    ('s-hero-office', 'Every <b>thread</b> has a <b>village.</b>', 'w', 'fade'),
    ('s-hero-sachiv', 'The <b>Phulera</b> Drop', 'lite', ''),
    ('s-hero-nehru', 'The <b>Shaadi</b> Edit', 'w', 'fade'),
]


def hero():
    out = []
    for k, (im, text, mode, cls, *href) in enumerate(HERO):
        lazy = '' if k < 2 else ' loading="lazy"'
        pri = ' fetchpriority="high"' if k == 0 else ''
        t = f'<span class="t{" w" if mode == "w" else ""}">{text}</span>' if text else ''
        out.append(f'<a class="hs {cls}{" lite" if mode == "lite" else ""}" href="{href[0] if href else 'shop.html'}" draggable="false"><img src="assets/img/{im}.webp" alt="" width="720" height="900"{lazy}{pri}>{t}</a>')
    return ''.join(out)


EDITS = [('p-half-sweater', 'Half Sweater Season', 'Pradhan ji approved', 'shop.html?c=sweaters'),
         ('l-festive', 'The Nehru Jacket Edit', 'For the shaadi season', 'shop.html?c=nehru-jackets'),
         ('p-check-shirt', 'Office Shirts', 'For days at the panchayat', 'shop.html?c=shirts')]

HOME = f'''<main id="main">
  <h1 class="sr-only">Pradhan by Panchayat: handmade menswear from Phulera</h1>
  <section class="hero" aria-label="Featured edits"><div class="hero-track">{hero()}</div><div class="hero-dots"></div></section>

  <section class="sec">
    <h2 class="sh"><span class="lt">Shop by</span><b class="bd">Category</b></h2>
    <div class="cats">{''.join(f'<a class="cat" href="shop.html?c={c}"><span>{n}</span><span class="im"><img src="assets/img/{im}.webp" alt="" width="480" height="640" loading="lazy"></span></a>' for c, n, im in CATS)}</div>
    <a class="lnk" href="shop.html">Shop all</a>
  </section>

  <a class="band" href="shop.html?edit=Gifting"><span class="a">Shaadi<br>gifting<br>is here</span><img src="assets/img/s-band.webp" alt="Pradhan ji in a check shirt" width="260" height="385" loading="lazy"><span class="b">Free<br>gift wrap</span></a>

  <section class="edits">{''.join(f'<a class="edit" href="{h}"><img src="assets/img/{im}.webp" alt="" width="480" height="640" loading="lazy"><span class="t">{t}</span><span class="s">{s}</span><span class="go">Shop now</span></a>' for im, t, s, h in EDITS)}</section>

  <section class="sec trend">
    <h2>Trending</h2>
    <div class="tabs" id="trend-tabs" role="tablist" aria-label="Trending categories"></div>
    <div class="grid" id="trend-grid"></div>
  </section>
</main>
'''

STRIP = [('l-festive', 'New in', 'shop.html?edit=Phulera%20Everyday'), ('s-hero-pradhan', 'Office edit', 'shop.html?edit=Pradhan%20Office%20Edit'), ('h-ensemble', 'Festive edit', 'shop.html?edit=Festive%20Edit'),
         ('l-everyday', 'Everyday', 'shop.html?edit=Phulera%20Everyday'), ('g-garland', 'Shaadi gifting', 'shop.html?edit=Gifting')]

SHOP = f'''<main id="main">
  <div class="strip">{''.join(f'<a href="{h}"><img src="assets/img/{im}.webp" alt="" width="720" height="400" loading="lazy"><span>{t}</span></a>' for im, t, h in STRIP)}</div>
  <div class="links" id="links" role="group" aria-label="Categories and edits"></div>
  <div class="cards"><a href="shop.html?edit=Gifting" class="red"><span>Free gift wrap<br>this shaadi season</span></a><a href="about.html"><img src="assets/img/banner.webp" alt="" width="1200" height="800" loading="lazy"><span>Straight out of Phulera</span></a><a href="about.html#enquire"><img src="assets/img/g-office.webp" alt="" width="720" height="405" loading="lazy"><span>Office gifting</span></a></div>
  <section class="sec trend">
    <div class="shead"><h2 id="title">Shop All</h2><span id="count"></span></div>
    <div class="sortbar"><button class="fbtn" type="button" data-filters aria-controls="filters">Filter<span class="fct"></span></button>
      <label class="sort"><span class="sr-only">Sort by</span><select id="sort"><option value="rec">Featured</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select></label></div>
    <div class="grid" id="shop-grid"></div>
  </section>
</main>
<aside class="drawer" id="filters" aria-label="Filters">
  <header>Filter <button class="ib" data-close aria-label="Close filters">{I['close']}</button></header>
  <div class="items fgroups" id="fgroups"></div>
  <footer class="fact"><button class="btn ghost" type="button" data-fclear>Clear all</button><button class="btn" type="button" data-close data-fshow>Show products</button></footer>
</aside>
'''

PRODUCT = '''<main id="main">
  <section class="pdp" id="pdp"></section>
  <section class="sec trend"><h2>You may also like</h2><div class="grid" id="more"></div></section>
</main>
'''

LAB = '''<main id="main">
  <section class="lab">
    <p class="lab-k">Experimental</p>
    <h1>Experimental <b>pages</b></h1>
    <p>Openings we have tried for the home page. They are not the live design, and they may be slower or change without notice. Each one opens into the same store.</p>
    <div class="lab-grid">
      <a class="lab-card" href="index.html"><img src="assets/img/ring/r02.webp" alt="Sachiv ji, seen from above" loading="lazy" style="background:#f6efe2;object-fit:contain"><span class="lab-tag live">Live: the main page</span><b>Phulera Starter</b><span>A ring of Phulera looks seen from above; the front look opens a printed panchayat bill. Store opens the office almirah as the store loads.</span></a>
      <a class="lab-card" href="lab/phulera/index.html"><img src="assets/img/op/1b-m.webp" alt="The Panchayat almirah open, full of kurtas" loading="lazy" width="1200" height="811"><span class="lab-tag">Experimental · 6 Nov 2026</span><b>Phulera walk</b><span>Five stops opened by a fluid reveal: the almirah full of kurtas, clothes on the tanki, the repainted slogan wall, the lauki gift, Pradhan ji. 2D only.</span></a>
      <a class="lab-card" href="store.html"><img src="assets/img/intro-a-sm.webp" alt="Pradhan ji in aviators" loading="lazy" style="background:#f6efe2"><span class="lab-tag live">Live on the store page</span><b>Pradhan ji reveal</b><span>The store's opening: hover over Pradhan ji and his aviators come off.</span></a>
    </div>
  </section>
</main>
'''

ABOUT = '''<main id="main">
  <section class="ab">
    <img src="assets/img/banner.webp" alt="Sachiv ji, Vikas and the women of Phulera on a village street" width="1600" height="900">
    <div>
      <h1>Every thread <b>has a village.</b></h1>
      <p>Every village has its pradhan: the one people trust, who stands up for the community and carries its voice further than it could travel alone.</p>
      <p>We took the name because that is the role we want to play for India’s village artisans. Weavers in Chanderi, block printers in Kutch, women stitching Kantha in Bengal: their skills have been passed down for generations, yet too few people ever get to wear what they make.</p>
      <p>Pradhan by Panchayat brings their work to a wider market, in clothes designed for comfort, dignity and everyday wear. We work directly with artisan families, pay fairly and on time, and make in small batches. Every piece carries a village in its threads.</p>
      <p id="enquire"><b>Gifting for a wedding or your office this season?</b> Tell us what you need.</p>
      <form class="enq" onsubmit="event.preventDefault();PBP.toast('Thanks. Enquiries open at launch')"><input type="text" placeholder="Your name" aria-label="Your name"><input type="email" placeholder="Email" aria-label="Email"><button class="btn" type="submit">Make an enquiry</button></form>
    </div>
  </section>
</main>
'''

C = CONTACT
# Policy pages. Drafted to Razorpay's activation checklist; TVF legal must review before launch.
INFO = [
    ('contact.html', 'Contact Us', 'How to reach Pradhan by Panchayat customer care.', 'Contact <b>us</b>', f'''
<p>Questions about a size, a gift or an order? Write to us or call, and a real person will answer.</p>
<h2>Customer care</h2>
<ul><li>Email: {C['email']}</li><li>Phone: {C['phone']}</li><li>Hours: {C['hours']}</li></ul>
<h2>Bulk and office gifting</h2>
<p>For weddings, festivals and corporate orders, use the <a href="about.html#enquire">gifting enquiry</a> or email us.</p>
<h2>Registered office</h2>
<p>{C['entity']}<br>{C['address']}<br>GSTIN: {C['gstin']}</p>'''),
    ('shipping.html', 'Shipping & Delivery', 'Delivery times, charges and tracking for Pradhan by Panchayat orders.', 'Shipping &amp; <b>delivery</b>', f'''
<h2>Where we deliver</h2>
<p>We deliver to addresses across India. We do not ship outside India yet.</p>
<h2>Charges</h2>
<p>Delivery is free on every order.</p>
<h2>How long it takes</h2>
<ul><li>Orders are packed and handed to our courier within {TBC('1–2')} working days.</li><li>Metro cities usually receive orders in {TBC('3–5')} working days; other places in {TBC('5–8')} working days.</li><li>Pieces made to order or in small batches may take longer; the product page says so when they do.</li></ul>
<h2>Tracking</h2>
<p>Once your order ships, we email and message you the courier name and tracking number.</p>
<h2>Gift orders</h2>
<p>Gift orders can go straight to the person you are gifting. If you choose to hide prices, the invoice in the parcel shows no prices; your own copy with prices is emailed to you.</p>
<h2>Questions</h2>
<p>Write to {C['email']} with your order number.</p>'''),
    ('returns.html', 'Returns, Exchange & Refunds', 'Size exchange, returns, cancellations and refunds at Pradhan by Panchayat.', 'Returns, exchange <b>&amp; refunds</b>', f'''
<h2>Size exchange</h2>
<p>If the size is not right, you can exchange it within 15 days of delivery. The piece must be unworn and unwashed, with its tags. Gift orders can be exchanged by the person who received them.</p>
<h2>Returns</h2>
<p>If a piece arrives damaged, defective or is not what you ordered, tell us within {TBC('7')} days of delivery with a photo, and we will collect it and send a replacement or a full refund.</p>
<p>Gift sets, items with personalisation and innerwear cannot be returned unless they arrive damaged.</p>
<h2>Cancellations</h2>
<p>You can cancel an order any time before it ships by emailing {C['email']} with your order number. Once shipped, it can be returned under the policy above.</p>
<h2>Refunds</h2>
<p>Approved refunds go back to the original payment method (UPI, card, net banking or wallet) through Razorpay within {TBC('5–7')} working days of approval. Your bank may take a few more days to show it.</p>
<h2>How to start</h2>
<p>Email {C['email']} or call {C['phone']} with your order number.</p>'''),
    ('terms.html', 'Terms & Conditions', 'Terms of use and sale for the Pradhan by Panchayat website.', 'Terms <b>&amp; conditions</b>', f'''
<p>This website is run by {C['entity']} ("we", "us"). By using it or placing an order, you agree to these terms.</p>
<h2>Products and prices</h2>
<p>Prices are in Indian rupees and include all taxes. Handmade pieces vary slightly in colour, weave and finish; this is part of their character and is not a defect. We may correct errors in prices or descriptions, and if an error affects your order we will tell you before it ships and offer a full refund.</p>
<h2>Orders and payment</h2>
<p>An order is confirmed when payment succeeds and we send a confirmation. Payments are processed by Razorpay; we do not see or store your card or bank details. We may cancel an order if an item is out of stock or the order looks fraudulent, and will refund any amount paid in full.</p>
<h2>Delivery, returns and refunds</h2>
<p>See our <a href="shipping.html">Shipping &amp; Delivery</a> and <a href="returns.html">Returns, Exchange &amp; Refunds</a> policies, which are part of these terms.</p>
<h2>Content and trademarks</h2>
<p>Panchayat, its characters and stills belong to The Viral Fever (TVF) and are used with permission. All other content on this site belongs to us. Please do not copy it without written permission.</p>
<h2>Liability</h2>
<p>To the extent the law allows, our liability for any order is limited to the amount you paid for it.</p>
<h2>Governing law</h2>
<p>These terms are governed by the laws of India. Courts in {TBC('Mumbai')} have jurisdiction.</p>
<h2>Contact</h2>
<p>{C['entity']}, {C['address']}. Email {C['email']}.</p>'''),
    ('privacy.html', 'Privacy Policy', 'How Pradhan by Panchayat collects, uses and protects your personal data.', 'Privacy <b>policy</b>', f'''
<p>This policy explains what personal data {C['entity']} collects through this website and how we use it, in line with India’s Digital Personal Data Protection Act, 2023.</p>
<h2>What we collect</h2>
<ul><li><b>When you order:</b> name, phone, email, delivery address, and gift message if you add one.</li><li><b>When you pay:</b> Razorpay processes your payment. We receive only the payment status and a reference, never your full card or bank details.</li><li><b>When you browse:</b> your bag and wishlist are saved in your own browser, not on our servers. We use privacy-friendly analytics that count visits without cookies or tracking you across sites.</li><li><b>When you write to us:</b> whatever you choose to share in your email or enquiry.</li></ul>
<h2>How we use it</h2>
<p>To deliver your order, send order and delivery updates, handle exchanges and refunds, answer your questions, keep GST records the law requires, and, only if you sign up, send our letters.</p>
<h2>Who we share it with</h2>
<p>Only the services that help us fulfil your order: Razorpay (payments), our courier partners (delivery), our email provider (order emails) and our hosting and database providers. We never sell your data.</p>
<h2>How long we keep it</h2>
<p>Order records are kept for as long as tax law requires (currently 8 years). Newsletter details are kept until you unsubscribe.</p>
<h2>Your rights</h2>
<p>You can ask to see, correct or delete your personal data, or withdraw consent for marketing, by emailing {C['email']}. Our grievance officer is {TBC('Name')}, reachable at the same address; we respond within 30 days.</p>
<h2>Changes</h2>
<p>If we change this policy, we will update this page and the date below.</p>
<p><small>Last updated: {TBC('launch date')}</small></p>'''),
]


def info(fname, title, desc, h1, body):
    page(fname, f'{title} | Pradhan by Panchayat', desc, '', f'<main id="main"><article class="info"><h1>{h1}</h1>{body}</article></main>\n')


if __name__ == '__main__':
    pre = INTRO_HEAD + f'''<link rel="stylesheet" href="assets/css/intro.css?v={ver('assets/css/intro.css')}">
<script src="assets/js/intro.js?v={ver('assets/js/intro.js')}" defer></script>
<link rel="preload" as="image" href="assets/img/s-hero-festive.webp">
'''
    # the main URL (index.html) is the Phulera Starter (lab/phulera-start/); the store home lives at store.html
    page('store.html', 'Pradhan by Panchayat | Handmade menswear from Phulera', 'Kurtas, Nehru jackets, half sweaters and shirts, handmade by village artisans. The clothing line from TVF’s Panchayat.', 'home', HOME, pre)
    badge = '<a class="lab-badge" href="lab/index.html"><b>Experimental</b><span> opening · all experiments</span></a>\n'
    pre_p = INTRO_HEAD_PHULERA + f'''<link rel="stylesheet" href="lab/phulera/intro.css?v={ver('lab/phulera/intro.css')}">
<script src="lab/phulera/intro.js?v={ver('lab/phulera/intro.js')}" defer></script>
'''
    page('lab/phulera/index.html', 'Experimental: Phulera walk | Pradhan by Panchayat', 'Experimental opening: a fluid walk through Phulera.', 'home', HOME, pre_p, intro=INTRO_PHULERA, base='../../', badge=badge)
    page('lab/index.html', 'Experimental pages | Pradhan by Panchayat', 'Openings we tried for the Pradhan by Panchayat site.', '', LAB, base='../')
    page('shop.html', 'Shop All | Pradhan by Panchayat', 'Shop handmade kurtas, shirts, Nehru jackets, half sweaters, pajamas and gift sets.', 'new', SHOP)
    page('product.html', 'Product | Pradhan by Panchayat', 'Handmade by village artisans.', '', PRODUCT)
    page('about.html', 'About | Pradhan by Panchayat', 'Why we are called Pradhan, and how every thread has a village.', '', ABOUT)
    for args in INFO:
        info(*args)
    page('404.html', 'Page not found | Pradhan by Panchayat', 'This page is not in Phulera.', '', '<main id="main"><article class="info"><h1>Page <b>not found</b></h1><p>Even Sachiv ji could not find this file. <a href="store.html">Go to the store</a> or <a href="shop.html">shop all</a>.</p></article></main>\n')
    # 404.html sits at the site root and may be served for any path, so make its links absolute
    p404 = ROOT / '404.html'
    p404.write_text(p404.read_text(encoding='utf-8').replace('<head>\n', f'<head>\n<base href="{SITE}">\n', 1), encoding='utf-8')
    prods = re.findall(r"id: '([a-z0-9-]+)', name: '((?:[^'\\]|\\.)*)', price: (\d+),.*?sizes: \[([^\]]*)\]",
                       (ROOT / 'assets/js/data.js').read_text(encoding='utf-8').split('PBP.products')[1], flags=re.S)
    ids = [p[0] for p in prods]
    # data.js stays the one place prices are edited; this seed makes the checkout server charge the same prices
    q = lambda s: "'" + s.replace("\\'", "'").replace("'", "''") + "'"
    rows = ',\n'.join(f"  ({q(i)}, {q(n)}, {pr}, array[{', '.join(q(s) for s in re.findall(r"'([^']+)'", sz))}]::text[])" for i, n, pr, sz in prods)
    (ROOT / 'supabase/seed.sql').write_text(f'-- Generated by build.py from assets/js/data.js. Do not edit.\nupdate products set active = false;\n'
                                            f'insert into products (id, name, price, sizes) values\n{rows}\non conflict (id) do update set name = excluded.name, price = excluded.price, '
                                            f'sizes = excluded.sizes, active = true, updated_at = now();\n', encoding='utf-8')
    print('built supabase/seed.sql', len(prods), 'products')
    urls = ['', 'store.html', 'shop.html', 'about.html'] + [f for f, *_ in INFO] + [f'product.html?id={i}' for i in ids]
    (ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                      + ''.join(f'<url><loc>{SITE}{u}</loc></url>\n' for u in urls) + '</urlset>\n', encoding='utf-8')
    (ROOT / 'robots.txt').write_text(f'User-agent: *\nDisallow: /lab/\nSitemap: {SITE}sitemap.xml\n', encoding='utf-8')
    print('built sitemap.xml', len(urls), 'urls; robots.txt')
