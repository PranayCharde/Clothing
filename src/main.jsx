import React, { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight, Camera, Check, ChevronDown, Gem, Heart, Menu, MessageCircle, Minus, Moon, Plus, RefreshCcw, Ruler, Search, ShoppingBag, Sparkles, Sun, Truck, X } from 'lucide-react';
import './style.css';
import './details.css';
import './forms.css';
import './motion.css';
import './features.css';
import './noolam.css';
import { fetchCatalog, productImage } from './services/catalog.js';
import { api, openRazorpayCheckout } from './services/api.js';
import { buildWhatsAppUrl, checkPincode, computeGstBreakdown, money, validateCoupon } from './services/features.js';
import { useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import Lenis from 'lenis';
import OrdersDialog from './components/OrdersDialog.jsx';
import PolicyDialog from './components/PolicyDialog.jsx';
import ProductReviews from './components/ProductReviews.jsx';
import { OrdersPage, PoliciesPage } from './components/PageViews.jsx';
import { BridalCarousel, PickASilk, SixMoods, TheHeritageRail, TheMuseShowcase, TryTheLook } from './components/ShowroomSections.jsx';
import CardSplitAccordion from './components/CardSplitAccordion.jsx';
import './accordion.css';
import './scroll-story.css';
const HeroJewellery = lazy(() => import('./components/HeroJewellery.jsx'));
const AtelierShowcase3D = lazy(() => import('./components/AtelierShowcase3D.jsx'));
const AdminPage = lazy(() => import('./components/AdminPage.jsx'));

const ATELIER_CHAPTERS = [
  { code: '01 / KUNDAN', tag: '22K GOLD TONE · JAIPUR', title: 'The Aaina Kundan Pendant', copy: 'Hand-set glass kundan framed by luminous pearl drops, balanced to catch warm evening light.' },
  { code: '02 / TEMPLE', tag: 'HAND-FINISHED · ANTIQUE GOLD', title: 'The Noor Temple Jhumka', copy: 'Sculpted dome filigree with twelve suspended freshwater-style pearls for effortless movement.' },
  { code: '03 / ZARI', tag: 'HERITAGE WEAVE · BANARAS', title: 'The Gulmohar Zari Medallion', copy: 'Interwoven metallic knotwork inspired by vintage Banarasi brocade borders and heirloom seals.' },
];

const CRAFT_STEPS = [
  { step: '01 / LOOM & SKETCH', title: 'Drawn by hand', copy: 'Every saree border and jewellery silhouette begins on paper in our Mumbai studio, inspired by archival Indian motifs.' },
  { step: '02 / PURE SILK', title: 'Patiently woven', copy: 'Master weavers in Banaras and Bengal spend weeks on a single loom, interlacing pure mulberry silk with antique zari.' },
  { step: '03 / ARTISAN SETTING', title: 'Finished to keep', copy: 'Each kundan stone and pearl drop is set individually, then inspected for weight, balance, and skin-friendly comfort.' },
  { step: '04 / HEIRLOOM BOX', title: 'Packed with care', copy: 'Wrapped in breathable muslin and rigid keepsake boxes so your pieces stay luminous for decades to come.' },
];

const FAQ_ITEMS = [
  { id: 1, title: 'Are these real gold and pearls?', icon: <Gem size={16} />, content: 'Our jewellery is imitation kundan, polki and temple-style work — crafted to look and feel like heirlooms without the heavy price. Every piece is checked for a skin-friendly finish and nickel-safe plating before it leaves the studio.' },
  { id: 2, title: 'Do you deliver pan-India with COD?', icon: <Truck size={16} />, content: 'Yes. We ship across India with Cash on Delivery and prepaid options. Orders above ₹5,000 ship free, and every parcel is insured, tracked, and packed in a keepsake box so it arrives exactly as intended.' },
  { id: 3, title: 'How do I find my perfect size?', icon: <Ruler size={16} />, content: 'Saree blouses are made to measure — share your bust, waist and sleeve length at checkout or on WhatsApp and our stylists will guide you. Jewellery follows standard Indian sizing, and bangles include a free exchange.' },
  { id: 4, title: 'What is your return & care policy?', icon: <RefreshCcw size={16} />, content: 'Unworn pieces can be returned within 7 days of delivery. Store silk in muslin, keep perfume away from the fabric, and polish gold-tone jewellery with a soft dry cloth to keep it luminous for years.' },
  { id: 5, title: 'Can I book a bridal consultation?', icon: <Sparkles size={16} />, content: 'Absolutely — our stylists curate saree and jewellery pairings for weddings, receptions and mehendi. Message us on WhatsApp or book a free video consultation; we will build your look piece by piece.' },
];

const products = [
  { id: 1, name: 'The Gulmohar Silk Saree', category: 'Sarees', type: 'Silk', price: 12800, old: 16000, tag: 'BESTSELLER', color: '#c8a293', image: 'photo-1610030469983-98e550d6193c', detail: 'Pure silk · Hand-finished zari border' },
  { id: 2, name: 'Noor Jhumka Earrings', category: 'Jewellery', type: 'Earrings', price: 2450, old: 3200, tag: 'JUST IN', color: '#b58d4c', image: 'photo-1535632066927-ab7c9ab60908', detail: 'Gold tone · Pearl drops' },
  { id: 3, name: 'The Chandni Banarasi', category: 'Sarees', type: 'Banarasi', price: 18400, old: null, tag: 'LIMITED EDITION', color: '#89958a', image: 'photo-1617627143750-d86bc21e42bb', detail: 'Handwoven silk · Antique gold zari' },
  { id: 4, name: 'Gulabi Kundan Set', category: 'Jewellery', type: 'Necklaces', price: 5200, old: 6500, tag: 'MADE TO TREASURE', color: '#c9958a', image: 'photo-1599643478518-a784e5dc4c8f', detail: 'Kundan-inspired · Necklace & earrings' },
  { id: 5, name: 'Sunehri Garden Saree', category: 'Sarees', type: 'Designer', price: 9600, old: null, tag: 'NEW ARRIVAL', color: '#c4b8a1', image: 'photo-1609357605129-26f69add5d6e', detail: 'Soft organza · Hand-embroidered florals' },
  { id: 6, name: 'Aaina Pearl Bangles', category: 'Jewellery', type: 'Bangles', price: 1800, old: null, tag: 'EVERYDAY HEIRLOOM', color: '#c6a96d', image: 'photo-1611591437281-460bfbe1220a', detail: 'Set of two · Gold-plated brass' },
  { id: 7, name: 'The Amara Cotton Silk', category: 'Sarees', type: 'Cotton', price: 6800, old: 8200, tag: 'EASY ELEGANCE', color: '#a9a08c', image: 'photo-1617627143750-d86bc21e42bb', detail: 'Bengal cotton silk · Handloom' },
  { id: 8, name: 'Sitara Bridal Haar', category: 'Jewellery', type: 'Bridal', price: 7900, old: null, tag: 'OCCASION EDIT', color: '#a7835e', image: 'photo-1617038220319-276d3cfab638', detail: 'Temple-inspired · Statement necklace' },
];
const img = (id, w=800) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;

function App() {
  const reduceMotion=useReducedMotion();
  const heroRef=useRef(null);
  const storyRef=useRef(null);
  const atelierRef=useRef(null);
  const craftRef=useRef(null);
  const lookbookRef=useRef(null);
  const {scrollYProgress:heroProgress}=useScroll({target:heroRef,offset:['start start','end start']});
  const {scrollYProgress:storyProgress}=useScroll({target:storyRef,offset:['start end','end start']});
  const {scrollYProgress:atelierProgress}=useScroll({target:atelierRef,offset:['start end','end start']});
  const {scrollYProgress:craftProgress}=useScroll({target:craftRef,offset:['start 0.85','end 0.4']});
  const {scrollYProgress:lookbookProgress}=useScroll({target:lookbookRef,offset:['start end','end start']});
  const {scrollYProgress:pageProgress}=useScroll();
  const heroImageY=useSpring(useTransform(heroProgress,[0,1],[0,95]),{stiffness:80,damping:26,mass:.3});
  const heroImageScale=useTransform(heroProgress,[0,1],[1.04,1.17]);
  const heroCopyY=useTransform(heroProgress,[0,1],[0,65]);
  const modelProgress=useSpring(heroProgress,{stiffness:55,damping:24,mass:.5});
  const atelierModelProgress=useSpring(atelierProgress,{stiffness:60,damping:24,mass:.4});
  const craftLineScale=useSpring(craftProgress,{stiffness:90,damping:28});
  const lookbookLeftY=useSpring(useTransform(lookbookProgress,[0,1],[28,-28]),{stiffness:65,damping:26});
  const lookbookMidY=useSpring(useTransform(lookbookProgress,[0,1],[-18,22]),{stiffness:65,damping:26});
  const lookbookRightY=useSpring(useTransform(lookbookProgress,[0,1],[36,-24]),{stiffness:65,damping:26});
  const storyImageY=useSpring(useTransform(storyProgress,[0,1],[34,-34]),{stiffness:60,damping:25,mass:.35});
  const heroPX=useMotionValue(0);
  const heroPY=useMotionValue(0);
  const heroPXs=useSpring(heroPX,{stiffness:55,damping:18,mass:.4});
  const heroPYs=useSpring(heroPY,{stiffness:55,damping:18,mass:.4});
  const heroRotX=useTransform(heroPYs,v=>v*-4);
  const heroRotY=useTransform(heroPXs,v=>v*5);
  const badgeRotX=useTransform(heroPYs,v=>v*7);
  const badgeRotY=useTransform(heroPXs,v=>v*-9);
  const heroPointerMove=e=>{
    if(reduceMotion||e.pointerType!=='mouse')return;
    const r=e.currentTarget.getBoundingClientRect();
    heroPX.set(((e.clientX-r.left)/r.width)-0.5);
    heroPY.set(((e.clientY-r.top)/r.height)-0.5);
  };
  const heroPointerLeave=()=>{heroPX.set(0);heroPY.set(0)};
  const [atelierIndex, setAtelierIndex] = useState(0);
  React.useEffect(() => {
    const unsubscribe = atelierProgress.on('change', progress => {
      const chapter = Math.min(2, Math.floor(Math.min(0.999, progress) * 3));
      setAtelierIndex(current => current === chapter ? current : chapter);
    });
    return unsubscribe;
  }, [atelierProgress]);
  const [route, setRoute] = useState(() => (typeof window !== 'undefined' ? window.location.pathname : '/'));
  const [policyTab, setPolicyTab] = useState('shipping');
  const [darkMode, setDarkMode] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('mahalakshmi-theme') === 'dark'));
  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('mahalakshmi-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);
  React.useEffect(() => {
    const onPop = () => setRoute(window.location.pathname || '/');
    const onKey = e => {
      if (e.key === 'Escape') {
        setSelectedProduct(null); setCartOpen(false); setAuthOpen(false);
        setCheckoutOpen(false); setOrdersOpen(false); setPolicyKey(null); setMenuOpen(false);
      }
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('popstate', onPop); window.removeEventListener('keydown', onKey); };
  }, []);
  const navigate = (path, opts = {}) => {
    if (opts.category) setFilter(opts.category);
    if (opts.policy) setPolicyTab(opts.policy);
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    setRoute(path);
    setMenuOpen(false);
    if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
    else window.scrollTo({ top: 0, behavior: 'auto' });
  };
  const [cart, setCart] = useState(()=>{try{return JSON.parse(localStorage.getItem('mahalaxmi-cart')||'{}')}catch{return {}}});
  const [wish, setWish] = useState(()=>{try{return JSON.parse(localStorage.getItem('mahalaxmi-wishlist')||'[]')}catch{return []}});
  const [catalog,setCatalog]=useState(products);
  const [catalogMode,setCatalogMode]=useState('sample');
  const [smallScreen,setSmallScreen]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(max-width: 620px)').matches);
  const [modelReady,setModelReady]=useState(false);
  const [session,setSession]=useState(()=>{try{return JSON.parse(localStorage.getItem('mahalaxmi-session')||'null')}catch{return null}});
  const [authOpen,setAuthOpen]=useState(false);
  const [authMode,setAuthMode]=useState('login');
  const [authError,setAuthError]=useState('');
  const [pendingCheckout,setPendingCheckout]=useState(false);
  const [checkoutOpen,setCheckoutOpen]=useState(false);
  const [checkoutError,setCheckoutError]=useState('');
  const [checkoutBusy,setCheckoutBusy]=useState(false);
  const [selectedProduct,setSelectedProduct]=useState(null);
  const [quantity,setQuantity]=useState(1);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All pieces');
  const [sort, setSort] = useState('Featured');
  const [toast, setToast] = useState('');
  const [email, setEmail] = useState('');
  const [emailError,setEmailError]=useState('');
  const [joined, setJoined] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [policyKey, setPolicyKey] = useState(null);
  const [detailPin, setDetailPin] = useState('');
  const [detailPinResult, setDetailPinResult] = useState(null);
  const [detailPinErr, setDetailPinErr] = useState('');
  const count = Object.values(cart).reduce((a,b)=>a+b,0);
  const cartProducts = catalog.filter(p=>cart[p.id]);
  const total = cartProducts.reduce((a,p)=>a+p.price*cart[p.id],0);
  const discount = appliedCoupon ? Math.min(appliedCoupon.discount, total) : 0;
  const discountedTotal = Math.max(0, total - discount);
  const shippingCost = discountedTotal >= 5000 || discountedTotal === 0 ? 0 : 150;
  React.useEffect(()=>localStorage.setItem('mahalaxmi-cart',JSON.stringify(cart)),[cart]);
  React.useEffect(()=>localStorage.setItem('mahalaxmi-wishlist',JSON.stringify(wish)),[wish]);
  React.useEffect(()=>session?localStorage.setItem('mahalaxmi-session',JSON.stringify(session)):localStorage.removeItem('mahalaxmi-session'),[session]);
  const lenisRef = useRef(null);
  React.useEffect(() => {
    if (reduceMotion) return;
    const lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenisRef.current = lenis;
    let rafId;
    const raf = time => { lenis.raf(time); rafId = requestAnimationFrame(raf); };
    rafId = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(rafId); lenis.destroy(); lenisRef.current = null; };
  }, [reduceMotion]);
  React.useEffect(() => {
    if (!lenisRef.current) return;
    if (cartOpen || selectedProduct || authOpen || checkoutOpen || ordersOpen || policyKey) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [cartOpen, selectedProduct, authOpen, checkoutOpen, ordersOpen, policyKey]);
  React.useEffect(()=>{
    const query=window.matchMedia('(max-width: 620px)');
    let idleId;
    let timerId;
    const schedule=()=>{if(query.matches){setModelReady(false);return}if('requestIdleCallback'in window)idleId=window.requestIdleCallback(()=>setModelReady(true),{timeout:1400});else timerId=window.setTimeout(()=>setModelReady(true),650)};
    const change=event=>{setSmallScreen(event.matches);schedule()};
    query.addEventListener('change',change);
    schedule();
    return()=>{query.removeEventListener('change',change);if(idleId)window.cancelIdleCallback(idleId);window.clearTimeout(timerId)};
  },[]);
  React.useEffect(()=>{let active=true;fetchCatalog().then(items=>{if(active&&items.length){setCatalog(items);setCatalogMode('live')}}).catch(()=>{});return()=>{active=false}},[]);
  const visible = useMemo(() => {
    let list = catalog.filter(p => (filter==='All pieces' || (filter==='Saved' ? wish.includes(p.id) : p.category===filter)) && `${p.name} ${p.type}`.toLowerCase().includes(query.toLowerCase()));
    if (sort==='Price: low to high') list.sort((a,b)=>a.price-b.price);
    if (sort==='Price: high to low') list.sort((a,b)=>b.price-a.price);
    return list;
  }, [catalog,filter,sort,query,wish]);
  const notify = text => { setToast(text); window.clearTimeout(window.__toastTimer); window.__toastTimer=window.setTimeout(()=>setToast(''),2300); };
  const add = (p, silent = false) => { setCart(c=>({...c,[p.id]:(c[p.id]||0)+1})); if (!silent) notify(`${p.name} added to your bag`); };
  const change = (id,n) => setCart(c=>{const next={...c}; if(n<=0) delete next[id]; else next[id]=n; return next;});
  const toggleWish = p => {
    const exists = wish.includes(p.id);
    setWish(w=>exists?w.filter(x=>x!==p.id):[...w,p.id]);
    notify(exists?'Removed from your wishlist':'Saved to your wishlist');
    if (session?.token && catalogMode==='live') api(`/api/account/wishlist/${p.id}`,{method:'PUT',token:session.token}).catch(()=>{});
  };
  const applyCoupon = async () => {
    setCouponError('');
    try {
      const res = await validateCoupon(couponInput, total, catalogMode);
      setAppliedCoupon(res);
      notify(res.message);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.message);
    }
  };
  const checkDetailPincode = async e => {
    e.preventDefault();
    setDetailPinErr('');
    setDetailPinResult(null);
    try { setDetailPinResult(await checkPincode(detailPin)); }
    catch (err) { setDetailPinErr(err.message); }
  };
  const goShop = cat => { navigate('/shop', { category: cat || 'All pieces' }); };
  const beginCheckout = () => { setCartOpen(false); if(!session){setPendingCheckout(true);setAuthError('');setAuthOpen(true);return} setCheckoutError('');setCheckoutOpen(true); };
  const completeAuth = async values => {
    setAuthError('');
    try { const result=await api(`/api/auth/${authMode==='register'?'register':'login'}`,{body:values,method:'POST'});setSession({token:result.token,user:result.user});setAuthOpen(false);if(pendingCheckout){setPendingCheckout(false);setCheckoutOpen(true)} }
    catch(error){setAuthError(error.message)}
  };
  const completeCheckout = async ({ paymentMethod, ...address }) => {
    setCheckoutBusy(true);setCheckoutError('');
    try {
      if(catalogMode!=='live') throw new Error('Start the API and load live products before placing an order.');
      const order=await api('/api/orders/checkout',{method:'POST',token:session.token,body:{items:cartProducts.map(p=>({productId:p.id,quantity:cart[p.id]})),address,paymentMethod,couponCode:appliedCoupon?.code}});
      if (paymentMethod === 'cod') {
        setCart({});
        setAppliedCoupon(null);
        setCouponInput('');
        setCheckoutOpen(false);
        notify(`Order ${order.orderNumber || ''} confirmed via Cash on Delivery.`);
        return;
      }
      const checkout=await openRazorpayCheckout({key:order.keyId,amount:order.amount,currency:order.currency,name:'Mahalaxmi',description:'A little lovely, just for you',order_id:order.razorpayOrderId,prefill:{name:session.user.name,email:session.user.email},theme:{color:'#39342c'},handler:async response=>{
        try { await api(`/api/orders/${order.orderId}/verify-payment`,{method:'POST',token:session.token,body:response});setCart({});setAppliedCoupon(null);setCouponInput('');setCheckoutOpen(false);notify('Payment received. Your order is being prepared.'); }
        catch(error){setCheckoutError(error.message);}
      },modal:{ondismiss:()=>setCheckoutError('Checkout was closed. Your order remains unpaid; you can try again.') }});
      checkout.open();
    } catch(error){setCheckoutError(error.message)} finally {setCheckoutBusy(false)}
  };
  const pillNav = (
    <header className="pill-nav">
      <button type="button" className="pill-brand" style={{border:0,background:'none',textAlign:'left'}} onClick={()=>navigate('/')}>MAHALAXMI<span>SAREE &amp; JEWELLERY</span></button>
      <nav className="pill-links">
        <button type="button" className={route==='/'?'active-route':''} onClick={()=>navigate('/')}>Home</button>
        <button type="button" className={route==='/shop'?'active-route':''} onClick={()=>navigate('/shop',{category:'All pieces'})}>Shop</button>
        <button type="button" className={route==='/atelier'?'active-route':''} onClick={()=>navigate('/atelier')}>3D Atelier</button>
        <button type="button" className={route==='/bridal'?'active-route':''} onClick={()=>navigate('/bridal')}>Bridal</button>
        <button type="button" className={route==='/story'?'active-route':''} onClick={()=>navigate('/story')}>Our Story</button>
        <button type="button" className={route==='/orders'?'active-route':''} onClick={()=>navigate('/orders')}>Orders</button>
        <button type="button" className={route==='/admin'?'active-route':''} onClick={()=>navigate('/admin')}>Admin</button>
      </nav>
      <div className="pill-actions">
        <button type="button" className="pill-icon" aria-label="Switch color theme" title={darkMode?'Ivory Silk':'Royal Wine'} onClick={()=>setDarkMode(!darkMode)}>{darkMode?<Sun size={15}/>:<Moon size={15}/>}</button>
        <button type="button" className="pill-icon" aria-label="Search" onClick={()=>setSearchOpen(!searchOpen)}><Search size={15}/></button>
        <button type="button" className="pill-icon" aria-label="Saved wishlist" onClick={()=>goShop('Saved')}><Heart size={15}/>{wish.length>0&&<i>{wish.length}</i>}</button>
        <button type="button" className="pill-icon" aria-label="Your bag" onClick={()=>setCartOpen(true)}><ShoppingBag size={15}/>{count>0&&<i>{count}</i>}</button>
        <button type="button" className="pill-cta" onClick={()=>session?(setSession(null),notify('You are signed out.')):(setAuthError(''),setAuthOpen(true))}>{session?'Sign out':'Sign in'} <ArrowRight size={14}/></button>
        <button type="button" className="pill-icon pill-menu-btn" aria-label="Open navigation menu" onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?<X size={15}/>:<Menu size={15}/>}</button>
      </div>
      {menuOpen && (
        <div className="pill-mobile-drawer">
          <button type="button" onClick={()=>navigate('/')}>Home</button>
          <button type="button" onClick={()=>navigate('/shop',{category:'All pieces'})}>Shop</button>
          <button type="button" onClick={()=>navigate('/atelier')}>3D Atelier</button>
          <button type="button" onClick={()=>navigate('/bridal')}>Bridal</button>
          <button type="button" onClick={()=>navigate('/story')}>Our Story</button>
          <button type="button" onClick={()=>navigate('/orders')}>Orders</button>
          <button type="button" onClick={()=>navigate('/admin')}>Admin</button>
          <button type="button" onClick={()=>navigate('/policies')}>Policies &amp; Care</button>
        </div>
      )}
    </header>
  );
  const isHome = route === '/';
  const showShop = isHome || route === '/shop';
  const showAtelier = isHome || route === '/atelier';
  const showBridal = isHome || route === '/bridal';
  const showStory = isHome || route === '/story';

  return <>
    <motion.div className="page-progress" style={{scaleX:pageProgress}} aria-hidden="true" />
    {isHome ? (
      <section className="showroom-hero" id="top" ref={heroRef} onPointerMove={heroPointerMove} onPointerLeave={heroPointerLeave}>
        <motion.img className="showroom-hero-bg" style={{y:reduceMotion?0:heroImageY,scale:reduceMotion?1:heroImageScale}} src={img('photo-1610030469983-98e550d6193c',1800)} alt="Mahalaxmi heritage saree and jewellery showroom"/>
        <div className="showroom-hero-scrim" aria-hidden="true"/>
        <div className="pill-nav-wrap">{pillNav}</div>
        <AnimatePresence>{searchOpen&&<motion.div className="search-panel" initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}><Search size={19}/><input autoFocus placeholder="Search sarees, kundan, jhumkas..." value={query} onChange={e=>{setQuery(e.target.value);if(route!=='/shop')navigate('/shop');}}/><button onClick={()=>{setQuery('');setSearchOpen(false)}}><X size={18}/></button></motion.div>}</AnimatePresence>
        <div className="showroom-hero-body">
          <motion.div className="showroom-hero-copy" style={{y:reduceMotion?0:heroCopyY,rotateX:reduceMotion?0:heroRotX,rotateY:reduceMotion?0:heroRotY,transformPerspective:950}}>
            <div className="showroom-chip">✦ HERITAGE SILKS · 22K IMITATION JEWELLERY</div>
            <h1>Woven for<br/>the Divine.</h1>
            <p>Handloom Kanjeevaram &amp; Banarasi silks paired with skin-safe Kundan, Polki, and Temple jewellery — crafted for your most treasured vows and celebrations.</p>
            <div className="showroom-ctas">
              <button className="button button-maroon" onClick={()=>navigate('/bridal')}>Bridal &amp; Try the Look <ArrowUpRight size={15}/></button>
              <button className="btn-white-pill" onClick={()=>navigate('/shop',{category:'All pieces'})}>Browse Catalog <ArrowUpRight size={15}/></button>
            </div>
          </motion.div>
          <motion.div className="showroom-3d-badge" style={{rotateX:reduceMotion?0:badgeRotX,rotateY:reduceMotion?0:badgeRotY,transformPerspective:700}}>
            {modelReady
              ? <Suspense fallback={<div className="atelier-drag-hint">LOADING 3D…</div>}><HeroJewellery scrollProgress={modelProgress}/></Suspense>
              : <button className="atelier-drag-hint" style={{position:'static',transform:'none',margin:'auto',border:0,background:'none',color:'#d7be8e'}} onClick={()=>setModelReady(true)}>VIEW 3D BANGLE</button>}
          </motion.div>
        </div>
        <div className="maroon-ticker"><div className="ticker-track">{Array.from({length:4},(_,i)=><span key={i}>TRY THE LOOK <b>✦</b> PURE ZARI SILKS <b>✦</b> KUNDAN &amp; TEMPLE JEWELLERY <b>✦</b> PAN-INDIA COD <b>✦</b> BRIDAL HEIRLOOMS <b>✦</b></span>)}</div></div>
      </section>
    ) : (
      <>
        <div className="subpage-bar">{pillNav}</div>
        <AnimatePresence>{searchOpen&&<motion.div className="search-panel" initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}><Search size={19}/><input autoFocus placeholder="Search sarees, kundan, jhumkas..." value={query} onChange={e=>{setQuery(e.target.value);if(route!=='/shop')navigate('/shop');}}/><button onClick={()=>{setQuery('');setSearchOpen(false)}}><X size={18}/></button></motion.div>}</AnimatePresence>
      </>
    )}
    <main>
      {route === '/orders' && <OrdersPage session={session} onRequireAuth={()=>{setAuthError('');setAuthOpen(true)}} notify={notify} onShop={()=>navigate('/shop',{category:'All pieces'})}/>}
      {route === '/policies' && <PoliciesPage initialTab={policyTab}/>}
      {route === '/admin' && <Suspense fallback={<div className="orders-empty">Loading Admin Console…</div>}><AdminPage session={session} onRequireAuth={()=>{setAuthError('');setAuthOpen(true)}} notify={notify}/></Suspense>}
      {isHome && <SixMoods onSelectMood={cat=>goShop(cat)}/>}
      {showBridal && <TryTheLook catalog={catalog} wish={wish} onAdd={add} onWish={toggleWish} notify={notify}/>}
      {isHome && <PickASilk catalog={catalog} wish={wish} onAdd={add} onWish={toggleWish}/>}
      {showShop && <TheHeritageRail catalog={catalog} onOpen={p=>{setSelectedProduct(p);setQuantity(1)}} onAdd={add}/>}
      {showBridal && <TheMuseShowcase onShop={()=>navigate('/shop',{category:'All pieces'})}/>}
      {showBridal && <BridalCarousel catalog={catalog} wish={wish} onAdd={add} onWish={toggleWish}/>}
      {showShop && <section id="shop" className="shop-section section-pad">
        <motion.div className="section-heading" initial={{opacity:0,y:24}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.35}} transition={{duration:.65,ease:[.22,1,.36,1]}}><div><div className="eyebrow">A CURATED LITTLE WORLD</div><h2>Pieces to <em>keep close.</em></h2></div><p>Thoughtful details, beautiful textures, and a little bit of magic in every piece.</p></motion.div>
        <div className="shop-toolbar"><div className="filter-tabs">{['All pieces','Sarees','Jewellery',`Saved`].map(x=><button className={filter===x?'active':''} onClick={()=>setFilter(x)} key={x}>{x==='Saved'?`Saved (${wish.length})`:x}</button>)}</div><label className="sort-select"><span>Sort by</span><select value={sort} onChange={e=>setSort(e.target.value)}><option>Featured</option><option>Price: low to high</option><option>Price: high to low</option></select><ChevronDown size={14}/></label></div>
        {catalogMode==='sample'&&<div className="catalog-note">Showing our preview edit. Connect the API to publish live stock and product details.</div>}<div className="product-grid">{visible.map((p,i)=><ProductCard key={p.id} p={p} index={i} wished={wish.includes(p.id)} onAdd={add} onWish={toggleWish} onOpen={p=>{setSelectedProduct(p);setQuantity(1)}}/>)}</div>
        {visible.length===0&&<div className="empty-state">No pieces found for “{query}”. Try another search.</div>}
        <div className="center-action"><button className="button button-outline" onClick={()=>{setFilter('All pieces');setQuery('')}}>Explore all pieces <ArrowRight size={16}/></button></div>
      </section>}
      {isHome && <motion.section className="category-band section-pad" initial={{opacity:0,y:35}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.16}} transition={{duration:.75,ease:[.22,1,.36,1]}}><div className="category-intro"><div className="eyebrow">FIND YOUR FEELING</div><h2>What are we<br/><em>dressing for?</em></h2><p>Little rituals deserve a lovely outfit, too.</p></div><button className="category-tile tile-saree" onClick={()=>goShop('Sarees')}><img src={img('photo-1610030469983-98e550d6193c',900)}/><span>01 / THE SAREE EDIT</span><div><h3>Softly<br/>unforgettable.</h3><ArrowUpRight/></div></button><button className="category-tile tile-jewel" onClick={()=>goShop('Jewellery')}><img src={img('photo-1617038220319-276d3cfab638',800)}/><span>02 / THE JEWELLERY BOX</span><div><h3>A little<br/>more you.</h3><ArrowUpRight/></div></button></motion.section>}
      {showAtelier && <section className="atelier-band atelier-scroll" id="atelier" ref={atelierRef}>
       <div className="atelier-sticky">
        <motion.div className="atelier-stage" initial={{opacity:0,scale:.97}} whileInView={{opacity:1,scale:1}} viewport={{once:true,amount:.2}} transition={{duration:.7,ease:[.22,1,.36,1]}}>
          <Suspense fallback={<div className="atelier-drag-hint">LOADING 3D ATELIER…</div>}>
            <AtelierShowcase3D activeIndex={atelierIndex} scrollProgress={atelierModelProgress}/>
          </Suspense>
        </motion.div>
        <motion.div className="atelier-copy" initial={{opacity:0,y:28}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.2}} transition={{duration:.7,ease:[.22,1,.36,1]}}>
          <div className="eyebrow"><span/> THE 3D ATELIER SHOWCASE</div>
          <h2>Crafted in <em>three dimensions.</em></h2>
          <p>Inspect our signature heirloom silhouettes in real-time 3D. Drag to turn each piece or scroll to watch the light shift across gold and pearl.</p>
          <div className="atelier-scroll-state"><div className="atelier-scroll-track"><motion.i style={{scaleX:reduceMotion?1:atelierModelProgress}}/></div><span>SCROLL TO EXPLORE <b>0{atelierIndex+1} / 03</b></span></div>
          <div className="atelier-chapters">
            {ATELIER_CHAPTERS.map((ch, idx) => (
              <button key={ch.code} type="button" className={`atelier-chapter ${atelierIndex===idx?'active':''}`} onClick={()=>setAtelierIndex(idx)}>
                <div className="atelier-chapter-head"><span>{ch.code}</span><small>{ch.tag}</small></div>
                <h3>{ch.title}</h3>
                <p>{ch.copy}</p>
              </button>
            ))}
          </div>
        </motion.div>
       </div>
      </section>}
      {showStory && <motion.section className="story" id="story" ref={storyRef} initial={route==='/story'?{opacity:1,y:0}:{opacity:0,y:38}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.12}} transition={{duration:.75,ease:[.22,1,.36,1]}}><div className="story-image"><motion.img style={{y:reduceMotion?0:storyImageY,scale:1.08}} src={img('photo-1609357605129-26f69add5d6e',1100)} alt="Craftsperson carefully preparing jewellery"/><span className="image-stamp">WITH LOVE,<br/>ALWAYS <i>✳</i></span></div><div className="story-copy"><div className="eyebrow">A NOTE FROM US</div><h2>Not just worn.<br/><em>Remembered.</em></h2><p>We believe the things we wear can hold a little of who we are. So we seek out the thoughtful weavers, the patient hands, the details that feel like they were always meant to be yours.</p><p>Every Mahalaxmi piece begins with a person, a story, and the hope that it finds its way into yours.</p><a href="#journal" className="text-link">A little more about us <ArrowRight size={15}/></a><div className="signature">With love, <em>Mahalaxmi</em></div></div></motion.section>}
      {showAtelier && <section className="craft-band section-pad" id="craft" ref={craftRef}>
        <div className="craft-head">
          <div><div className="eyebrow">HOW IT COMES TO LIFE</div><h2>Slowly made,<br/><em>step by step.</em></h2></div>
          <p>From the first hand-drawn motif to the muslin-wrapped keepsake box that arrives at your door.</p>
        </div>
        <div className="craft-progress-track"><motion.div className="craft-progress-fill" style={{scaleX:reduceMotion?1:craftLineScale}}/></div>
        <div className="craft-grid">
          {CRAFT_STEPS.map((item, idx) => (
            <motion.article key={item.step} className="craft-step" initial={{opacity:0,y:24}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.2}} transition={{duration:.55,delay:idx*0.09,ease:[.22,1,.36,1]}}>
              <span>{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </motion.article>
          ))}
        </div>
      </section>}
      {showAtelier && <section className="lookbook-band section-pad" id="lookbook" ref={lookbookRef}>
        <motion.div className="section-heading" initial={{opacity:0,y:22}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.3}} transition={{duration:.6}}>
          <div><div className="eyebrow">THE SEASONAL LOOKBOOK</div><h2>Dressed for <em>the feeling.</em></h2></div>
          <p>Curated pairings of handloom sarees and heirloom jewellery for weddings, pujas, and quiet evenings.</p>
        </motion.div>
        <div className="lookbook-grid">
          <motion.div className="lookbook-card" style={{y:reduceMotion?0:lookbookLeftY}}>
            <img loading="lazy" src={img('photo-1610030469983-98e550d6193c',800)} alt="Silk saree drape"/>
            <div className="lookbook-meta"><div><span>01 / FESTIVE SILK</span><h3>The Gulmohar Edit</h3></div><button type="button" className="text-link" onClick={()=>goShop('Sarees')}>Shop sarees <ArrowUpRight size={14}/></button></div>
          </motion.div>
          <motion.div className="lookbook-card" style={{y:reduceMotion?0:lookbookMidY}}>
            <img loading="lazy" src={img('photo-1599643478518-a784e5dc4c8f',800)} alt="Kundan jewellery pairing"/>
            <div className="lookbook-meta"><div><span>02 / BRIDAL TREASURES</span><h3>Kundan &amp; Pearl</h3></div><button type="button" className="text-link" onClick={()=>goShop('Jewellery')}>Shop jewellery <ArrowUpRight size={14}/></button></div>
          </motion.div>
          <motion.div className="lookbook-card" style={{y:reduceMotion?0:lookbookRightY}}>
            <img loading="lazy" src={img('photo-1617627143750-d86bc21e42bb',800)} alt="Banarasi handloom saree"/>
            <div className="lookbook-meta"><div><span>03 / HERITAGE LOOM</span><h3>Banarasi Keepsakes</h3></div><button type="button" className="text-link" onClick={()=>goShop('Sarees')}>Explore all <ArrowUpRight size={14}/></button></div>
          </motion.div>
        </div>
      </section>}
      {isHome && <section className="faq-section section-pad">
        <motion.div className="faq-grid" initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.2}} transition={{duration:.7,ease:[.22,1,.36,1]}}>
          <div className="faq-copy">
            <div className="eyebrow">QUESTIONS, ANSWERED</div>
            <h2>A few things<br/><em>worth knowing.</em></h2>
            <p>Everything you need before your parcel leaves the studio — materials, delivery, sizing, and how we care for each piece.</p>
            <div className="faq-note"><MessageCircle size={14}/> Still curious? Our WhatsApp concierge replies within hours.</div>
          </div>
          <CardSplitAccordion items={FAQ_ITEMS}/>
        </motion.div>
      </section>}
      {showStory && <motion.section className="quote section-pad" initial={{opacity:0,y:28}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.35}} transition={{duration:.7}}><div className="quote-mark">“</div><blockquote>Some things become part of your story<br/>the moment you put them on.</blockquote><div className="quote-by"><span/> A NOTE WE KEEP CLOSE <span/></div><div className="quote-spark">✳</div></motion.section>}
      {showStory && <motion.section className="newsletter" id="journal" initial={{opacity:0,y:32}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.24}} transition={{duration:.7}}><div className="newsletter-flower">✳</div><div className="eyebrow">LETTERS, NOT NOISE</div><h2>A little lovely<br/><em>in your inbox.</em></h2><p>New pieces, thoughtful stories, and a first look at what’s next.</p>{joined?<div className="joined"><Check size={17}/> You’re on the list. Look out for a note from us.</div>:<form className="email-form" onSubmit={async e=>{e.preventDefault();setEmailError('');try{await api('/api/newsletter',{method:'POST',body:{email}});setJoined(true)}catch(error){setEmailError(error.message)}}}><input type="email" required placeholder="Your email address" value={email} onChange={e=>setEmail(e.target.value)}/><button aria-label="Subscribe"><ArrowRight/></button></form>}{emailError&&<div className="form-error newsletter-error">{emailError}</div>}<small>By joining, you agree to receive occasional notes from Mahalaxmi.</small></motion.section>}
    </main>
    <footer className="footer" id="footer"><div className="footer-top"><div className="footer-brand"><button type="button" className="brand" style={{border:0,background:'none',textAlign:'left'}} onClick={()=>navigate('/')}>mahalaxmi<span>SAREE &amp; IMITATION JEWELLERY</span></button><p>For every version of you.<br/>For everything that matters.</p></div><div className="footer-column"><b>COME ON IN</b><button onClick={()=>goShop('Sarees')}>Sarees</button><button onClick={()=>goShop('Jewellery')}>Jewellery</button><button onClick={()=>navigate('/atelier')}>3D Atelier</button><button onClick={()=>navigate('/bridal')}>Bridal Edit</button><button onClick={()=>navigate('/story')}>Our story</button></div><div className="footer-column"><b>HERE TO HELP</b><a href={buildWhatsAppUrl('Namaste Mahalaxmi, I would like help with an order.')} target="_blank" rel="noreferrer">WhatsApp concierge</a><button onClick={()=>navigate('/policies',{policy:'shipping'})}>Shipping &amp; cancellation</button><button onClick={()=>navigate('/policies',{policy:'returns'})}>Returns &amp; refunds</button><button onClick={()=>navigate('/policies',{policy:'care'})}>Care guide &amp; FAQs</button></div><div className="footer-column"><b>THE LITTLE DETAILS</b><button onClick={()=>navigate('/policies',{policy:'privacy'})}>Privacy policy</button><button onClick={()=>navigate('/policies',{policy:'terms'})}>Terms of service</button><button onClick={()=>navigate('/orders')}>Track order</button><a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram <Camera size={13}/></a></div></div><div className="footer-bottom"><span>© 2026 MAHALAXMI. MADE WITH MEANING.</span><span>AN INDIAN LOVE STORY <i>✳</i></span><span>INDIA · ₹ INR · GST COMPLIANT</span></div></footer>
    <AnimatePresence>{cartOpen&&<><motion.div className="scrim" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setCartOpen(false)}/><motion.aside className="cart-drawer" initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'spring',damping:28,stiffness:280}}><div className="drawer-head"><div><div className="eyebrow">YOUR LITTLE TREASURES</div><h3>Your bag <span>({count})</span></h3></div><button className="icon-btn" onClick={()=>setCartOpen(false)} aria-label="Close cart"><X/></button></div>{cartProducts.length?<><div className="cart-items">{cartProducts.map(p=><div className="cart-item" key={p.id}><img src={productImage(p,260)}/><div className="cart-item-info"><span>{p.category}</span><b>{p.name}</b><strong>{money(p.price)}</strong><div className="qty"><button onClick={()=>change(p.id,cart[p.id]-1)}><Minus size={13}/></button><span>{cart[p.id]}</span><button onClick={()=>change(p.id,cart[p.id]+1)}><Plus size={13}/></button></div></div><button className="remove" onClick={()=>change(p.id,0)}>Remove</button></div>)}</div><div className="drawer-bottom"><div className="shipping-note"><Sparkles size={15}/> {discountedTotal>=5000?'Your order ships on us.':'You’re '+money(5000-discountedTotal)+' away from complimentary shipping.'}</div>{appliedCoupon?<div className="coupon-applied"><span>{appliedCoupon.code} (-{money(discount)})</span><button type="button" onClick={()=>{setAppliedCoupon(null);setCouponInput('')}}>Remove</button></div>:<div className="coupon-row"><input placeholder="Coupon (e.g. WELCOME10)" value={couponInput} onChange={e=>setCouponInput(e.target.value)}/><button type="button" onClick={applyCoupon}>Apply</button></div>}{couponError&&<div className="coupon-error">{couponError}</div>}<div className="subtotal"><span>Subtotal</span><b>{money(discountedTotal)}</b></div><small>GST included · Shipping &amp; COD calculated at checkout.</small><button className="button button-dark checkout-btn" onClick={beginCheckout}>Continue to checkout <ArrowRight size={16}/></button><button className="continue" onClick={()=>setCartOpen(false)}>Keep exploring</button></div></>:<div className="empty-cart"><div className="empty-bag"><ShoppingBag/></div><h4>Your bag is having<br/><em>a quiet moment.</em></h4><p>Let’s find something you’ll love for a long, long time.</p><button className="button button-dark" onClick={()=>setCartOpen(false)}>Explore the collection <ArrowRight size={16}/></button></div>}</motion.aside></>}</AnimatePresence>
    <AnimatePresence>{selectedProduct&&<><motion.div className="scrim product-scrim" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setSelectedProduct(null)}/><div className="modal-center-wrap"><motion.section role="dialog" aria-modal="true" aria-label={`${selectedProduct.name} details`} className="product-dialog" initial={{opacity:0,y:18,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:12,scale:.98}}><button className="dialog-close icon-btn" onClick={()=>setSelectedProduct(null)} aria-label="Close details"><X/></button><div className="detail-gallery"><img src={productImage(selectedProduct,1000)} alt={selectedProduct.name}/><img src={productImage(selectedProduct,700)} alt={`${selectedProduct.name} detail view`}/></div><div className="detail-copy"><div className="eyebrow">{selectedProduct.category} · {selectedProduct.type}</div><h2>{selectedProduct.name}</h2><div className="detail-price">{money(selectedProduct.price)} {selectedProduct.old&&<s>{money(selectedProduct.old)}</s>}</div><div className="rating">✦ NEW COLLECTION <span>Inclusive of all taxes (GST)</span></div><p>{selectedProduct.detail}. Thoughtfully selected for the moments you’ll want to keep close. Each piece is carefully checked and packed by hand.</p><div className="detail-stock"><span/> {selectedProduct.stock===undefined||selectedProduct.stock>0?'In stock · Ready to make memories':'Currently sold out'}</div><div className="pincode-box"><label>CHECK DELIVERY &amp; COD AVAILABILITY</label><form className="pincode-row" onSubmit={checkDetailPincode}><input placeholder="Enter 6-digit pincode" maxLength={6} value={detailPin} onChange={e=>setDetailPin(e.target.value)}/><button type="submit">Check</button></form>{detailPinResult&&<div className="pincode-msg">{detailPinResult.message}</div>}{detailPinErr&&<div className="pincode-msg err">{detailPinErr}</div>}</div><div className="detail-qty"><span>Quantity</span><div className="qty"><button onClick={()=>setQuantity(Math.max(1,quantity-1))}><Minus size={13}/></button><span>{quantity}</span><button onClick={()=>setQuantity(quantity+1)}><Plus size={13}/></button></div></div><button className="button button-dark detail-add" disabled={selectedProduct.stock===0} onClick={()=>{for(let i=0;i<quantity;i++)add(selectedProduct);setSelectedProduct(null);setCartOpen(true)}}>Add to bag · {money(selectedProduct.price*quantity)} <ShoppingBag size={16}/></button><button className="detail-wish" onClick={()=>toggleWish(selectedProduct)}><Heart size={16} fill={wish.includes(selectedProduct.id)?'currentColor':'none'}/> {wish.includes(selectedProduct.id)?'Saved to your wishlist':'Add to wishlist'}</button><a className="detail-whatsapp" href={buildWhatsAppUrl(`Namaste Mahalaxmi, I have a question about ${selectedProduct.name} (${money(selectedProduct.price)}).`)} target="_blank" rel="noreferrer"><MessageCircle size={15}/> Enquire on WhatsApp</a><div className="detail-note"><span>✳</span><div><b>A little care goes a long way</b><br/>7-day easy returns &amp; exchanges.<br/>Complimentary shipping on orders over ₹5,000.</div></div><ProductReviews product={selectedProduct} catalogMode={catalogMode} session={session} onRequireAuth={()=>{setSelectedProduct(null);setAuthOpen(true)}} notify={notify}/></div></motion.section></div></>}</AnimatePresence>
    <AuthDialog open={authOpen} mode={authMode} setMode={mode=>{setAuthMode(mode);setAuthError('')}} error={authError} onClose={()=>setAuthOpen(false)} onSubmit={completeAuth}/>
    <CheckoutDialog open={checkoutOpen} error={checkoutError} busy={checkoutBusy} total={total} discount={discount} shipping={shippingCost} onClose={()=>setCheckoutOpen(false)} onSubmit={completeCheckout}/>
    <OrdersDialog open={ordersOpen} session={session} onClose={()=>setOrdersOpen(false)} notify={notify}/>
    <PolicyDialog policyKey={policyKey} onClose={()=>setPolicyKey(null)}/>
    <a className="whatsapp-fab" href={buildWhatsAppUrl('Namaste Mahalaxmi! I would love styling or order assistance.')} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><MessageCircle size={17}/><span>WhatsApp</span></a>
    <AnimatePresence>{toast&&<motion.div className="toast" initial={{y:18,opacity:0}} animate={{y:0,opacity:1}} exit={{y:10,opacity:0}}><Check size={16}/>{toast}</motion.div>}</AnimatePresence>
  </>;
}
function ProductCard({p,index,wished,onAdd,onWish,onOpen}) {
  const reduce=useReducedMotion();
  const cardRef=useRef(null);
  const {scrollYProgress:cardProgress}=useScroll({target:cardRef,offset:['start end','end start']});
  const scrollTiltX=useSpring(useTransform(cardProgress,[0,1],[4,-4]),{stiffness:75,damping:24});
  const scrollTiltY=useSpring(useTransform(cardProgress,[0,1],[-2.2,2.2]),{stiffness:75,damping:24});
  const scrollLift=useSpring(useTransform(cardProgress,[0,1],[18,-18]),{stiffness:75,damping:24});
  const tiltX=useMotionValue(0);
  const tiltY=useMotionValue(0);
  const rotX=useTransform([tiltX,scrollTiltX],([pointer,scroll])=>pointer+scroll);
  const rotY=useTransform([tiltY,scrollTiltY],([pointer,scroll])=>pointer+scroll);
  const onTiltMove=e=>{
    if(reduce||e.pointerType!=='mouse')return;
    const r=e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX-r.left)/r.width-0.5)*9);
    tiltX.set(-((e.clientY-r.top)/r.height-0.5)*7);
  };
  const onTiltLeave=()=>{tiltX.set(0);tiltY.set(0)};
  return <motion.article ref={cardRef} className="product-card" initial={{opacity:0}} whileInView={{opacity:1}} viewport={{once:true,amount:.12}} transition={{duration:.45,delay:(index%4)*.07}} style={{y:reduce?0:scrollLift,rotateX:reduce?0:rotX,rotateY:reduce?0:rotY,transformPerspective:900,transformStyle:'preserve-3d'}} onPointerMove={onTiltMove} onPointerLeave={onTiltLeave}><div className="product-photo" style={{'--tone':p.color,transform:'translateZ(12px)'}} onClick={()=>onOpen(p)} role="button" tabIndex="0" onKeyDown={e=>e.key==='Enter'&&onOpen(p)}><img loading="lazy" src={productImage(p,700)} alt={p.name}/><span className="product-tag">{p.tag}</span><button className={`wish-btn ${wished?'wished':''}`} aria-label={wished?'Remove from wishlist':'Add to wishlist'} onClick={e=>{e.stopPropagation();onWish(p)}}><Heart size={18} fill={wished?'currentColor':'none'}/></button><button className="quick-add" disabled={p.stock===0} onClick={e=>{e.stopPropagation();onAdd(p)}}>{p.stock===0?'Sold out':<>Add to bag <Plus size={15}/></>}</button></div><div className="product-meta product-open" style={{transform:'translateZ(20px)'}} onClick={()=>onOpen(p)}><span>{p.category} <i>·</i> {p.type}</span><div className="product-title"><h3>{p.name}</h3><b>{money(p.price)}</b></div><p>{p.detail}</p>{p.old&&<small><s>{money(p.old)}</s> <span>Save {Math.round((1-p.price/p.old)*100)}%</span></small>}</div></motion.article>;
}

