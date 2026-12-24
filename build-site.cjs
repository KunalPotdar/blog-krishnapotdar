// Builds the author website: index.html (home) + dist/<slug>.html (articles) + dist/style.css.
// Run with:  node build-site.cjs
const fs = require('fs');

/* ------------------------------------------------------------------ *
 *  Site & author details — edit these freely                          *
 * ------------------------------------------------------------------ */
const site = {
  name: 'सर्वस्पर्शी अक्षरयात्रा',
  url: 'https://www.aksharsparsh.com',
  author: 'डॉ. कृष्णा पोतदार',
  authorShort: 'कृष्णा पोतदार',
  role: 'मराठी लेखक',
  tagline: 'मराठी मातीतील विचारांना, साहित्याला आणि अनुभवांना वाहिलेली एक अक्षरवाट.',
  // Short bio shown in the "लेखकाविषयी" section and at the end of every article.
  bio: [
    'डॉ. कृष्णा पोतदार हे मराठी लेखक असून संत साहित्य, भारतीय अभिजात काव्य, समकालीन साहित्य, तत्त्वज्ञान आणि समाज-राज्य हे त्यांच्या लेखनाचे प्रमुख विषय आहेत.',
    'ज्ञानेश्वरी, संत नामदेव, संत गाडगेबाबा, संत तुकाराम, राष्ट्रसंत तुकडोजी महाराज आणि विठ्ठलभक्तीपासून कालिदास, रवींद्रनाथ टागोर, गुलजार, निर्मला पुतुल, भगवान बुद्ध, पाउलो कोएलो आणि भारतीय संविधान यांच्यापर्यंत त्यांच्या लेखनाचा पट विस्तारलेला आहे. विचारांना शब्दांची सोबत देणारी ही अक्षरयात्रा सर्व वाचकांसाठी खुली आहे.',
  ],
  whatsapp: '919422895465',
  photo: 'dist/author-photo.jpg',
  photoSmall: 'dist/author-photo-sm.jpg',
  heroBanner: 'dist/hero-bg.jpg',
  heroBannerSmall: 'dist/hero-bg-md.jpg',
};

// Topics drive the filter chips on the home page and card colours.
const topics = {
  sant: 'संत साहित्य',
  kavya: 'अभिजात काव्य',
  samakalin: 'समकालीन साहित्य',
  tattvadnyan: 'तत्त्वज्ञान आणि जीवनविचार',
  samaj: 'समाज आणि राज्य',
};

