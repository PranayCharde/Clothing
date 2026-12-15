import React, { useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ArrowLeft, ArrowRight, Heart, Plus, ShoppingBag } from 'lucide-react';
import { money } from '../services/features.js';

const img = (id, w = 800) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;

function usePointerTilt() {
  const reducedMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(pointerX, { stiffness: 180, damping: 24, mass: 0.45 });
  const rotateX = useSpring(pointerY, { stiffness: 180, damping: 24, mass: 0.45 });
  const onPointerMove = event => {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 12);
    pointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * -12);
  };
  const onPointerLeave = () => { pointerX.set(0); pointerY.set(0); };
  return { onPointerMove, onPointerLeave, reducedMotion, style: { rotateX, rotateY, transformPerspective: 950, transformStyle: 'preserve-3d' } };
}

const SIX_MOODS = [
  { label: 'WEDDING EDIT', cat: 'Sarees', image: 'photo-1610030469983-98e550d6193c' },
  { label: 'KANCHIPURAM SILKS', cat: 'Sarees', image: 'photo-1617627143750-d86bc21e42bb' },
  { label: 'KUNDAN & POLKI', cat: 'Jewellery', image: 'photo-1599643478518-a784e5dc4c8f' },
  { label: 'FESTIVE RADIANCE', cat: 'Sarees', image: 'photo-1610030469983-98e550d6193c' },
  { label: 'TEMPLE JEWELLERY', cat: 'Jewellery', image: 'photo-1617038220319-276d3cfab638' },
  { label: 'EVERYDAY HEIRLOOMS', cat: 'Jewellery', image: 'photo-1535632066927-ab7c9ab60908' },
];

const LOOKS = [
  {
    title: 'Gulmohar Muhurtham',
    image: 'photo-1610030469983-98e550d6193c',
    items: [
      { id: 1, name: 'The Gulmohar Silk Saree', type: 'SAREE', price: 12800, image: 'photo-1610030469983-98e550d6193c' },
      { id: 4, name: 'Gulabi Kundan Set', type: 'CHOKER SET', price: 5200, image: 'photo-1599643478518-a784e5dc4c8f' },
      { id: 2, name: 'Noor Jhumka Earrings', type: 'JHUMKAS', price: 2450, image: 'photo-1535632066927-ab7c9ab60908' },
      { id: 6, name: 'Aaina Pearl Bangles', type: 'BANGLES', price: 1800, image: 'photo-1611591437281-460bfbe1220a' },
    ],
  },
  {
    title: 'Chandni Heritage',
    image: 'photo-1617627143750-d86bc21e42bb',
    items: [
      { id: 3, name: 'The Chandni Banarasi', type: 'SAREE', price: 18400, image: 'photo-1617627143750-d86bc21e42bb' },
      { id: 8, name: 'Sitara Bridal Haar', type: 'TEMPLE HAAR', price: 7900, image: 'photo-1617038220319-276d3cfab638' },
      { id: 2, name: 'Noor Jhumka Earrings', type: 'JHUMKAS', price: 2450, image: 'photo-1535632066927-ab7c9ab60908' },
      { id: 6, name: 'Aaina Pearl Bangles', type: 'BANGLES', price: 1800, image: 'photo-1611591437281-460bfbe1220a' },
    ],
  },
  {
    title: 'Sunehri Sangeet',
    image: 'photo-1609357605129-26f69add5d6e',
    items: [
      { id: 5, name: 'Sunehri Garden Saree', type: 'SAREE', price: 9600, image: 'photo-1610030469983-98e550d6193c' },
      { id: 4, name: 'Gulabi Kundan Set', type: 'NECKLACE', price: 5200, image: 'photo-1599643478518-a784e5dc4c8f' },
      { id: 6, name: 'Aaina Pearl Bangles', type: 'BANGLES', price: 1800, image: 'photo-1611591437281-460bfbe1220a' },
    ],
  },
];

const SILK_CARDS = [
  { id: 1, name: 'The Gulmohar Silk Saree', title: 'GULMOHAR SILK', bg: '#7E1E32', price: 12800, image: 'photo-1610030469983-98e550d6193c', rot: -6, y: 18 },
  { id: 3, name: 'The Chandni Banarasi', title: 'CHANDNI ZARI', bg: '#4E2A7F', price: 18400, image: 'photo-1617627143750-d86bc21e42bb', rot: -3, y: 6 },
  { id: 5, name: 'Sunehri Garden Saree', title: 'SUNEHRI GARDEN', bg: '#D49A2A', price: 9600, image: 'photo-1609357605129-26f69add5d6e', rot: 0, y: 0 },
  { id: 7, name: 'The Amara Cotton Silk', title: 'AMARA LOOM', bg: '#1F6B4B', price: 6800, image: 'photo-1617627143750-d86bc21e42bb', rot: 3, y: 6 },
  { id: 8, name: 'Sitara Bridal Haar', title: 'SITARA HAAR', bg: '#9D2235', price: 7900, image: 'photo-1617038220319-276d3cfab638', rot: 6, y: 18 },
];