function AuthDialog({open,mode,setMode,error,onClose,onSubmit}) { return <AnimatePresence>{open&&<><motion.div className="scrim" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={onClose}/><div className="modal-center-wrap"><motion.section role="dialog" aria-modal="true" aria-label={mode==='login'?'Sign in':'Create account'} className="form-dialog" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0,y:12}}><button className="dialog-close icon-btn" onClick={onClose} aria-label="Close"><X/></button><div className="eyebrow">A PLACE TO KEEP YOUR LOVELY THINGS</div><h2>{mode==='login'?'Welcome back.':'Come on in.'}</h2><p>Sign in to keep your bag and your moments together.</p><form onSubmit={event=>{event.preventDefault();const form=new FormData(event.currentTarget);onSubmit({...(mode==='register'?{name:form.get('name')}:{}) ,email:form.get('email'),password:form.get('password')})}}>{mode==='register'&&<label>Your name<input name="name" autoComplete="name" minLength="2" required/></label>}<label>Email address<input name="email" type="email" autoComplete="email" required/></label><label>Password<input name="password" type="password" autoComplete={mode==='login'?'current-password':'new-password'} minLength="8" required/></label>{error&&<div className="form-error">{error}</div>}<button className="button button-dark form-submit">{mode==='login'?'Sign in':'Create account'} <ArrowRight size={15}/></button></form><div className="form-switch">{mode==='login'?<>New around here? <button onClick={()=>setMode('register')}>Create an account</button></>:<>Already have an account? <button onClick={()=>setMode('login')}>Sign in</button></>}</div></motion.section></div></>}</AnimatePresence> }