// Articles in display order. Featured articles receive the larger home-page card.
const articles = [
  { source: 'article-source.txt', slug: 'dnyaneshwari', topic: 'sant', category: 'साहित्य आणि अध्यात्म', word: 'ज्ञानेश्वरी', line: 'ज्ञान · भक्ती · साहित्य', description: 'ज्ञानेश्वरीतील मराठी भाषेचे सामर्थ्य, भक्ती आणि सर्वसमावेशक विचारांचा मागोवा.' },
  { source: 'kalidas-source.txt', slug: 'kalidas', topic: 'kavya', category: 'साहित्य आणि काव्य', word: 'महाकवी', line: 'प्रेम · सौंदर्य · निसर्ग', description: 'कालिदासाच्या काव्यातील प्रेम, निसर्गदृष्टी आणि अजरामर साहित्यकृतींचा परिचय.' },
  { source: 'ravindranath-tagore-source.txt', slug: 'ravindranath-tagore', topic: 'kavya', category: 'साहित्य आणि तत्त्वज्ञान', word: 'रवींद्रनाथ', line: 'कविता · शिक्षण · तत्त्वज्ञान', description: 'रवींद्रनाथ टागोर यांच्या काव्य, अध्यात्म, शिक्षण आणि मानवतावादी विचारांचा मागोवा.' },
  { source: 'sant-tukaram-source.txt', slug: 'sant-tukaram', topic: 'sant', category: 'भक्ती आणि अध्यात्म', word: 'तुकाराम', line: 'भक्ती · संघर्ष · समता', description: 'तुकारामांच्या अभंगांतून भक्ती, अंत:संघर्ष, विनम्रता आणि समाजप्रबोधनाचा मागोवा.' },
  { source: 'sarvasamanyanche-parabrahma-source.txt', slug: 'sarvasamanyanche-parabrahma', topic: 'sant', category: 'भक्ती आणि अध्यात्म', word: 'विठ्ठल', line: 'भक्ती · समता · प्रेम', description: 'वारकरी संतांच्या अभंगांतून विठ्ठलभक्ती, प्रेम, समता आणि सदाचाराचा संदेश.', verseLines: 4 },
  { source: 'nirmala-putul-source.txt', slug: 'nirmala-putul', topic: 'samakalin', category: 'स्त्री विमर्श आणि साहित्य', word: 'निर्मला पुतुल', line: 'स्त्री · आदिवासी · कविता', description: 'आदिवासी स्त्रियांचे जीवन, शोषण, हक्क आणि मानवी संवेदनांची मांडणी.' },
  { source: 'akkarmashi-source.txt', slug: 'akkarmashi', topic: 'samakalin', category: 'दलित साहित्य आणि समाज', word: 'अक्करमाशी', line: 'दलित आत्मकथा · जातीय विषमता · समाज', description: 'शरणकुमार लिंबाळे यांच्या अक्करमाशीतील अनैतिकता, जातीय विषमता आणि स्त्रीजीवनाचा वस्तुनिष्ठ आलेख.', featured: true },
  { source: 'baramashi-source.txt', slug: 'baramashi', topic: 'samakalin', category: 'दलित साहित्य आणि समाज', word: 'बारामाशी', line: 'दलित साहित्य · स्तरबदल · दुविधा', description: 'शरणकुमार लिंबाळे यांच्या बारामाशीतील स्तरबदल, दुभंगलेपण आणि मनाच्या दुविधेचा अभ्यास.', featured: true },
  { source: 'gulzar-source.txt', slug: 'gulzar', topic: 'samakalin', category: 'साहित्य आणि चित्रपट', word: 'गुलजार', line: 'कविता · सिनेमा · संवेदना', description: 'कविता, त्रिवेणी, चित्रपट आणि विविध भाषांवरील प्रेमाचा बहुआयामी कलावंत.', featured: true },
  { source: 'the-alchemist-source.txt', slug: 'the-alchemist', topic: 'samakalin', category: 'कादंबरी आणि प्रेरणा', word: 'द अल्केमिस्ट', line: 'स्वप्न · साहस · प्रेरणा', description: 'पाउलो कोएलो यांच्या द अल्केमिस्ट कादंबरीतील स्वप्न, आत्मशोध आणि जीवनप्रेरणेचा मागोवा.' },
  { source: 'sant-namdev-source.txt', slug: 'sant-namdev', topic: 'sant', category: 'भक्ती आणि अध्यात्म', word: 'नामदेव', line: 'भक्ती · समता · समाज', description: 'नामस्मरण, प्रेम, समता आणि समाजप्रबोधनाचा संत नामदेवांच्या कार्यातून घेतलेला मागोवा.' },
  { source: 'sant-gadge-baba-source.txt', slug: 'sant-gadge-baba', topic: 'sant', category: 'समाज सुधारणा आणि संत साहित्य', word: 'गाडगेबाबा', line: 'शिक्षण · समता · स्वच्छता', description: 'शिक्षण, अंधश्रद्धा निर्मूलन, जातीय सलोखा आणि स्वच्छतेच्या गाडगेबाबांच्या विचारांचा मागोवा.' },
  { source: 'buddha-source.txt', slug: 'buddha', topic: 'tattvadnyan', category: 'तत्त्वज्ञान आणि जीवन', word: 'भगवान बुद्ध', line: 'प्रज्ञा · करुणा · शील', description: 'भगवान बुद्धांच्या चार आर्यसत्ये, अष्टांग मार्ग, पंचशील आणि शाश्वत शिकवणीचा मागोवा.' },
  { source: 'constitution-source.txt', slug: 'constitution', topic: 'samaj', category: 'समाज आणि राज्य', word: 'संविधान', line: 'लोकशाही · समता · न्याय', description: 'भारतीय संविधानातील लोकशाही, समता, धर्मनिरपेक्षता आणि सामाजिक न्यायाचा मागोवा.' },
  { source: 'tukdoji-maharaj-source.txt', slug: 'tukdoji-maharaj', topic: 'sant', category: 'समाज सुधारणा आणि संत साहित्य', word: 'तुकडोजी', line: 'ऐक्य · ग्रामविकास · सेवा', description: 'राष्ट्रसंत तुकडोजी महाराजांच्या सामाजिक ऐक्य, ग्रामविकास आणि मानवसेवेच्या विचारांचा मागोवा.' },
];