const BRIDAL_ITEMS = [
  { id: 1, name: 'The Gulmohar Silk Saree', note: 'Pure Silk · Hand-finished zari border', price: 12800, badge: '-20%', image: 'photo-1610030469983-98e550d6193c' },
  { id: 3, name: 'The Chandni Banarasi', note: 'Handwoven Silk · Antique gold zari', price: 18400, badge: null, image: 'photo-1617627143750-d86bc21e42bb' },
  { id: 8, name: 'Sitara Bridal Haar', note: '22K Gold-Tone · Temple statement necklace', price: 7900, badge: 'NEW', image: 'photo-1617038220319-276d3cfab638' },
  { id: 4, name: 'Gulabi Kundan Set', note: 'Kundan-Inspired · Necklace & earrings', price: 5200, badge: '-20%', image: 'photo-1599643478518-a784e5dc4c8f' },
  { id: 5, name: 'Sunehri Garden Saree', note: 'Soft Organza · Hand-embroidered florals', price: 9600, badge: null, image: 'photo-1609357605129-26f69add5d6e' },
];

export function SixMoods({ onSelectMood }) {
  return (
    <section className="moods-section section-pad" id="moods">
      <div className="moods-head">
        <div>
          <div className="eyebrow"><span /> THE MAHALAXMI ARCHIVE</div>
          <h2>Six Moods. <span className="grad-text">Timeless Drapes</span></h2>
        </div>
        <p className="moods-sub">Woven by hand, worn for a lifetime. Six saree &amp; jewellery stories, from quiet mornings to festive evenings.</p>
      </div>
      <div className="moods-grid">
        {SIX_MOODS.map((m, i) => <ArchiveCard key={m.label} mood={m} index={i} onSelectMood={onSelectMood} />)}
      </div>
    </section>
  );
}

function ArchiveCard({ mood, index, onSelectMood }) {
  const tilt = usePointerTilt();
  return <motion.button type="button" className="gopuram-card" {...tilt} onClick={() => onSelectMood(mood.cat)} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} whileHover={tilt.reducedMotion ? undefined : { y: -8, z: 10 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.5, delay: index * 0.06 }}>
    <div className="gopuram-finial" aria-hidden="true">✦</div>
    <div className="gopuram-frame"><img loading="lazy" src={img(mood.image, 600)} alt={mood.label} /></div>
    <span>{mood.label}</span>
  </motion.button>;
}