function CheckoutDialog({open,error,busy,total,discount=0,shipping,onClose,onSubmit}) {
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [pinInfo, setPinInfo] = useState(null);
  const grandTotal = Math.max(0, total - discount) + shipping;
  const gst = computeGstBreakdown(grandTotal);
  const verifyPin = val => {
    if (/^[1-9][0-9]{5}$/.test(val.trim())) checkPincode(val).then(setPinInfo).catch(() => setPinInfo(null));
    else setPinInfo(null);
  };
  return <AnimatePresence>{open&&<><motion.div className="scrim" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={onClose}/><div className="modal-center-wrap"><motion.section role="dialog" aria-modal="true" aria-label="Delivery details" className="form-dialog checkout-dialog" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0,y:12}}><button className="dialog-close icon-btn" onClick={onClose} aria-label="Close"><X/></button><div className="eyebrow">JUST ONE MORE THING</div><h2>Where shall we send it?</h2><p>Your details stay private and are used to deliver this order.</p><form className="address-form" onSubmit={event=>{event.preventDefault();const f=new FormData(event.currentTarget);onSubmit({paymentMethod,fullName:f.get('fullName'),phone:f.get('phone'),line1:f.get('line1'),line2:f.get('line2'),city:f.get('city'),state:f.get('state'),postalCode:f.get('postalCode')})}}><label>Full name<input name="fullName" autoComplete="name" required/></label><label>Phone<input name="phone" type="tel" autoComplete="tel" required/></label><label className="wide">Address line<input name="line1" autoComplete="address-line1" required/></label><label className="wide">Apartment, suite, etc. <small>Optional</small><input name="line2" autoComplete="address-line2"/></label><label>City<input name="city" autoComplete="address-level2" required/></label><label>State<input name="state" autoComplete="address-level1" required/></label><label className="wide">Postal code (6-digit Indian pincode)<input name="postalCode" autoComplete="postal-code" maxLength={6} required onChange={e=>verifyPin(e.target.value)}/>{pinInfo&&<small>{pinInfo.message}</small>}</label><div className="payment-methods wide"><label className={`pay-option ${paymentMethod==='razorpay'?'active':''}`}><input type="radio" name="pay" checked={paymentMethod==='razorpay'} onChange={()=>setPaymentMethod('razorpay')}/><div><b>UPI, Cards &amp; Netbanking</b><span>Instant via Razorpay</span></div></label><label className={`pay-option ${paymentMethod==='cod'?'active':''}`}><input type="radio" name="pay" checked={paymentMethod==='cod'} disabled={pinInfo && !pinInfo.codAvailable} onChange={()=>setPaymentMethod('cod')}/><div><b>Cash on Delivery</b><span>Pay when your parcel arrives</span></div></label></div>{error&&<div className="form-error wide">{error}</div>}<div className="checkout-total wide"><span>Items <b>{money(total)}</b></span>{discount>0&&<span>Coupon discount <b>-{money(discount)}</b></span>}<span>Delivery <b>{shipping===0?'Complimentary':money(shipping)}</b></span><span>Incl. GST (5%) <b>{money(gst.amount)}</b></span><span className="checkout-grand">Due {paymentMethod==='cod'?'on delivery':'today'} <b>{money(grandTotal)}</b></span></div><button disabled={busy} className="button button-dark form-submit wide">{busy?'Preparing order…':paymentMethod==='cod'?'Place Cash on Delivery order':'Continue to secure payment'} <ArrowRight size={15}/></button></form><small className="secure-note">GST invoice included · Verified by Mahalaxmi’s server.</small></motion.section></div></>}</AnimatePresence>;
}

createRoot(document.getElementById('root')).render(<MotionConfig reducedMotion="user"><App/></MotionConfig>);