/* ------------------------------------------------------------------ *
 *  Helpers                                                            *
 * ------------------------------------------------------------------ */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mr = n => String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]);
// Lines at the top of a source file that hold the author's name / phone / email, not article text.
const isMetaLine = l => /कृष्णा पोतदार|@|^[\d०-९\s+]+$/.test(l);

for (const a of articles) {
  const lines = fs.readFileSync(a.source, 'utf8').replace(/^﻿/, '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  a.title = lines[0];
  let i = 1;
  while (i < lines.length && i <= 3 && isMetaLine(lines[i])) i++;
  a.body = lines.slice(i);
  a.minutes = Math.max(1, Math.round(a.body.join(' ').split(/\s+/).length / 180));
  a.url = `dist/${a.slug}.html`;
}
const totalMinutes = articles.reduce((t, a) => t + a.minutes, 0);
const usedTopics = Object.keys(topics).filter(t => articles.some(a => a.topic === t));

/* ------------------------------------------------------------------ *
 *  Shared pieces                                                      *
 * ------------------------------------------------------------------ */
const icon = {
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5A9.5 9.5 0 0 0 3.8 16.8L2.6 21.4l4.7-1.2A9.5 9.5 0 1 0 12 2.5Zm0 1.8a7.7 7.7 0 1 1-3.9 14.3l-.3-.2-2.6.7.7-2.5-.2-.3A7.7 7.7 0 0 1 12 4.3Zm-3.2 3.9c-.2 0-.5.1-.7.3-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.8 4.4 3.9 2.2.9 2.6.7 3.1.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.3-.8-.7-1.3-1.5-1.4-1.8-.2-.3 0-.4.1-.5l.4-.5.3-.4v-.4l-.8-1.9c-.2-.4-.4-.4-.5-.4h-.4Z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
};

const waLink = `https://wa.me/${site.whatsapp}`;
const readTime = a => `<span class="meta-time">${icon.clock}${mr(a.minutes)} मिनिटे वाचन</span>`;

const header = root => `<header class="site-header"><div class="wrap header-inner">
<a class="brand" href="${root}index.html"><span class="brand-mark">कृ</span><span class="brand-text"><strong>${site.author}</strong><small>${site.name}</small></span></a>
<nav aria-label="मुख्य नेव्हिगेशन"><a href="${root}index.html#writing">लेखन</a><a href="${root}index.html#about">लेखकाविषयी</a><a href="${root}index.html#books">पुस्तके</a><a class="nav-cta" href="${root}index.html#contact">संपर्क</a></nav>
</div></header>`;

const footer = root => `<footer class="site-footer"><div class="wrap footer-inner">
<div><a class="brand brand--light" href="${root}index.html"><span class="brand-mark">कृ</span><span class="brand-text"><strong>${site.author}</strong><small>${site.name}</small></span></a><p>${site.tagline}</p></div>
<nav aria-label="तळटीप नेव्हिगेशन"><a href="${root}index.html#writing">लेखन</a><a href="${root}index.html#about">लेखकाविषयी</a><a href="${root}index.html#books">पुस्तके</a><a href="${root}index.html#contact">संपर्क</a></nav>
</div><div class="wrap footer-base"><span>© ${mr(new Date().getFullYear())} ${site.author}</span><span>लेखन व संकलन · ${site.authorShort}</span></div></footer>
<a class="wa-float" href="${waLink}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp वर संपर्क साधा">${icon.chat}<span>WhatsApp</span></a>`;

const favicon = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#1a2340"/><text x="32" y="44" font-size="34" text-anchor="middle" fill="#f3dcae" font-family="serif">कृ</text></svg>')}`;

const page = ({ title, description, url, root, body, script = '' }) => `<!doctype html>
<html lang="mr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${site.author}">
<meta property="og:type" content="${root ? 'article' : 'website'}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${site.url}/${site.heroBanner}">
<meta property="og:image:secure_url" content="${site.url}/${site.heroBanner}">
<meta property="og:image:width" content="2400">
<meta property="og:image:height" content="1350">
<meta property="og:image:alt" content="${esc(site.name)}">
<meta property="og:locale" content="mr_IN">
<meta name="theme-color" content="#1a2340">
<link rel="icon" href="${favicon}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@400;500;600&family=Tiro+Devanagari+Marathi:ital@0;1&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${root}dist/style.css">
</head>
<body>
<a class="skip" href="#main">मुख्य मजकुराकडे जा</a>
${header(root)}
<main id="main">
${body}
</main>
${footer(root)}
${script ? `<script>${script}</script>` : ''}
</body>
</html>
`;

const card = (a, root, extra = '') => `<div class="card topic-${a.topic}${extra}" data-topic="${a.topic}">
<a class="card-main" href="${root}${a.url}">
<div class="card-art" aria-hidden="true"><span class="card-ornament">${a.topic === 'sant' ? '॥' : '✽'}</span><span class="card-word">${esc(a.word)}</span><span class="card-line">${esc(a.line)}</span></div>
<div class="card-body"><p class="eyebrow">${esc(a.category)}</p><h3>${esc(a.title)}</h3><p class="card-desc">${esc(a.description)}</p>
<div class="card-meta">${readTime(a)}<span class="read-link">वाचा ${icon.arrow}</span></div></div>
</a>
<a class="card-share" data-card-share data-share-title="${esc(a.title)}" data-share-url="${esc(root + a.url)}" href="https://wa.me/?text=${encodeURIComponent(a.title)}" target="_blank" rel="noopener noreferrer">${icon.chat} WhatsApp वर शेअर करा</a>
</div>`;

/* ------------------------------------------------------------------ *
 *  Home page                                                          *
 * ------------------------------------------------------------------ */
const vitthal = articles.find(a => a.verseLines);
const quoteLines = vitthal ? vitthal.body.slice(-vitthal.verseLines) : [];
const fillers = (3 - ((articles.length - 1) % 3)) % 3;

const home = page({
  title: `${site.author} — ${site.name}`,
  description: `${site.author} यांचे मराठी लेखन — ${site.name}. ${site.tagline}`,
  url: `${site.url}/`,
  root: '',
  body: `
<section class="hero">
  <div class="hero-bg" aria-hidden="true"><img src="${site.heroBanner}" srcset="${site.heroBannerSmall} 1280w, ${site.heroBanner} 2400w" sizes="100vw" alt="" width="2400" height="1350" fetchpriority="high"></div>
  <div class="wrap hero-inner">
  <div class="hero-copy">
    <p class="eyebrow">शब्द · विचार · अनुभूती</p>
    <h1>सर्वस्पर्शी<br><em>अक्षरयात्रा</em></h1>
    <p class="hero-author"><small>संपादन</small><strong>${site.author}</strong></p>
    <p class="hero-intro">${site.tagline}</p>
    <p class="hero-sub">संत साहित्य, अभिजात काव्य आणि समकालीन साहित्यावरील चिंतनशील लेखन.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="#writing">लेखन वाचा ${icon.arrow}</a><a class="btn btn-ghost" href="#about">लेखकाविषयी</a></div>
    <dl class="hero-stats">
      <div><dt>${mr(articles.length)}</dt><dd>प्रकाशित लेख</dd></div>
      <div><dt>${mr(usedTopics.length)}</dt><dd>लेखनविषय</dd></div>
      <div><dt>${mr(totalMinutes)}</dt><dd>मिनिटांचे वाचन</dd></div>
    </dl>
  </div>
</div></section>

<section id="writing" class="section section-writing"><div class="wrap">
  <div class="section-head">
    <div><p class="eyebrow">वाचनाची सुरुवात</p><h2>लेखन</h2></div>
    <div class="filters" role="group" aria-label="विषयानुसार लेख निवडा">
      <button type="button" data-filter="all" aria-pressed="true">सर्व</button>
      ${usedTopics.map(t => `<button type="button" data-filter="${t}" aria-pressed="false">${topics[t]}</button>`).join('\n      ')}
    </div>
  </div>
  <div class="grid">
    ${articles.map(a => card(a, '', a.featured ? ' card--feature' : '')).join('\n    ')}
    ${'<div class="card card--soon" aria-hidden="true"><span>✳</span><p>पुढील लेख लवकरच</p><small>अक्षरयात्रा सुरूच आहे</small></div>'.repeat(fillers)}
  </div>
</div></section>

${quoteLines.length ? `<section class="quote-band"><div class="wrap">
  <span class="quote-mark" aria-hidden="true">॥</span>
  <blockquote>${quoteLines.map(l => `<p>${esc(l)}</p>`).join('')}</blockquote>
  <a class="quote-source" href="${vitthal.url}">— ${esc(vitthal.title)} ${icon.arrow}</a>
</div></section>` : ''}

<section id="about" class="section section-about"><div class="wrap about-inner">
  <div class="about-photo"><img src="${site.photo}" alt="" width="720" height="926" loading="lazy"></div>
  <div class="about-copy">
    <p class="eyebrow">लेखकाविषयी</p>
    <h2>${site.author}</h2>
    ${site.bio.map(p => `<p>${esc(p)}</p>`).join('\n    ')}
    <ul class="topic-list">
      ${usedTopics.map(t => `<li class="topic-${t}"><strong>${topics[t]}</strong><span>${mr(articles.filter(a => a.topic === t).length)} लेख</span></li>`).join('\n      ')}
    </ul>
  </div>
</div></section>

<section id="books" class="section section-books"><div class="wrap books-inner">
  <div class="book-mock"><a href="https://amzn.in/d/0gy2U2w7" target="_blank" rel="noopener noreferrer" aria-label="अरे बघा आयुष्याकडे — Amazon वर खरेदी करा"><img class="book-cover" src="dist/atre-badha-ayushyakad-book.png" alt="अरे बघा आयुष्याकडे — डॉ. कृष्णा पोतदार" width="313" height="500"></a></div>
  <div>
    <p class="eyebrow">वाचनासाठी</p>
    <h2>पुस्तके</h2>
    <p class="lead">अरे बघा आयुष्याकडे</p>
    <p>डॉ. कृष्णा पोतदार</p>
    <a class="btn btn-primary" href="https://amzn.in/d/0gy2U2w7" target="_blank" rel="noopener noreferrer">Amazon वर खरेदी करा</a>
  </div>
</div></section>

<section id="contact" class="section section-contact"><div class="wrap">
  <div class="contact-card">
    <div><p class="eyebrow">संवाद</p><h2>संवाद साधूया</h2><p>लेखांविषयी अभिप्राय, प्रतिक्रिया किंवा साहित्यविषयक संवादासाठी नक्की संपर्क साधा.</p></div>
    <a class="btn btn-light" href="${waLink}" target="_blank" rel="noopener noreferrer">${icon.chat} WhatsApp वर संपर्क</a>
  </div>
</div></section>`,
  script: `document.querySelectorAll('[data-filter]').forEach(function(b){b.addEventListener('click',function(){var f=b.dataset.filter,g=document.querySelector('.grid');document.querySelectorAll('[data-filter]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});g.classList.toggle('is-filtered',f!=='all');g.querySelectorAll('.card[data-topic]').forEach(function(c){c.hidden=f!=='all'&&c.dataset.topic!==f})})});document.querySelectorAll('[data-card-share]').forEach(function(l){l.href='https://wa.me/?text='+encodeURIComponent(l.dataset.shareTitle+' — '+new URL(l.dataset.shareUrl,location.href).href)});`,
});
fs.writeFileSync('index.html', home);

/* ------------------------------------------------------------------ *
 *  Article pages                                                      *
 * ------------------------------------------------------------------ */
articles.forEach((a, i) => {
  const root = '../';
  const prose = a.verseLines ? a.body.slice(0, -a.verseLines) : a.body;
  const verse = a.verseLines ? `<blockquote class="verse">${a.body.slice(-a.verseLines).map(l => `<p>${esc(l)}</p>`).join('')}</blockquote>` : '';
  const prev = articles[(i - 1 + articles.length) % articles.length];
  const next = articles[(i + 1) % articles.length];
  const related = [...articles.filter(x => x !== a && x.topic === a.topic), ...articles.filter(x => x !== a && x.topic !== a.topic)].slice(0, 3);

  const html = page({
    title: `${a.title} — ${site.author}`,
    description: a.description,
    url: `${site.url}/dist/${a.slug}.html`,
    root,
    body: `
<div class="progress" aria-hidden="true"><span></span></div>
<article class="article topic-${a.topic}">
  <header class="article-head"><div class="wrap-narrow">
    <a class="back" href="${root}index.html#writing">${icon.back} सर्व लेख</a>
    <p class="eyebrow">${esc(a.category)} · ${topics[a.topic]}</p>
    <h1>${esc(a.title)}</h1>
    <div class="byline"><img src="${root}${site.photoSmall}" alt="" width="200" height="257"><div><strong>${site.author}</strong><span>${readTime(a)}</span></div></div>
    <a class="article-share" data-share href="https://wa.me/?text=${encodeURIComponent(a.title)}" target="_blank" rel="noopener noreferrer">${icon.chat} WhatsApp वर शेअर करा</a>
  </div></header>
  <div class="article-body wrap-narrow">
    ${prose.map(p => `<p>${esc(p)}</p>`).join('\n    ')}
    ${verse}
    <div class="endmark" aria-hidden="true">॥ ✳ ॥</div>
    <div class="share"><span>हा लेख आवडला? मित्रांना पाठवा</span><div class="share-actions"><a class="btn btn-small" data-share href="https://wa.me/?text=${encodeURIComponent(a.title)}" target="_blank" rel="noopener noreferrer">${icon.chat} WhatsApp वर शेअर करा</a><button type="button" class="btn btn-small" data-copy-link>लेखाची लिंक कॉपी करा</button></div><span class="share-status" data-share-status aria-live="polite"></span></div>
    <aside class="author-box"><img src="${root}${site.photoSmall}" alt="" width="200" height="257" loading="lazy"><div><p class="eyebrow">लेखक</p><h2>${site.author}</h2><p>${esc(site.bio[0])}</p><a href="${root}index.html#about">अधिक माहिती ${icon.arrow}</a></div></aside>
  </div>
</article>
<nav class="pager wrap-narrow" aria-label="इतर लेख">
  <a href="${prev.slug}.html"><small>${icon.back} मागील लेख</small><span>${esc(prev.title)}</span></a>
  <a href="${next.slug}.html" class="pager-next"><small>पुढील लेख ${icon.arrow}</small><span>${esc(next.title)}</span></a>
</nav>
<section class="section section-related"><div class="wrap">
  <div class="section-head"><div><p class="eyebrow">आणखी वाचा</p><h2>इतर लेख</h2></div></div>
  <div class="grid">${related.map(r => card(r, root)).join('\n')}</div>
</div></section>`,
    script: `(function(){var s=document.querySelector('.progress span'),h=document.documentElement;function u(){var m=h.scrollHeight-h.clientHeight;s.style.transform='scaleX('+(m>0?h.scrollTop/m:0)+')'}addEventListener('scroll',u,{passive:true});u();document.querySelectorAll('[data-share]').forEach(function(w){w.href='https://wa.me/?text='+encodeURIComponent(${JSON.stringify(a.title)}+' — '+location.href)});document.querySelectorAll('[data-card-share]').forEach(function(l){l.href='https://wa.me/?text='+encodeURIComponent(l.dataset.shareTitle+' — '+new URL(l.dataset.shareUrl,location.href).href)});var c=document.querySelector('[data-copy-link]'),p=document.querySelector('[data-share-status]');c.addEventListener('click',async function(){var t=location.href;try{if(!navigator.clipboard)throw new Error('clipboard unavailable');await navigator.clipboard.writeText(t);p.textContent='लेखाची लिंक कॉपी झाली.'}catch(e){var x=document.createElement('textarea');x.value=t;x.setAttribute('readonly','');x.style.position='fixed';x.style.opacity='0';document.body.appendChild(x);x.select();var ok=document.execCommand('copy');document.body.removeChild(x);p.textContent=ok?'लेखाची लिंक कॉपी झाली.':'लिंक कॉपी करता आली नाही. ब्राउझरचा address bar वापरा.'}})})();`,
  });
  fs.writeFileSync(a.url, html);
});

/* ------------------------------------------------------------------ *
 *  Stylesheet                                                         *
 * ------------------------------------------------------------------ */
fs.writeFileSync('dist/style.css', fs.readFileSync('site.css', 'utf8'));

console.log(`Built home page and ${articles.length} articles: ${articles.map(a => `${a.slug} (${a.body.length} ¶, ${a.minutes} min)`).join(', ')}`);