export function TryTheLook({ catalog, wish, onAdd, onWish, notify }) {
  const [idx, setIdx] = useState(0);
  const current = LOOKS[idx];
  const bundleRaw = current.items.reduce((s, it) => s + it.price, 0);
  const bundlePrice = Math.round(bundleRaw * 0.9);

  const resolveProduct = item => catalog.find(p => p.name === item.name || p.id === item.id) || item;

  const addFullLook = () => {
    current.items.forEach(it => onAdd(resolveProduct(it), true));
    notify(`${current.title} full look added to your bag!`);
  };

  return (
    <section className="try-look-section section-pad" id="try-look">
      <div className="try-look-grid">
        <div className="try-look-stage">
          <div className="eyebrow"><span /> STYLED HEAD TO TOE</div>
          <h2>Try the <span className="grad-text">Look.</span></h2>
          <p className="try-sub">Curated saree and imitation jewellery pairings. Tap a look to add individual pieces or the complete ensemble.</p>

          <div className="look-carousel">
            {LOOKS.map((lk, i) => {
              const offset = i - idx;
              const isCenter = i === idx;
              return (
                <motion.button
                  key={lk.title}
                  type="button"
                  className={`look-model ${isCenter ? 'center' : 'side'}`}
                  onClick={() => setIdx(i)}
                  animate={{
                    scale: isCenter ? 1 : 0.82,
                    opacity: isCenter ? 1 : 0.48,
                    filter: isCenter ? 'blur(0px)' : 'blur(2px)',
                    x: offset * 14,
                  }}
                  transition={{ duration: 0.45 }}
                >
                  <img src={img(lk.image, 700)} alt={lk.title} />
                </motion.button>
              );
            })}
          </div>

          <div className="look-controls">
            <button type="button" className="circle-nav" aria-label="Previous look" onClick={() => setIdx((idx - 1 + LOOKS.length) % LOOKS.length)}><ArrowLeft size={15} /></button>
            <span>{idx + 1} of {LOOKS.length} · <b>{current.title}</b></span>
            <button type="button" className="circle-nav" aria-label="Next look" onClick={() => setIdx((idx + 1) % LOOKS.length)}><ArrowRight size={15} /></button>
          </div>
        </div>

        <aside className="look-panel">
          <div className="look-panel-head">IN THIS LOOK</div>
          <div className="look-items">
            {current.items.map(item => {
              const prod = resolveProduct(item);
              const wished = wish.includes(prod.id);
              return (
                <div className="look-item-row" key={item.name}>
                  <img src={img(item.image, 200)} alt={item.name} />
                  <div className="look-item-info">
                    <small>MAHALAXMI · {item.type}</small>
                    <b>{item.name}</b>
                    <span>{money(item.price)}</span>
                  </div>
                  <div className="look-item-btns">
                    <button type="button" aria-label="Wishlist" className={wished ? 'wished' : ''} onClick={() => onWish(prod)}>
                      <Heart size={15} fill={wished ? 'currentColor' : 'none'} />
                    </button>
                    <button type="button" aria-label="Add to bag" onClick={() => onAdd(prod)}>
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="look-bundle-foot">
            <div>
              <small>Complete the look · Save 10%</small>
              <div className="bundle-prices"><s>{money(bundleRaw)}</s> <strong>{money(bundlePrice)}</strong></div>
            </div>
            <button type="button" className="button button-maroon" onClick={addFullLook}>
              Add full look to bag <ShoppingBag size={15} />
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}

export function PickASilk({ catalog, wish, onAdd, onWish }) {
  const resolveProduct = item => catalog.find(p => p.name === item.name || p.id === item.id) || item;

  return (
    <section className="pick-silk-section section-pad" id="pick-silk">
      <div className="pick-head">
        <h2>Pick a <span className="grad-text">Silk</span></h2>
        <p>Tilt a card, poke the silk. Hit <b>+</b> to drop a piece into your bag.</p>
      </div>
      <div className="silk-arc">
        {SILK_CARDS.map(card => <SilkCard key={card.id} card={card} product={resolveProduct(card)} wished={wish.includes(resolveProduct(card).id)} onAdd={onAdd} onWish={onWish} />)}
      </div>
    </section>
  );
}

function SilkCard({ card, product, wished, onAdd, onWish }) {
  const tilt = usePointerTilt();
  return <motion.div className="silk-card" {...tilt} style={{ ...tilt.style, background: card.bg, rotate: card.rot, y: card.y }} whileHover={tilt.reducedMotion ? undefined : { y: card.y - 10, z: 16, rotate: 0 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 240, damping: 24 }}>
    <div className="silk-bg-title">{card.title}</div>
    <button type="button" className={`silk-wish ${wished ? 'wished' : ''}`} aria-label="Wishlist" onClick={() => onWish(product)}><Heart size={15} fill={wished ? 'currentColor' : 'none'} /></button>
    <img loading="lazy" src={img(card.image, 600)} alt={card.title} />
    <div className="silk-card-foot"><span>{money(card.price)}</span><button type="button" className="silk-plus" aria-label={`Add ${card.title}`} onClick={() => onAdd(product)}><Plus size={16} /></button></div>
  </motion.div>;
}

export function BridalCarousel({ catalog, wish, onAdd, onWish }) {
  const [center, setCenter] = useState(0);
  const current = BRIDAL_ITEMS[center];
  const prod = catalog.find(p => p.id === current.id || p.name === current.name) || current;
  const wished = wish.includes(prod.id);

  return (
    <section className="bridal-section section-pad" id="bridal">
      <div className="bridal-head">
        <div className="eyebrow"><span /> FOR THE MUHURTHAM AND EVERY VOW AFTER</div>
        <h2>The Bridal <span className="grad-text">Collection</span></h2>
      </div>
      <div className="bridal-arc">
        {BRIDAL_ITEMS.map((item, i) => {
          const offset = i - center;
          const isCenter = i === center;
          return (
            <motion.button
              key={item.id}
              type="button"
              className={`bridal-arch-card ${isCenter ? 'active' : ''}`}
              onClick={() => setCenter(i)}
              animate={{
                scale: isCenter ? 1.04 : Math.max(0.74, 0.9 - Math.abs(offset) * 0.08),
                rotate: offset * 5,
                y: Math.abs(offset) * 18,
                opacity: isCenter ? 1 : Math.max(0.35, 0.85 - Math.abs(offset) * 0.22),
              }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            >
              {item.badge && <span className="bridal-tag">{item.badge}</span>}
              <img loading="lazy" src={img(item.image, 650)} alt={item.name} />
            </motion.button>
          );
        })}
      </div>
      <div className="bridal-meta">
        <h3>{current.name}</h3>
        <p>{current.note}</p>
        <strong>{money(current.price)}</strong>
        <div className="bridal-actions">
          <button type="button" className="circle-nav" aria-label="Previous bridal piece" onClick={() => setCenter((center - 1 + BRIDAL_ITEMS.length) % BRIDAL_ITEMS.length)}><ArrowLeft size={15} /></button>
          <button type="button" className="button button-maroon" onClick={() => onAdd(prod)}>Add to bag</button>
          <button type="button" className={`circle-nav ${wished ? 'wished' : ''}`} aria-label="Save bridal piece" onClick={() => onWish(prod)}><Heart size={15} fill={wished ? 'currentColor' : 'none'} /></button>
          <button type="button" className="circle-nav" aria-label="Next bridal piece" onClick={() => setCenter((center + 1) % BRIDAL_ITEMS.length)}><ArrowRight size={15} /></button>
        </div>
      </div>
    </section>
  );
}

const RAIL_FILTERS = ['All pieces', 'Sarees', 'Jewellery'];

export function TheHeritageRail({ catalog, onOpen, onAdd }) {
  const [tab, setTab] = useState('All pieces');
  const [hovered, setHovered] = useState(null);
  const items = tab === 'All pieces' ? catalog : catalog.filter(p => p.category === tab);
  const activeItem = hovered || items[0];

  return (
    <section className="rail-section section-pad" id="the-rack">
      <div className="rail-head">
        <div className="eyebrow"><span /> THE CURATED RAIL</div>
        <h2>Every piece, <span className="grad-text">on the rail.</span></h2>
        <div className="rail-chips">
          {RAIL_FILTERS.map(f => (
            <button key={f} type="button" className={tab === f ? 'active' : ''} onClick={() => { setTab(f); setHovered(null); }}>
              {f} <i>{f === 'All pieces' ? catalog.length : catalog.filter(p => p.category === f).length}</i>
            </button>
          ))}
        </div>
      </div>

      <div className="rail-stage">
        <div className="rail-chrome-rod" aria-hidden="true" />
        <div className="rail-hangers">
          {items.map(p => (
            <motion.div
              key={p.id}
              className={`rail-hanger ${activeItem?.id === p.id ? 'focused' : ''}`}
              onMouseEnter={() => setHovered(p)}
              onFocus={() => setHovered(p)}
              whileHover={{ y: -12, scale: 1.07 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            >
              <div className="hanger-hook" aria-hidden="true" />
              <div className="hanger-bar" aria-hidden="true" />
              <button type="button" className="hanger-drape" onClick={() => onOpen(p)}>
                <img src={p.image?.startsWith('http') ? p.image : img(p.image, 500)} alt={p.name} />
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {activeItem && (
        <div className="rail-caption">
          <span>{activeItem.name.toUpperCase()} · {money(activeItem.price)}</span>
          <div>
            <button type="button" className="text-link" onClick={() => onOpen(activeItem)}>Inspect piece</button>
            <button type="button" className="button button-maroon" onClick={() => onAdd(activeItem)}>Add to bag</button>
          </div>
        </div>
      )}
    </section>
  );
}

const MUSE_LEFT = ['photo-1610030469983-98e550d6193c', 'photo-1609357605129-26f69add5d6e', 'photo-1599643478518-a784e5dc4c8f'];
const MUSE_RIGHT = ['photo-1617627143750-d86bc21e42bb', 'photo-1617038220319-276d3cfab638', 'photo-1535632066927-ab7c9ab60908'];

export function TheMuseShowcase({ onShop }) {
  return (
    <section className="muse-section section-pad" id="muse-film">
      <div className="muse-head">
        <div className="eyebrow"><span /> THE MAHALAXMI EDITORIAL</div>
        <h2>Feel the <span className="grad-text">drape.</span></h2>
      </div>
      <div className="muse-stage">
        <div className="muse-col muse-col-up" aria-hidden="true">
          {[...MUSE_LEFT, ...MUSE_LEFT].map((id, i) => <img key={i} loading="lazy" src={img(id, 500)} alt="" />)}
        </div>
        <div className="muse-center-frame">
          <span className="corner tl" /><span className="corner tr" />
          <span className="corner bl" /><span className="corner br" />
          <img src={img('photo-1617627143750-d86bc21e42bb', 1200)} alt="Mahalaxmi heritage silk and jewellery editorial" />
          <div className="muse-overlay">
            <span>ROYAL HERITAGE · 2026</span>
            <h3>Handwoven Silks &amp; Temple Gold</h3>
          </div>
        </div>
        <div className="muse-col muse-col-down" aria-hidden="true">
          {[...MUSE_RIGHT, ...MUSE_RIGHT].map((id, i) => <img key={i} loading="lazy" src={img(id, 500)} alt="" />)}
        </div>
      </div>
      <div className="muse-cta">
        <button type="button" className="button button-maroon" onClick={onShop}>
          Purchase the Collection <ArrowRight size={15} />
        </button>
      </div>
    </section>
  );
}
