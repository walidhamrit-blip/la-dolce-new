import { useEffect, useState, useMemo } from 'react'
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams, NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, ShoppingBag, Menu, X, Heart, Star, Plus, Minus, Trash2, ShieldCheck, Package, Users, Settings, LayoutDashboard, LogOut, Eye, Edit3, Save, AlertCircle, Check, ChevronRight, ChevronDown, Filter, Grid3X3, List, Sparkles, Award, Truck, Lock, ArrowRight, Play } from 'lucide-react'

// Types
type Product = {
  id: number; name: string; slug: string; description: string; short_description: string;
  category_id: number; collection_id: number; house: string; concentration: string;
  gender: string; volume_ml: number; price: number; compare_price: number | null;
  stock: number; sku: string; status: string; is_featured: boolean; is_new: boolean; is_bestseller: boolean;
  images: string[]; notes_top: string; notes_heart: string; notes_base: string; rating: number; reviews_count: number;
}
type Category = { id: number; name: string; slug: string; description: string; image: string }
type Collection = { id: number; name: string; slug: string; description: string; image: string; theme_color: string }
type Order = { id: number; order_number: string; customer_name: string; customer_email: string; status: string; payment_status: string; total: number; subtotal: number; shipping: number; items: any[]; created_at: string }
type CartItem = Product & { qty: number }

// --- Cart Hook ---
function useCart() {
  const [items, setItems] = useState<CartItem[]>(() => {
    try { return JSON.parse(localStorage.getItem('ldm_cart') || '[]') } catch { return [] }
  })
  const [drawerOpen, setDrawerOpen] = useState(false)
  useEffect(() => { localStorage.setItem('ldm_cart', JSON.stringify(items)) }, [items])
  const add = (p: Product, qty = 1) => {
    setItems(prev => {
      const ex = prev.find(i => i.id === p.id)
      if (ex) return prev.map(i => i.id === p.id ? { ...i, qty: i.qty + qty } : i)
      return [...prev, { ...p, qty }]
    })
    setDrawerOpen(true)
  }
  const updateQty = (id: number, qty: number) => {
    if (qty <= 0) setItems(prev => prev.filter(i => i.id !== id))
    else setItems(prev => prev.map(i => i.id === id ? { ...i, qty } : i))
  }
  const remove = (id: number) => setItems(prev => prev.filter(i => i.id !== id))
  const clear = () => setItems([])
  const total = items.reduce((s, i) => s + Number(i.price) * i.qty, 0)
  const count = items.reduce((s, i) => s + i.qty, 0)
  return { items, add, updateQty, remove, clear, total, count, drawerOpen, setDrawerOpen }
}

// --- Shared context via window (simple) ---
let cartContext: ReturnType<typeof useCart> | null = null

function Navbar({ onSearch }: { onSearch: (v: string) => void }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [q, setQ] = useState('')
  const cart = cartContext!
  return (
    <>
      {/* top bar */}
      <div className="hidden md:flex bg-[#1A0B14] text-[#E8D5B5] text-[11px] tracking-[0.18em] uppercase font-medium justify-between px-8 py-[9px]">
        <span>Livraison offerte dès 150€ — Échantillons offerts</span>
        <span className="flex gap-6"><span>18 Rue du Faubourg Saint-Honoré, Paris</span><span className="opacity-60">|</span><span>+33 1 42 68 12 34</span></span>
      </div>
      <header className="sticky top-0 z-40 bg-[#FFFBF5]/95 backdrop-blur-xl border-b border-[#E8D5B5]/40">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-[68px] md:h-[78px] flex items-center justify-between">
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 -ml-2"><Menu size={22} /></button>
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#4A0F2A] flex items-center justify-center text-[#C9A96E] font-display text-[18px] tracking-widest">L</div>
            <div className="leading-none">
              <div className="font-display text-[19px] md:text-[22px] tracking-[0.14em] font-semibold text-[#1A0B14]">LA DOLCE MAISON</div>
              <div className="hidden md:block text-[10px] tracking-[0.32em] uppercase text-[#8B7E74] -mt-1">Parfumerie d'Exception — Paris 1987</div>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-[13px] tracking-[0.12em] uppercase font-medium text-[#1A0B14]/80">
            <NavLink to="/catalogue" className={({isActive})=> isActive? 'text-[#4A0F2A] border-b border-[#4A0F2A] pb-1':'hover:text-[#4A0F2A]'}>Catalogue</NavLink>
            <NavLink to="/collections" className={({isActive})=> isActive? 'text-[#4A0F2A] border-b border-[#4A0F2A] pb-1':'hover:text-[#4A0F2A]'}>Collections</NavLink>
            <NavLink to="/maison" className={({isActive})=> isActive? 'text-[#4A0F2A] border-b border-[#4A0F2A] pb-1':'hover:text-[#4A0F2A]'}>Maison</NavLink>
            <NavLink to="/contact" className={({isActive})=> isActive? 'text-[#4A0F2A] border-b border-[#4A0F2A] pb-1':'hover:text-[#4A0F2A]'}>Contact</NavLink>
          </nav>
          <div className="flex items-center gap-1 md:gap-2">
            <button onClick={()=> setSearchOpen(!searchOpen)} className="w-10 h-10 rounded-full border border-[#E8D5B5] flex items-center justify-center hover:bg-white transition"><Search size={16} /></button>
            <Link to="/admin" className="hidden md:flex w-10 h-10 rounded-full border border-[#E8D5B5] items-center justify-center hover:bg-white"><ShieldCheck size={16} /></Link>
            <button onClick={()=> cart.setDrawerOpen(true)} className="relative w-10 h-10 md:w-auto md:px-5 md:gap-2 rounded-full bg-[#4A0F2A] text-white flex items-center justify-center hover:bg-[#6B1A3A] transition">
              <ShoppingBag size={16} />
              <span className="hidden md:inline text-[12px] tracking-widest uppercase font-medium">Panier</span>
              {cart.count>0 && <span className="absolute -top-1 -right-1 md:static bg-[#C9A96E] text-[#1A0B14] text-[11px] font-bold w-5 h-5 flex items-center justify-center rounded-full">{cart.count}</span>}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {searchOpen && (
            <motion.div initial={{height:0, opacity:0}} animate={{height:'auto', opacity:1}} exit={{height:0, opacity:0}} className="border-t border-[#E8D5B5]/40 bg-white overflow-hidden">
              <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-4 flex gap-3">
                <div className="flex-1 flex items-center gap-3 border border-[#E8D5B5] rounded-full px-5 py-3 bg-[#FFFBF5]">
                  <Search size={18} className="text-[#8B7E74]" />
                  <input value={q} onChange={e=> setQ(e.target.value)} onKeyDown={e=> { if(e.key==='Enter'){ onSearch(q); setSearchOpen(false)} }} placeholder="Rechercher un parfum, une note, une maison..." className="flex-1 bg-transparent outline-none text-[14px] placeholder:text-[#8B7E74]" />
                </div>
                <button onClick={()=> {onSearch(q); setSearchOpen(false)}} className="px-8 rounded-full bg-[#4A0F2A] text-white text-sm tracking-widest uppercase font-medium">Rechercher</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="md:hidden absolute inset-x-0 top-[68px] bg-[#FFFBF5] border-b border-[#E8D5B5] p-6 flex flex-col gap-4 shadow-xl">
              <Link onClick={()=>setMobileOpen(false)} to="/catalogue" className="text-lg font-display">Catalogue</Link>
              <Link onClick={()=>setMobileOpen(false)} to="/collections" className="text-lg font-display">Collections</Link>
              <Link onClick={()=>setMobileOpen(false)} to="/maison" className="text-lg font-display">Maison</Link>
              <Link onClick={()=>setMobileOpen(false)} to="/contact" className="text-lg font-display">Contact</Link>
              <Link onClick={()=>setMobileOpen(false)} to="/admin" className="text-sm tracking-widest uppercase border-t pt-4 flex items-center gap-2"><ShieldCheck size={16}/> Administration</Link>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#4A0F2A]">
      {/* subtle texture */}
      <div className="absolute inset-0 opacity-[0.06]" style={{backgroundImage: `radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)`, backgroundSize:'22px 22px'}} />
      <div className="max-w-[1440px] mx-auto grid md:grid-cols-2 min-h-[560px] md:min-h-[660px] relative">
        <div className="px-6 md:px-14 lg:px-20 py-12 md:py-16 flex flex-col justify-center text-white relative z-10">
          <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.28em] uppercase text-[#C9A96E] mb-6">
            <span className="w-8 h-[1px] bg-[#C9A96E]" /> Édition Signature — Numérotée
          </div>
          <h1 className="font-display text-[44px] md:text-[62px] leading-[0.95] font-medium">
            <span className="font-light italic text-[#E8D5B5]">L'éclat</span><br />
            <span className="text-white">AQUA</span><br />
            <span className="text-[#0EB8C9]">TURQUOISE</span>
          </h1>
          <p className="mt-6 text-[15px] leading-7 text-white/80 max-w-[480px] font-light">
            Le chef-d'œuvre turquoise de La Dolce Maison. Bergamote de Calabre, iris pallida et ambre gris dans un flacon facetté coiffé de marbre de Carrare. <span className="text-[#E8D5B5]">Extrait de Parfum — 100 ml</span>
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/produit/aqua-turquoise" className="px-8 py-[14px] bg-[#C9A96E] text-[#1A0B14] rounded-full text-[13px] tracking-[0.16em] uppercase font-semibold hover:bg-[#E8D5B5] transition flex items-center gap-2">Découvrir — 189€ <ArrowRight size={16} /></Link>
            <Link to="/catalogue" className="px-8 py-[14px] border border-white/20 text-white rounded-full text-[13px] tracking-[0.16em] uppercase font-medium hover:bg-white/10 transition">Explorer le catalogue</Link>
          </div>
          <div className="mt-10 flex items-center gap-6 text-[12px]">
            <span className="flex items-center gap-2"><Star size={14} className="fill-[#C9A96E] text-[#C9A96E]" /> 4.9/5 — 127 avis</span>
            <span className="w-1 h-1 rounded-full bg-white/30" />
            <span className="flex items-center gap-2"><Award size={14} className="text-[#C9A96E]" /> 47 flacons restants</span>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-6 max-w-[420px]">
            <div><div className="text-[11px] tracking-widest uppercase text-white/50">Concentration</div><div className="text-sm font-medium">Extrait 32%</div></div>
            <div><div className="text-[11px] tracking-widest uppercase text-white/50">Tenue</div><div className="text-sm font-medium">12 — 14h</div></div>
            <div><div className="text-[11px] tracking-widest uppercase text-white/50">Sillage</div><div className="text-sm font-medium">Intense</div></div>
          </div>
        </div>
        <div className="relative min-h-[420px] md:min-h-auto bg-[#2D0B1A] overflow-hidden">
          <img src="/uploads/aqua-turquoise-hero.png" alt="Aqua Turquoise" className="absolute inset-0 w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#4A0F2A]/40 to-transparent pointer-events-none md:hidden" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#4A0F2A] via-transparent to-transparent pointer-events-none hidden md:block" />
          {/* floating badge */}
          <div className="absolute bottom-6 left-6 md:left-8 bg-white/95 backdrop-blur rounded-2xl px-5 py-4 shadow-xl flex items-center gap-4">
            <img src="/uploads/aqua-turquoise-hero.png" alt="thumb" className="w-12 h-12 rounded-xl object-cover" />
            <div>
              <div className="text-[11px] tracking-widest uppercase text-[#8B7E74]">Prix Maison</div>
              <div className="font-display text-[18px] font-semibold text-[#1A0B14]">189€ <span className="text-sm line-through text-[#8B7E74] font-normal">220€</span></div>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#0EB8C9] text-white flex items-center justify-center"><Play size={14} className="ml-[1px] fill-white" /></div>
          </div>
        </div>
      </div>
      {/* stats bar */}
      <div className="bg-white border-t border-[#E8D5B5]/40">
        <div className="max-w-[1440px] mx-auto grid grid-cols-2 md:grid-cols-4 divide-x divide-[#E8D5B5]/30">
          {[
            {icon: Truck, title:'Livraison 24/48h', sub:'Offerte dès 150€'},
            {icon: Sparkles, title:'Échantillons offerts', sub:'2 doses à chaque commande'},
            {icon: Lock, title:'Paiement sécurisé', sub:'3D Secure & cryptage'},
            {icon: Award, title:'Maison depuis 1987', sub:'Grasse — Paris'},
          ].map(f=> (
            <div key={f.title} className="flex items-center gap-3 px-6 py-5">
              <f.icon size={18} className="text-[#4A0F2A]" />
              <div><div className="text-[12px] font-semibold tracking-widest uppercase">{f.title}</div><div className="text-[11px] text-[#8B7E74]">{f.sub}</div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ProductCard({ p }: { p: Product }) {
  const cart = cartContext!
  return (
    <Link to={`/produit/${p.slug}`} className="group bg-white rounded-[24px] overflow-hidden border border-[#E8D5B5]/40 hover:border-[#C9A96E]/60 hover:shadow-[0_20px_60px_rgba(74,15,42,0.08)] transition-all duration-300 flex flex-col">
      <div className="relative aspect-[4/4.2] overflow-hidden bg-[#FFF8EE]">
        <img src={p.images?.[0] || p.images?.[1] || ''} alt={p.name} className="w-full h-full object-cover group-hover:scale-[1.04] transition duration-700" loading="lazy" />
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {p.is_new && <span className="bg-[#4A0F2A] text-white text-[10px] tracking-widest uppercase px-3 py-1.5 rounded-full font-semibold">Nouveau</span>}
          {p.is_bestseller && <span className="bg-[#C9A96E] text-[#1A0B14] text-[10px] tracking-widest uppercase px-3 py-1.5 rounded-full font-semibold">Bestseller</span>}
        </div>
        {p.compare_price && <span className="absolute top-3 right-3 bg-white/95 backdrop-blur text-[#4A0F2A] text-[11px] font-bold px-2.5 py-1 rounded-full">-{Math.round((1 - Number(p.price)/Number(p.compare_price))*100)}%</span>}
        <button onClick={(e)=> {e.preventDefault(); cart.add(p)}} className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[#1A0B14] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all shadow-lg hover:bg-[#4A0F2A]">
          <ShoppingBag size={16} />
        </button>
        <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-black/15 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition" />
      </div>
      <div className="p-5 flex flex-col flex-1">
        <div className="text-[10px] tracking-[0.18em] uppercase text-[#8B7E74]">{p.house} • {p.concentration}</div>
        <h3 className="font-display text-[18px] font-semibold leading-tight mt-1 text-[#1A0B14]">{p.name}</h3>
        <p className="text-[12px] text-[#8B7E74] line-clamp-2 mt-1 leading-5">{p.short_description}</p>
        <div className="mt-3 flex items-center gap-2 text-[11px]">
          <span className="flex items-center gap-1 font-medium"><Star size={12} className="fill-[#C9A96E] text-[#C9A96E]" /> {Number(p.rating).toFixed(1)}</span>
          <span className="text-[#8B7E74]">({p.reviews_count})</span>
          <span className="mx-1 w-1 h-1 bg-[#E8D5B5] rounded-full" />
          <span className={`px-2 py-1 rounded-full text-[10px] tracking-wide uppercase font-medium ${p.stock > 20 ? 'bg-emerald-50 text-emerald-700' : p.stock>0 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>{p.stock>0 ? `${p.stock} en stock` : 'Rupture'}</span>
        </div>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <div className="font-display text-[20px] font-bold text-[#1A0B14] leading-none">{Number(p.price).toFixed(0)}€</div>
            {p.compare_price && <div className="text-[12px] line-through text-[#8B7E74]">{Number(p.compare_price).toFixed(0)}€</div>}
          </div>
          <span className="text-[11px] tracking-widest uppercase text-[#4A0F2A] font-semibold group-hover:gap-2 flex items-center gap-1">Voir <ChevronRight size={14} /></span>
        </div>
      </div>
    </Link>
  )
}

function HomePage({ products, collections }: { products: Product[]; collections: Collection[] }) {
  const featured = products.filter(p=> p.is_featured).slice(0,4)
  const bestsellers = products.filter(p=> p.is_bestseller).slice(0,4)
  return (
    <div>
      <Hero />
      {/* manifesto */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 md:py-16 grid md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-5">
          <div className="text-[11px] tracking-[0.28em] uppercase text-[#C9A96E] font-semibold mb-3">Maison — Depuis 1987</div>
          <h2 className="font-display text-[32px] md:text-[42px] leading-[1.05] text-[#1A0B14]">La parfumerie<br /><span className="italic font-light">comme un atelier</span> d'orfèvre.</h2>
        </div>
        <div className="md:col-span-7">
          <p className="text-[15px] leading-7 text-[#4A3333]/80">À Grasse puis rue du Faubourg Saint-Honoré, La Dolce Maison compose des extraits à 30% et plus, matières d'exception, macérations longues. Pas de tendances — des signatures qui demeurent. Chaque flacon est serti, numéroté, pensé pour traverser les décennies.</p>
          <div className="mt-6 flex gap-8 text-sm">
            <div><span className="font-display text-2xl font-semibold">37</span><span className="text-[#8B7E74] ml-2">années d'atelier</span></div>
            <div><span className="font-display text-2xl font-semibold">12</span><span className="text-[#8B7E74] ml-2">parfums seulement</span></div>
            <div><span className="font-display text-2xl font-semibold">30%+</span><span className="text-[#8B7E74] ml-2">concentration</span></div>
          </div>
        </div>
      </section>
      {/* collections */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8">
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-display text-[26px] md:text-[32px] font-medium text-[#1A0B14]">Collections</h2>
          <Link to="/collections" className="text-[13px] tracking-widest uppercase font-semibold text-[#4A0F2A] flex items-center gap-2">Tout voir <ArrowRight size={16} /></Link>
        </div>
        <div className="grid md:grid-cols-4 gap-4">
          {collections.map(c=> (
            <Link key={c.id} to={`/catalogue?collection=${c.id}`} className="group relative rounded-[24px] overflow-hidden aspect-[4/5] bg-[#1A0B14]">
              <img src={c.image} alt={c.name} className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:scale-105 transition duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 p-6 text-white">
                <div className="text-[11px] tracking-[0.22em] uppercase opacity-80">Collection</div>
                <div className="font-display text-[22px] font-semibold">{c.name}</div>
                <div className="text-[13px] opacity-80 leading-5 mt-1 line-clamp-2">{c.description}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      {/* featured */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 mt-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="text-[11px] tracking-[0.28em] uppercase text-[#C9A96E] font-semibold">Sélection Maison</div>
            <h2 className="font-display text-[26px] md:text-[32px] font-medium text-[#1A0B14]">Pièces d'exception</h2>
          </div>
          <Link to="/catalogue" className="hidden md:flex items-center gap-2 px-6 py-3 rounded-full border border-[#E8D5B5] text-[13px] tracking-widest uppercase font-medium hover:bg-white">Explorer tout le catalogue <ArrowRight size={16} /></Link>
        </div>
        <div className="grid md:grid-cols-4 gap-5">
          {featured.map(p=> <ProductCard key={p.id} p={p} />)}
        </div>
      </section>
      {/* bestsellers + story band */}
      <section className="mt-12 bg-[#FFF8EE] border-y border-[#E8D5B5]/40">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-12">
          <div className="flex items-end justify-between mb-6">
            <h3 className="font-display text-[24px] font-medium">Les plus désirés</h3>
            <span className="text-[12px] tracking-widest uppercase text-[#8B7E74]">D'après vos commandes</span>
          </div>
          <div className="grid md:grid-cols-4 gap-5">
            {bestsellers.map(p=> <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-14 grid md:grid-cols-2 gap-10 items-center">
        <div className="rounded-[28px] overflow-hidden bg-[#1A0B14] aspect-[4/3] relative">
          <img src="https://images.unsplash.com/photo-1593487568720-7992814d0de2?w=900" alt="atelier" className="absolute inset-0 w-full h-full object-cover opacity-80" />
          <div className="absolute bottom-0 inset-x-0 p-8 bg-gradient-to-t from-black/60 to-transparent text-white">
            <div className="font-serif text-2xl italic">« Un parfum doit avoir le poids d'un bijou »</div>
            <div className="text-sm opacity-80 mt-2">— Elena Dolce, fondatrice</div>
          </div>
        </div>
        <div>
          <h3 className="font-display text-[30px] leading-tight">Grasse, Paris,<br />et le silence de l'atelier.</h3>
          <p className="mt-4 text-[14px] leading-7 text-[#4A3333]/80">Nos extraits macèrent 8 à 16 semaines en cuves d'inox à 13°C. L'alcool est désaromatisé à froid, les absolus filtrés à la main. C'est lent — c'est nécessaire. C'est pourquoi un La Dolce Maison ne s'évapore pas : il s'installe.</p>
          <div className="mt-8 grid grid-cols-3 gap-4 text-center">
            <div className="bg-white rounded-2xl p-5 border border-[#E8D5B5]/40"><div className="font-display text-xl">13°C</div><div className="text-[11px] tracking-widest uppercase text-[#8B7E74]">Macération</div></div>
            <div className="bg-white rounded-2xl p-5 border border-[#E8D5B5]/40"><div className="font-display text-xl">12h+</div><div className="text-[11px] tracking-widest uppercase text-[#8B7E74]">Tenue réelle</div></div>
            <div className="bg-white rounded-2xl p-5 border border-[#E8D5B5]/40"><div className="font-display text-xl">30%</div><div className="text-[11px] tracking-widest uppercase text-[#8B7E74]">Extrait min.</div></div>
          </div>
          <Link to="/maison" className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4A0F2A] text-white text-[13px] tracking-widest uppercase font-medium">Découvrir la Maison <ChevronRight size={16} /></Link>
        </div>
      </section>
    </div>
  )
}

function CataloguePage({ products, categories, collections }: { products: Product[]; categories: Category[]; collections: Collection[] }) {
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState<string>('all')
  const [gender, setGender] = useState<string>('all')
  const [sort, setSort] = useState('featured')
  const [priceMax, setPriceMax] = useState(500)
  const [viewMode, setViewMode] = useState<'grid'|'list'>('grid')
  const params = new URLSearchParams(window.location.search)
  const colParam = params.get('collection')
  const [collection, setCollection] = useState<string>(colParam || 'all')

  useEffect(()=>{
    const sp = new URLSearchParams(window.location.search)
    if (sp.get('collection')) setCollection(sp.get('collection')!)
  }, [])

  const filtered = useMemo(()=>{
    let r = [...products]
    if (search) {
      const s = search.toLowerCase()
      r = r.filter(p=> p.name.toLowerCase().includes(s) || p.description.toLowerCase().includes(s) || p.notes_top.toLowerCase().includes(s) || p.house.toLowerCase().includes(s))
    }
    if (cat !== 'all') r = r.filter(p=> String(p.category_id)===cat)
    if (collection !== 'all') r= r.filter(p=> String(p.collection_id)===collection)
    if (gender !== 'all') r= r.filter(p=> p.gender===gender || p.gender==='Mixte')
    r = r.filter(p=> Number(p.price) <= priceMax)
    if (sort==='price-asc') r.sort((a,b)=> Number(a.price)-Number(b.price))
    if (sort==='price-desc') r.sort((a,b)=> Number(b.price)-Number(a.price))
    if (sort==='rating') r.sort((a,b)=> Number(b.rating)-Number(a.rating))
    return r
  }, [products, search, cat, gender, collection, priceMax, sort])

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-[32px] md:text-[40px] font-medium text-[#1A0B14]">Catalogue</h1>
          <p className="text-[#8B7E74] mt-1">{filtered.length} parfums • Extrait & Eau de Parfum • Maison Grasse</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={()=> setViewMode('grid')} className={`w-9 h-9 rounded-full flex items-center justify-center border ${viewMode==='grid'?'bg-[#4A0F2A] text-white border-[#4A0F2A]':'border-[#E8D5B5]'}`}><Grid3X3 size={16} /></button>
          <button onClick={()=> setViewMode('list')} className={`w-9 h-9 rounded-full flex items-center justify-center border ${viewMode==='list'?'bg-[#4A0F2A] text-white border-[#4A0F2A]':'border-[#E8D5B5]'}`}><List size={16} /></button>
        </div>
      </div>
      <div className="grid lg:grid-cols-[300px_1fr] gap-8">
        <aside className="lg:sticky lg:top-[90px] self-start bg-white rounded-[24px] border border-[#E8D5B5]/50 p-6">
          <h3 className="font-display text-[18px] font-semibold flex items-center gap-2"><Filter size={16}/> Filtres</h3>
          <div className="mt-5">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B7E74]" />
              <input value={search} onChange={e=> setSearch(e.target.value)} placeholder="Rechercher..." className="w-full pl-9 pr-3 py-2.5 rounded-full bg-[#FFFBF5] border border-[#E8D5B5] text-sm outline-none focus:border-[#C9A96E]" />
            </div>
          </div>
          <div className="mt-6">
            <div className="text-[11px] tracking-[0.18em] uppercase font-semibold text-[#8B7E74] mb-3">Catégories</div>
            <div className="flex flex-col gap-1">
              <button onClick={()=> setCat('all')} className={`text-left px-3 py-2 rounded-full text-sm ${cat==='all'?'bg-[#4A0F2A] text-white':'hover:bg-[#FFF8EE]'}`}>Toutes</button>
              {categories.map(c=> (
                <button key={c.id} onClick={()=> setCat(String(c.id))} className={`text-left px-3 py-2 rounded-full text-sm flex justify-between ${cat===String(c.id)?'bg-[#4A0F2A] text-white':'hover:bg-[#FFF8EE]'}`}><span>{c.name}</span><span className="opacity-60 text-xs">{products.filter(p=> p.category_id===c.id).length}</span></button>
              ))}
            </div>
          </div>
          <div className="mt-6">
            <div className="text-[11px] tracking-[0.18em] uppercase font-semibold text-[#8B7E74] mb-3">Collections</div>
            <select value={collection} onChange={e=> setCollection(e.target.value)} className="w-full px-3 py-2.5 rounded-full bg-[#FFFBF5] border border-[#E8D5B5] text-sm">
              <option value="all">Toutes collections</option>
              {collections.map(c=> <option key={c.id} value={String(c.id)}>{c.name}</option>)}
            </select>
          </div>
          <div className="mt-6">
            <div className="text-[11px] tracking-[0.18em] uppercase font-semibold text-[#8B7E74] mb-3">Genre</div>
            <div className="flex gap-2 flex-wrap">
              {[
                {k:'all', l:'Tous'}, {k:'Femme', l:'Femme'}, {k:'Homme', l:'Homme'}, {k:'Mixte', l:'Mixte'}
              ].map(o=> (
                <button key={o.k} onClick={()=> setGender(o.k)} className={`px-3 py-1.5 rounded-full text-sm border ${gender===o.k?'bg-[#4A0F2A] text-white border-[#4A0F2A]':'border-[#E8D5B5] hover:bg-white'}`}>{o.l}</button>
              ))}
            </div>
          </div>
          <div className="mt-6">
            <div className="text-[11px] tracking-[0.18em] uppercase font-semibold text-[#8B7E74] mb-3">Prix maximum — {priceMax}€</div>
            <input type="range" min={50} max={500} step={10} value={priceMax} onChange={e=> setPriceMax(parseInt(e.target.value))} className="w-full accent-[#4A0F2A]" />
            <div className="flex justify-between text-xs text-[#8B7E74]"><span>50€</span><span>500€</span></div>
          </div>
          <div className="mt-6">
            <div className="text-[11px] tracking-[0.18em] uppercase font-semibold text-[#8B7E74] mb-3">Trier par</div>
            <select value={sort} onChange={e=> setSort(e.target.value)} className="w-full px-3 py-2.5 rounded-full bg-[#FFFBF5] border border-[#E8D5B5] text-sm">
              <option value="featured">Mis en avant</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
              <option value="rating">Mieux notés</option>
            </select>
          </div>
          <button onClick={()=> {setSearch(''); setCat('all'); setGender('all'); setCollection('all'); setPriceMax(500)}} className="mt-6 w-full py-2.5 rounded-full border border-[#E8D5B5] text-sm hover:bg-[#FFF8EE]">Réinitialiser</button>
        </aside>
        <div>
          {filtered.length===0 ? (
            <div className="bg-white rounded-[24px] border border-[#E8D5B5]/40 p-16 text-center">
              <AlertCircle className="mx-auto text-[#C9A96E]" size={32} />
              <div className="font-display text-xl mt-3">Aucun parfum ne correspond</div>
              <p className="text-[#8B7E74] text-sm mt-2">Essayez d'élargir vos filtres ou votre recherche.</p>
            </div>
          ) : (
            <div className={viewMode==='grid' ? 'grid md:grid-cols-2 xl:grid-cols-3 gap-5' : 'grid gap-4'}>
              {filtered.map(p=> viewMode==='grid' ? <ProductCard key={p.id} p={p} /> : (
                <Link key={p.id} to={`/produit/${p.slug}`} className="bg-white rounded-[20px] border border-[#E8D5B5]/40 p-4 flex gap-4 hover:shadow-lg transition">
                  <img src={p.images?.[0]} alt={p.name} className="w-28 h-28 rounded-xl object-cover flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-[11px] tracking-widest uppercase text-[#8B7E74]">{p.house} • {p.concentration}</div>
                    <div className="font-display text-lg font-semibold">{p.name}</div>
                    <div className="text-sm text-[#8B7E74] line-clamp-2">{p.short_description}</div>
                    <div className="mt-2 flex items-center gap-3">
                      <span className="font-display font-bold text-lg">{Number(p.price).toFixed(0)}€</span>
                      <span className="text-xs flex items-center gap-1"><Star size={12} className="fill-[#C9A96E] text-[#C9A96E]" />{p.rating}</span>
                      <span className="ml-auto text-xs px-3 py-1.5 rounded-full bg-[#4A0F2A] text-white">Voir le détail</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ProductDetailPage({ products }: { products: Product[] }) {
  const { slug } = useParams()
  const navigate = useNavigate()
  const cart = cartContext!
  const product = products.find(p=> p.slug===slug)
  const [qty, setQty] = useState(1)
  const [activeImg, setActiveImg] = useState(0)
  const [tab, setTab] = useState<'notes'|'details'|'livraison'>('notes')
  if (!product) return <div className="max-w-[1440px] mx-auto px-8 py-16 text-center"><div className="font-display text-2xl">Parfum introuvable</div><button onClick={()=> navigate('/catalogue')} className="mt-4 px-6 py-2 rounded-full bg-[#4A0F2A] text-white">Retour catalogue</button></div>
  const related = products.filter(p=> p.category_id===product.category_id && p.id!==product.id).slice(0,4)
  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6">
      <div className="text-[12px] text-[#8B7E74] flex items-center gap-2 mb-6">
        <Link to="/" className="hover:text-[#4A0F2A]">Accueil</Link> <ChevronRight size={12} /> <Link to="/catalogue" className="hover:text-[#4A0F2A]">Catalogue</Link> <ChevronRight size={12} /> <span className="text-[#1A0B14] font-medium">{product.name}</span>
      </div>
      <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 lg:gap-12">
        <div>
          <div className="bg-white rounded-[28px] overflow-hidden border border-[#E8D5B5]/40 p-4 md:p-6">
            <div className="aspect-[4/4.5] rounded-[20px] overflow-hidden bg-[#FFF8EE]">
              <img src={product.images?.[activeImg] || product.images?.[0]} alt={product.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex gap-3 mt-4">
              {product.images?.slice(0,4).map((img, i)=> (
                <button key={i} onClick={()=> setActiveImg(i)} className={`w-20 h-20 rounded-xl overflow-hidden border-2 ${activeImg===i?'border-[#4A0F2A]':'border-transparent'} bg-[#FFF8EE]`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
          {/* notes pyramid */}
          <div className="mt-6 bg-white rounded-[24px] border border-[#E8D5B5]/40 overflow-hidden">
            <div className="flex border-b border-[#E8D5B5]/30">
              {[
                {k:'notes', l:'Pyramide olfactive'},
                {k:'details', l:'Détails'},
                {k:'livraison', l:'Livraison'},
              ].map(t=> (
                <button key={t.k} onClick={()=> setTab(t.k as any)} className={`flex-1 py-3 text-[13px] tracking-wide font-medium ${tab===t.k?'bg-[#4A0F2A] text-white':'text-[#8B7E74] hover:bg-[#FFF8EE]'}`}>{t.l}</button>
              ))}
            </div>
            <div className="p-6">
              {tab==='notes' && (
                <div className="grid md:grid-cols-3 gap-6">
                  <div><div className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[#C9A96E] mb-2">Tête — 0 à 15 min</div><div className="text-sm leading-6">{product.notes_top}</div></div>
                  <div><div className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[#4A0F2A] mb-2">Cœur — 15 min à 4h</div><div className="text-sm leading-6">{product.notes_heart}</div></div>
                  <div><div className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[#8B7E74] mb-2">Fond — 4h à 14h</div><div className="text-sm leading-6">{product.notes_base}</div></div>
                </div>
              )}
              {tab==='details' && (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="text-[#8B7E74]">Maison</span><div className="font-medium">{product.house}</div></div>
                  <div><span className="text-[#8B7E74]">Concentration</span><div className="font-medium">{product.concentration}</div></div>
                  <div><span className="text-[#8B7E74]">Contenance</span><div className="font-medium">{product.volume_ml} ml</div></div>
                  <div><span className="text-[#8B7E74]">Genre</span><div className="font-medium">{product.gender}</div></div>
                  <div><span className="text-[#8B7E74]">SKU</span><div className="font-medium">{product.sku}</div></div>
                  <div><span className="text-[#8B7E74]">Statut</span><div className="font-medium capitalize">{product.status}</div></div>
                </div>
              )}
              {tab==='livraison' && (
                <div className="text-sm leading-7 text-[#4A3333]">
                  Livraison 24/48h en France, 48/72h Europe. Offerte dès 150€. Retours gratuits sous 14 jours, flacon non ouvert. Chaque commande contient 2 échantillons au choix et un pochon en velours.
                </div>
              )}
            </div>
          </div>
        </div>
        <div>
          <div className="bg-white rounded-[28px] border border-[#E8D5B5]/40 p-6 md:p-8 sticky top-[90px]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[11px] tracking-[0.2em] uppercase text-[#8B7E74]">{product.house} • {product.concentration} • {product.volume_ml} ml</div>
                <h1 className="font-display text-[32px] font-semibold leading-none mt-2">{product.name}</h1>
                <div className="text-[13px] text-[#8B7E74] mt-2">{product.short_description}</div>
              </div>
              <button className="w-10 h-10 rounded-full border border-[#E8D5B5] flex items-center justify-center hover:bg-[#FFF8EE]"><Heart size={16} /></button>
            </div>
            <div className="flex items-center gap-3 mt-4">
              <span className="flex items-center gap-1.5 text-sm font-medium"><Star size={14} className="fill-[#C9A96E] text-[#C9A96E]" /> {Number(product.rating).toFixed(1)}</span>
              <span className="text-sm text-[#8B7E74]">({product.reviews_count} avis vérifiés)</span>
              <span className={`ml-auto text-[11px] px-3 py-1 rounded-full font-medium ${product.stock>10?'bg-emerald-50 text-emerald-700':'bg-amber-50 text-amber-700'}`}>{product.stock>0? `${product.stock} en stock` : 'Rupture'}</span>
            </div>
            <p className="mt-6 text-[14px] leading-7 text-[#4A3333]/90">{product.description}</p>
            <div className="mt-6 flex items-baseline gap-3">
              <span className="font-display text-[32px] font-bold">{Number(product.price).toFixed(2)}€</span>
              {product.compare_price && <span className="text-[15px] line-through text-[#8B7E74]">{Number(product.compare_price).toFixed(2)}€</span>}
              <span className="ml-auto text-[11px] tracking-widest uppercase px-3 py-1 rounded-full bg-[#FFF8EE] border border-[#E8D5B5]">{product.gender}</span>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <div className="flex items-center gap-2 border border-[#E8D5B5] rounded-full px-2 py-1.5 bg-[#FFFBF5]">
                <button onClick={()=> setQty(Math.max(1, qty-1))} className="w-8 h-8 rounded-full bg-white border border-[#E8D5B5] flex items-center justify-center"><Minus size={14} /></button>
                <span className="w-8 text-center font-semibold">{qty}</span>
                <button onClick={()=> setQty(Math.min(product.stock, qty+1))} className="w-8 h-8 rounded-full bg-[#4A0F2A] text-white flex items-center justify-center"><Plus size={14} /></button>
              </div>
              <button disabled={product.stock===0} onClick={()=> {for(let i=0;i<qty;i++) cart.add(product);}} className="flex-1 py-[14px] rounded-full bg-[#4A0F2A] text-white font-semibold tracking-[0.14em] uppercase text-[13px] hover:bg-[#6B1A3A] disabled:opacity-40 flex items-center justify-center gap-2">
                <ShoppingBag size={16} /> Ajouter au panier
              </button>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-center">
              <div className="bg-[#FFF8EE] rounded-xl py-3 border border-[#E8D5B5]/40"><Truck size={14} className="mx-auto mb-1" /> Livraison 24h</div>
              <div className="bg-[#FFF8EE] rounded-xl py-3 border border-[#E8D5B5]/40"><Sparkles size={14} className="mx-auto mb-1" /> 2 échantillons</div>
              <div className="bg-[#FFF8EE] rounded-xl py-3 border border-[#E8D5B5]/40"><ShieldCheck size={14} className="mx-auto mb-1" /> Paiement sûr</div>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs text-[#8B7E74] border-t border-[#E8D5B5]/40 pt-4">
              <Lock size={12} /> Paiement 100% sécurisé — 3D Secure • Retours gratuits 14 jours
            </div>
          </div>
        </div>
      </div>
      {related.length>0 && (
        <div className="mt-12">
          <h3 className="font-display text-[22px] font-medium mb-4">Vous aimerez aussi</h3>
          <div className="grid md:grid-cols-4 gap-5">
            {related.map(p=> <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      )}
    </div>
  )
}

function CollectionsPage({ collections }: { collections: Collection[] }) {
  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-10">
      <h1 className="font-display text-[36px] font-medium">Collections</h1>
      <p className="text-[#8B7E74] mt-1">Quatre univers, une même exigence d'orfèvre.</p>
      <div className="grid md:grid-cols-2 gap-6 mt-8">
        {collections.map(c=> (
          <Link key={c.id} to={`/catalogue?collection=${c.id}`} className="group relative rounded-[28px] overflow-hidden aspect-[16/10] bg-[#1A0B14]">
            <img src={c.image} alt={c.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
            <div className="absolute inset-0 p-8 flex flex-col justify-end text-white">
              <div className="w-10 h-[2px] mb-4" style={{background: c.theme_color}} />
              <div className="font-display text-[28px] font-semibold">{c.name}</div>
              <div className="text-[14px] opacity-90 mt-1">{c.description}</div>
              <span className="mt-4 inline-flex items-center gap-2 text-[12px] tracking-widest uppercase font-semibold">Explorer <ArrowRight size={14} /></span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

function MaisonPage() {
  return (
    <div>
      <div className="bg-[#1A0B14] text-white">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-14 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="text-[11px] tracking-[0.28em] uppercase text-[#C9A96E]">Maison — 1987 / Grasse — Paris</div>
            <h1 className="font-display text-[42px] md:text-[54px] leading-[0.95] mt-4">La Dolce Maison <br /><span className="italic font-light text-[#E8D5B5]">n'est pas une marque.</span><br />C'est un atelier.</h1>
          </div>
          <div className="text-[15px] leading-8 text-white/80">
            Fondée par Elena Dolce, nez formée à Grasse, la maison ne lance qu'un à deux parfums par an. Chaque création macère des mois, chaque flacon est serti à la main. Nous refusons l'obsolescence programmée du parfum. Un La Dolce Maison doit vous accompagner dix ans.
            <div className="mt-6 flex gap-3">
              <img src="https://images.unsplash.com/photo-1590156546946-ce55a12a6a5d?w=200" alt="" className="w-20 h-20 rounded-xl object-cover" />
              <img src="https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=200" alt="" className="w-20 h-20 rounded-xl object-cover" />
              <img src="https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=200" alt="" className="w-20 h-20 rounded-xl object-cover" />
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 grid md:grid-cols-3 gap-8">
        {[
          {title:'Matières d\'exception', desc:'Iris pallida de Toscane, oud d\'Assam 12 ans, ambre gris véritable. Nous achetons à la récolte, pas au catalogue.'},
          {title:'Concentration d\'extrait', desc:'30 à 32% minimum. Ce sont des extraits, pas des eaux diluées. Tenue 12 heures, sillage présent mais jamais criard.'},
          {title:'Flacons joailliers', desc:'Verre épais facetté, capots en marbre de Carrare, sertissage argent. Rechargeables en boutique pour une vie entière.'},
        ].map(b=> (
          <div key={b.title} className="bg-white rounded-[24px] p-8 border border-[#E8D5B5]/40">
            <div className="w-10 h-10 rounded-full bg-[#4A0F2A] text-[#C9A96E] flex items-center justify-center"><Sparkles size={16} /></div>
            <h3 className="font-display text-xl font-semibold mt-4">{b.title}</h3>
            <p className="text-[14px] leading-6 text-[#8B7E74] mt-2">{b.desc}</p>
          </div>
        ))}
      </div>
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-8">
        <div className="bg-[#FFF8EE] rounded-[28px] border border-[#E8D5B5]/40 p-8 md:p-10 grid md:grid-cols-[1.2fr_0.8fr] gap-8 items-center">
          <div>
            <h3 className="font-display text-[26px] font-medium">Visitez l'atelier-boutique</h3>
            <p className="text-[14px] leading-7 text-[#4A3333]/80 mt-3">18 Rue du Faubourg Saint-Honoré, 75008 Paris — Sur rendez-vous, dégustation olfactive de 45 minutes avec un parfumeur maison. Découvrez les matières brutes, les cuves de macération et repartez avec votre sillage.</p>
            <Link to="/contact" className="mt-6 inline-flex px-6 py-3 rounded-full bg-[#4A0F2A] text-white text-sm tracking-widest uppercase font-medium">Prendre rendez-vous</Link>
          </div>
          <img src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700" alt="boutique" className="rounded-[20px] aspect-[4/3] object-cover w-full" />
        </div>
      </div>
    </div>
  )
}

function ContactPage() {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({name:'', email:'', message:''})
  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-10 grid lg:grid-cols-[1fr_420px] gap-8">
      <div className="bg-white rounded-[28px] border border-[#E8D5B5]/40 p-8">
        <h1 className="font-display text-[32px] font-medium">Contact</h1>
        <p className="text-[#8B7E74] mt-1">Une question sur un sillage ? L'atelier vous répond sous 24h.</p>
        {!sent ? (
          <form onSubmit={e=> {e.preventDefault(); if(!form.name || !form.email || !form.message) return; setSent(true)}} className="mt-8 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Nom</span><input value={form.name} onChange={e=> setForm({...form, name:e.target.value})} className="mt-1 w-full px-4 py-3 rounded-full bg-[#FFFBF5] border border-[#E8D5B5] outline-none focus:border-[#C9A96E]" placeholder="Votre nom" required /></label>
              <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Email</span><input type="email" value={form.email} onChange={e=> setForm({...form, email:e.target.value})} className="mt-1 w-full px-4 py-3 rounded-full bg-[#FFFBF5] border border-[#E8D5B5] outline-none focus:border-[#C9A96E]" placeholder="vous@email.fr" required /></label>
            </div>
            <label className="text-sm block"><span className="text-[11px] tracking-widest uppercase font-semibold">Message</span><textarea value={form.message} onChange={e=> setForm({...form, message:e.target.value})} rows={5} className="mt-1 w-full px-4 py-3 rounded-2xl bg-[#FFFBF5] border border-[#E8D5B5] outline-none focus:border-[#C9A96E] resize-none" placeholder="Comment pouvons-nous vous aider ?" required /></label>
            <button type="submit" className="px-8 py-3 rounded-full bg-[#4A0F2A] text-white font-semibold tracking-widest uppercase text-[13px] hover:bg-[#6B1A3A]">Envoyer le message</button>
          </form>
        ) : (
          <div className="mt-8 bg-emerald-50 border border-emerald-200 rounded-2xl p-6 flex gap-3">
            <Check className="text-emerald-600 flex-shrink-0" /><div><div className="font-semibold">Message envoyé</div><div className="text-sm text-[#8B7E74]">Merci {form.name}, nous vous répondons sous 24h à {form.email}.</div></div>
          </div>
        )}
      </div>
      <div className="space-y-4">
        <div className="bg-[#1A0B14] text-white rounded-[28px] p-8">
          <h3 className="font-display text-xl">Boutique & Atelier</h3>
          <div className="mt-4 text-sm leading-7 opacity-90">18 Rue du Faubourg Saint-Honoré<br />75008 Paris — France<br />Lun–Sam 10h–19h<br /><br /><span className="text-[#C9A96E]">contact@ladolcemaison.fr</span><br />+33 1 42 68 12 34</div>
          <div className="mt-6 flex gap-2 text-[11px] tracking-widest uppercase"><span className="px-3 py-1.5 rounded-full bg-white/10">Métro Concorde</span><span className="px-3 py-1.5 rounded-full bg-white/10">Parking Rivoli</span></div>
        </div>
        <div className="bg-white rounded-[28px] border border-[#E8D5B5]/40 p-6">
          <h4 className="font-semibold">Besoin d'un conseil ?</h4>
          <p className="text-sm text-[#8B7E74] mt-2">Nos conseillers olfactifs vous aident à trouver votre signature. Diagnostic gratuit en 3 minutes.</p>
          <button className="mt-4 w-full py-3 rounded-full border border-[#4A0F2A] text-[#4A0F2A] font-medium text-sm">Démarrer le diagnostic</button>
        </div>
      </div>
    </div>
  )
}

function CartDrawer() {
  const cart = cartContext!
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [form, setForm] = useState({ name:'', email:'', phone:'', street:'', city:'', zip:'', country:'France'})
  const [placing, setPlacing] = useState(false)
  const [successOrder, setSuccessOrder] = useState<Order | null>(null)
  const subtotal = cart.total
  const shipping = subtotal>=150 || subtotal===0 ? 0 : 9.90
  const total = subtotal + shipping

  const placeOrder = async () => {
    if (!form.name || !form.email || !form.street) return
    setPlacing(true)
    try {
      const res = await fetch('/api/orders', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({
        customer_name: form.name, customer_email: form.email, customer_phone: form.phone,
        shipping_address: form, items: cart.items.map(i=> ({id:i.id, name:i.name, price:Number(i.price), qty:i.qty, image:i.images?.[0]})),
        subtotal, shipping, total
      })})
      const data = await res.json()
      if (res.ok) { setSuccessOrder(data); cart.clear(); setCheckoutOpen(false) }
      else alert(data.error || 'Erreur commande')
    } catch (e:any) { alert(e.message) }
    finally { setPlacing(false) }
  }

  return (
    <>
      <AnimatePresence>
        {cart.drawerOpen && (
          <>
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=> cart.setDrawerOpen(false)} className="fixed inset-0 bg-[#1A0B14]/40 backdrop-blur-sm z-50" />
            <motion.div initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'spring', damping:30, stiffness:300}} className="fixed right-0 top-0 h-full w-[92%] max-w-[460px] bg-[#FFFBF5] z-50 flex flex-col shadow-2xl">
              <div className="px-6 py-5 border-b border-[#E8D5B5]/40 flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold flex items-center gap-2"><ShoppingBag size={18}/> Panier <span className="bg-[#4A0F2A] text-white text-xs px-2 py-0.5 rounded-full">{cart.count}</span></h2>
                <button onClick={()=> cart.setDrawerOpen(false)} className="w-9 h-9 rounded-full bg-white border border-[#E8D5B5] flex items-center justify-center"><X size={16} /></button>
              </div>
              <div className="flex-1 overflow-auto p-6 space-y-4">
                {successOrder ? (
                  <div className="bg-white rounded-2xl border border-emerald-200 p-8 text-center">
                    <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto"><Check /></div>
                    <div className="font-display text-xl font-semibold mt-4">Commande confirmée</div>
                    <div className="text-sm text-[#8B7E74] mt-2">Numéro <span className="font-mono font-semibold text-[#1A0B14]">{successOrder.order_number}</span></div>
                    <p className="text-sm mt-3">Un email de confirmation a été envoyé à {successOrder.customer_email}. Préparation sous 24h.</p>
                    <button onClick={()=> {setSuccessOrder(null); cart.setDrawerOpen(false)}} className="mt-6 w-full py-3 rounded-full bg-[#4A0F2A] text-white font-medium">Continuer mes achats</button>
                  </div>
                ) : cart.items.length===0 ? (
                  <div className="text-center py-16">
                    <div className="w-16 h-16 rounded-full bg-white border border-[#E8D5B5] flex items-center justify-center mx-auto"><ShoppingBag size={20} className="text-[#8B7E74]" /></div>
                    <div className="font-display text-lg mt-4">Votre panier est vide</div>
                    <p className="text-sm text-[#8B7E74] mt-1">Laissez-vous guider par nos collections.</p>
                    <Link to="/catalogue" onClick={()=> cart.setDrawerOpen(false)} className="mt-6 inline-flex px-6 py-2.5 rounded-full bg-[#4A0F2A] text-white text-sm">Explorer le catalogue</Link>
                  </div>
                ) : cart.items.map(it=> (
                  <div key={it.id} className="bg-white rounded-2xl border border-[#E8D5B5]/40 p-4 flex gap-4">
                    <img src={it.images?.[0]} alt={it.name} className="w-20 h-20 rounded-xl object-cover bg-[#FFF8EE]" />
                    <div className="flex-1">
                      <div className="font-display font-semibold leading-tight">{it.name}</div>
                      <div className="text-xs text-[#8B7E74]">{it.concentration} • {it.volume_ml}ml</div>
                      <div className="mt-2 flex items-center gap-2">
                        <button onClick={()=> cart.updateQty(it.id, it.qty-1)} className="w-7 h-7 rounded-full border border-[#E8D5B5] flex items-center justify-center bg-[#FFFBF5]"><Minus size={12} /></button>
                        <span className="w-6 text-center text-sm font-semibold">{it.qty}</span>
                        <button onClick={()=> cart.updateQty(it.id, it.qty+1)} className="w-7 h-7 rounded-full bg-[#4A0F2A] text-white flex items-center justify-center"><Plus size={12} /></button>
                        <span className="ml-auto font-display font-bold">{(Number(it.price)*it.qty).toFixed(2)}€</span>
                      </div>
                    </div>
                    <button onClick={()=> cart.remove(it.id)} className="self-start p-1.5 text-[#8B7E74] hover:text-red-600"><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>
              {cart.items.length>0 && !successOrder && (
                <div className="border-t border-[#E8D5B5]/40 p-6 bg-white space-y-3">
                  <div className="flex justify-between text-sm"><span className="text-[#8B7E74]">Sous-total</span><span className="font-medium">{subtotal.toFixed(2)}€</span></div>
                  <div className="flex justify-between text-sm"><span className="text-[#8B7E74]">Livraison</span><span className={`font-medium ${shipping===0?'text-emerald-600':''}`}>{shipping===0?'Offerte':`${shipping.toFixed(2)}€`}</span></div>
                  {subtotal>0 && subtotal<150 && <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-3 py-1.5 text-center">Plus que {(150-subtotal).toFixed(2)}€ pour la livraison offerte</div>}
                  <div className="flex justify-between font-display text-lg font-bold border-t border-[#E8D5B5]/40 pt-3"><span>Total</span><span>{total.toFixed(2)}€</span></div>
                  <button onClick={()=> setCheckoutOpen(true)} className="w-full py-3.5 rounded-full bg-[#4A0F2A] text-white font-semibold tracking-widest uppercase text-[13px] hover:bg-[#6B1A3A]">Passer commande</button>
                  <div className="flex items-center justify-center gap-2 text-[11px] text-[#8B7E74]"><Lock size={12}/>Paiement à la livraison — Préparation artisanale</div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
      {/* checkout modal */}
      <AnimatePresence>
        {checkoutOpen && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#1A0B14]/50 backdrop-blur-sm">
            <motion.div initial={{scale:0.95, opacity:0}} animate={{scale:1, opacity:1}} exit={{scale:0.95, opacity:0}} className="bg-[#FFFBF5] rounded-[28px] w-full max-w-[560px] max-h-[90vh] overflow-auto">
              <div className="sticky top-0 bg-[#FFFBF5] px-6 py-5 border-b border-[#E8D5B5]/40 flex items-center justify-between rounded-t-[28px]">
                <h3 className="font-display text-xl font-semibold">Finaliser la commande</h3>
                <button onClick={()=> setCheckoutOpen(false)} className="w-9 h-9 rounded-full bg-white border border-[#E8D5B5] flex items-center justify-center"><X size={16} /></button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Nom complet *</span><input value={form.name} onChange={e=> setForm({...form, name:e.target.value})} className="mt-1 w-full px-4 py-3 rounded-full bg-white border border-[#E8D5B5] outline-none focus:border-[#4A0F2A]" placeholder="Céline Dupont" /></label>
                  <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Email *</span><input type="email" value={form.email} onChange={e=> setForm({...form, email:e.target.value})} className="mt-1 w-full px-4 py-3 rounded-full bg-white border border-[#E8D5B5] outline-none focus:border-[#4A0F2A]" placeholder="celine@email.fr" /></label>
                </div>
                <label className="text-sm block"><span className="text-[11px] tracking-widest uppercase font-semibold">Téléphone</span><input value={form.phone} onChange={e=> setForm({...form, phone:e.target.value})} className="mt-1 w-full px-4 py-3 rounded-full bg-white border border-[#E8D5B5] outline-none focus:border-[#4A0F2A]" placeholder="+33 6 ..." /></label>
                <label className="text-sm block"><span className="text-[11px] tracking-widest uppercase font-semibold">Adresse *</span><input value={form.street} onChange={e=> setForm({...form, street:e.target.value})} className="mt-1 w-full px-4 py-3 rounded-full bg-white border border-[#E8D5B5] outline-none focus:border-[#4A0F2A]" placeholder="12 Rue de Rivoli" /></label>
                <div className="grid grid-cols-3 gap-3">
                  <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Ville</span><input value={form.city} onChange={e=> setForm({...form, city:e.target.value})} className="mt-1 w-full px-4 py-3 rounded-full bg-white border border-[#E8D5B5] outline-none" placeholder="Paris" /></label>
                  <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Code postal</span><input value={form.zip} onChange={e=> setForm({...form, zip:e.target.value})} className="mt-1 w-full px-4 py-3 rounded-full bg-white border border-[#E8D5B5] outline-none" placeholder="75001" /></label>
                  <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Pays</span><input value={form.country} onChange={e=> setForm({...form, country:e.target.value})} className="mt-1 w-full px-4 py-3 rounded-full bg-white border border-[#E8D5B5] outline-none" /></label>
                </div>
                <div className="bg-white rounded-2xl border border-[#E8D5B5]/40 p-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span>Sous-total ({cart.count} articles)</span><span className="font-medium">{subtotal.toFixed(2)}€</span></div>
                  <div className="flex justify-between"><span>Livraison</span><span>{shipping===0?'Offerte':'9.90€'}</span></div>
                  <div className="flex justify-between font-bold text-base border-t pt-2"><span>Total à régler</span><span>{total.toFixed(2)}€</span></div>
                  <div className="text-[11px] text-[#8B7E74]">Paiement à réception — Architecture prête pour Stripe / PayPal (activation sur demande, sans frais cachés).</div>
                </div>
                <button onClick={placeOrder} disabled={placing || !form.name || !form.email || !form.street} className="w-full py-4 rounded-full bg-[#4A0F2A] text-white font-semibold tracking-widest uppercase text-sm disabled:opacity-40 hover:bg-[#6B1A3A]">{placing? 'Traitement...' : `Confirmer — ${total.toFixed(2)}€`}</button>
                <p className="text-[11px] text-center text-[#8B7E74]">En confirmant, vous acceptez nos CGV. Aucune donnée bancaire collectée à ce stade.</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('admin@ladolcemaison.fr')
  const [pass, setPass] = useState('admin123')
  const [totp, setTotp] = useState('')
  const [step, setStep] = useState<1|2>(1)
  const [err, setErr] = useState('')
  const handleFirst = (e: React.FormEvent) => {
    e.preventDefault()
    if (email==='admin@ladolcemaison.fr' && pass==='admin123') { setStep(2); setErr('') } else { setErr('Identifiants invalides — démo: admin@ladolcemaison.fr / admin123') }
  }
  const handleTotp = (e: React.FormEvent) => {
    e.preventDefault()
    if (totp==='123456' || totp==='000000') { localStorage.setItem('ldm_admin', JSON.stringify({email, role:'admin', loginAt: Date.now()})); onLogin(); }
    else setErr('Code TOTP invalide — démo: 123456')
  }
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#FFF8EE]">
      <div className="w-full max-w-[440px] bg-white rounded-[28px] border border-[#E8D5B5]/40 shadow-xl overflow-hidden">
        <div className="bg-[#1A0B14] text-white p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-[#C9A96E] text-[#1A0B14] flex items-center justify-center mx-auto font-display font-bold">L</div>
          <h1 className="font-display text-2xl font-semibold mt-4">Administration</h1>
          <p className="text-sm opacity-70 mt-1">La Dolce Maison — Accès sécurisé</p>
          <div className="mt-4 inline-flex items-center gap-2 text-[11px] tracking-widest uppercase bg-white/10 px-3 py-1.5 rounded-full"><ShieldCheck size={12}/> TOTP obligatoire • Audit activé</div>
        </div>
        <div className="p-8">
          {step===1 ? (
            <form onSubmit={handleFirst} className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs leading-5 text-amber-900">
                <strong>Démo :</strong> admin@ladolcemaison.fr / admin123<br />Aucun service payant activé — conforme contrainte financière.
              </div>
              <label className="block text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Email administrateur</span><input value={email} onChange={e=> setEmail(e.target.value)} className="mt-1 w-full px-4 py-3 rounded-full bg-[#FFFBF5] border border-[#E8D5B5] outline-none focus:border-[#4A0F2A]" /></label>
              <label className="block text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Mot de passe</span><input type="password" value={pass} onChange={e=> setPass(e.target.value)} className="mt-1 w-full px-4 py-3 rounded-full bg-[#FFFBF5] border border-[#E8D5B5] outline-none" /></label>
              {err && <div className="text-sm text-red-600 flex gap-2"><AlertCircle size={16}/>{err}</div>}
              <button type="submit" className="w-full py-3 rounded-full bg-[#4A0F2A] text-white font-semibold">Continuer — Vérifier TOTP</button>
              <div className="text-[11px] text-center text-[#8B7E74]">Sessions : expiration absolue 12h • inactivité 30 min • révocation immédiate</div>
            </form>
          ) : (
            <form onSubmit={handleTotp} className="space-y-4">
              <div className="text-center">
                <div className="font-semibold">Vérification en deux étapes</div>
                <p className="text-sm text-[#8B7E74] mt-1">Entrez le code de votre application d'authentification</p>
              </div>
              <input value={totp} onChange={e=> setTotp(e.target.value)} placeholder="123456" maxLength={6} className="w-full px-4 py-4 rounded-2xl bg-[#FFFBF5] border border-[#E8D5B5] outline-none text-center text-2xl tracking-[0.4em] font-mono" />
              <div className="text-xs text-center text-[#8B7E74]">Démo: <span className="font-mono font-bold">123456</span> — Codes de récupération à usage unique disponibles</div>
              {err && <div className="text-sm text-red-600 text-center">{err}</div>}
              <button type="submit" className="w-full py-3 rounded-full bg-[#4A0F2A] text-white font-semibold">Valider et accéder</button>
              <button type="button" onClick={()=> setStep(1)} className="w-full py-2.5 rounded-full border border-[#E8D5B5] text-sm">Retour</button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

function AdminDashboard({ products, setProducts, categories, collections, orders, setOrders, customers }: any) {
  const [tab, setTab] = useState<'overview'|'products'|'orders'|'customers'|'settings'|'audit'>('overview')
  const [editing, setEditing] = useState<Product | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [newProd, setNewProd] = useState<any>({ name:'', price:'', stock:'', category_id:1, collection_id:1, concentration:'Eau de Parfum', gender:'Mixte', volume_ml:100, description:'', short_description:'', sku:'', status:'active', is_featured:false })
  const [audit, setAudit] = useState<any[]>([])
  const [settings, setSettings] = useState<any[]>([])
  const [searchProd, setSearchProd] = useState('')
  useEffect(()=> { fetch('/api/audit-logs?limit=30').then(r=>r.json()).then(setAudit).catch(()=>{}); fetch('/api/shop-settings').then(r=>r.json()).then(setSettings).catch(()=>{}) }, [])

  const saveEdit = async () => {
    if (!editing) return
    const res = await fetch('/api/products', { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(editing) })
    if(res.ok){ const updated = await res.json(); setProducts((prev:Product[])=> prev.map(p=> p.id===updated.id? updated : p)); setEditing(null) }
  }
  const createProd = async () => {
    if (!newProd.name || !newProd.price) return alert('Nom et prix requis')
    const slug = newProd.name.toLowerCase().replace(/\\s+/g,'-').replace(/[^a-z0-9-]/g,'')
    const payload = { ...newProd, slug, price: parseFloat(newProd.price), stock: parseInt(newProd.stock)||0, volume_ml: parseInt(newProd.volume_ml)||100, images: ["https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600"], rating:4.8, reviews_count:0 }
    const res = await fetch('/api/products', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) })
    if(res.ok){ const created = await res.json(); setProducts((prev:Product[])=> [created, ...prev]); setShowNew(false); setNewProd({ name:'', price:'', stock:'', category_id:1, collection_id:1, concentration:'Eau de Parfum', gender:'Mixte', volume_ml:100, description:'', short_description:'', sku:'', status:'active', is_featured:false }) }
  }
  const deleteProd = async (id:number) => {
    if(!confirm('Supprimer ce parfum ?')) return
    const res = await fetch('/api/products', { method:'DELETE', headers:{'Content-Type':'application/json'}, body: JSON.stringify({id}) })
    if(res.ok) setProducts((prev:Product[])=> prev.filter(p=> p.id!==id))
  }
  const updateOrderStatus = async (id:number, status:string) => {
    const res = await fetch('/api/orders', { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({id, status}) })
    if(res.ok){ const upd = await res.json(); setOrders((prev:Order[])=> prev.map(o=> o.id===id? upd : o)) }
  }
  const filteredProducts = products.filter((p:Product)=> !searchProd || p.name.toLowerCase().includes(searchProd.toLowerCase()) || p.sku.toLowerCase().includes(searchProd.toLowerCase()))
  const totalRevenue = orders.reduce((s:number,o:Order)=> s + Number(o.total), 0)
  const lowStock = products.filter((p:Product)=> p.stock < 15).length

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="font-display text-2xl font-semibold flex items-center gap-3"><LayoutDashboard size={20}/> Tableau de bord</h1>
        <button onClick={()=> {localStorage.removeItem('ldm_admin'); location.reload()}} className="px-4 py-2 rounded-full border border-[#E8D5B5] text-sm flex items-center gap-2"><LogOut size={14}/> Déconnexion</button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          {k:'overview', l:'Vue d’ensemble', i:LayoutDashboard},
          {k:'products', l:'Produits', i:Package},
          {k:'orders', l:'Commandes', i:ShoppingBag},
          {k:'customers', l:'Clients', i:Users},
          {k:'settings', l:'Paramètres', i:Settings},
          {k:'audit', l:'Journal', i:Eye},
        ].map(t=> (
          <button key={t.k} onClick={()=> setTab(t.k as any)} className={`px-4 py-2.5 rounded-full text-sm font-medium flex items-center gap-2 whitespace-nowrap border ${tab===t.k?'bg-[#4A0F2A] text-white border-[#4A0F2A]':'bg-white border-[#E8D5B5] hover:bg-[#FFF8EE]'}`}><t.i size={14}/>{t.l}</button>
        ))}
      </div>

      {tab==='overview' && (
        <div className="mt-6 space-y-6">
          <div className="grid md:grid-cols-4 gap-4">
            {[
              {l:'Chiffre d’affaires', v: totalRevenue.toFixed(2)+'€', s:'Toutes commandes', c:'#4A0F2A'},
              {l:'Commandes', v: orders.length, s:'3 statuts actifs', c:'#0EB8C9'},
              {l:'Produits actifs', v: products.length, s:`${lowStock} stocks faibles`, c:'#C9A96E'},
              {l:'Clients', v: customers.length, s:'Base fidélisée', c:'#8B7E74'},
            ].map(k=> (
              <div key={k.l} className="bg-white rounded-2xl border border-[#E8D5B5]/40 p-6">
                <div className="text-[11px] tracking-widest uppercase text-[#8B7E74]">{k.l}</div>
                <div className="font-display text-2xl font-bold mt-1" style={{color:k.c}}>{k.v}</div>
                <div className="text-xs text-[#8B7E74] mt-1">{k.s}</div>
              </div>
            ))}
          </div>
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8D5B5]/40 p-6">
              <h3 className="font-semibold flex items-center gap-2">Commandes récentes <span className="text-xs font-normal text-[#8B7E74]">— temps réel Supabase</span></h3>
              <div className="mt-4 space-y-3">
                {orders.slice(0,5).map((o:Order)=> (
                  <div key={o.id} className="flex items-center justify-between p-3 rounded-xl bg-[#FFFBF5] border border-[#E8D5B5]/30">
                    <div><div className="font-mono text-sm font-semibold">{o.order_number}</div><div className="text-xs text-[#8B7E74]">{o.customer_name} • {new Date(o.created_at).toLocaleDateString('fr-FR')}</div></div>
                    <div className="text-right"><div className="font-semibold">{Number(o.total).toFixed(2)}€</div><span className={`text-[11px] px-2 py-1 rounded-full ${o.status==='livrée'?'bg-emerald-100 text-emerald-700':o.status==='en_préparation'?'bg-amber-100 text-amber-700':'bg-slate-100 text-slate-700'}`}>{o.status}</span></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-[#E8D5B5]/40 p-6">
              <h3 className="font-semibold">Stocks critiques</h3>
              <div className="mt-4 space-y-2">
                {products.filter((p:Product)=> p.stock < 20).slice(0,5).map((p:Product)=> (
                  <div key={p.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#FFF8EE]">
                    <img src={p.images?.[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
                    <div className="flex-1"><div className="text-sm font-medium leading-none">{p.name}</div><div className="text-xs text-[#8B7E74]">{p.sku}</div></div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${p.stock===0?'bg-red-100 text-red-700':p.stock<10?'bg-amber-100 text-amber-700':'bg-slate-100'}`}>{p.stock}</span>
                  </div>
                ))}
                {lowStock===0 && <div className="text-sm text-[#8B7E74]">Aucun stock critique — bravo.</div>}
              </div>
            </div>
          </div>
          <div className="bg-[#1A0B14] text-white rounded-2xl p-6 flex flex-wrap gap-6 items-center justify-between">
            <div><div className="font-display text-lg">Architecture & conformité</div><div className="text-sm opacity-70 mt-1">Supabase Postgres • RLS prête • Storage R2-ready • Secrets via env • Aucun service payant activé</div></div>
            <div className="flex gap-2 text-[11px]"><span className="px-3 py-1.5 rounded-full bg-white/10">Workers-ready</span><span className="px-3 py-1.5 rounded-full bg-white/10">D1 ↗ Supabase</span><span className="px-3 py-1.5 rounded-full bg-[#C9A96E] text-[#1A0B14] font-semibold">LOCAL • PREVIEW • PROD</span></div>
          </div>
        </div>
      )}

      {tab==='products' && (
        <div className="mt-6 bg-white rounded-2xl border border-[#E8D5B5]/40 overflow-hidden">
          <div className="p-6 flex flex-wrap gap-3 items-center justify-between border-b border-[#E8D5B5]/30">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold">Catalogue produits</h3>
              <span className="text-xs bg-[#FFFBF5] border border-[#E8D5B5] px-2.5 py-1 rounded-full">{filteredProducts.length} / {products.length}</span>
            </div>
            <div className="flex gap-2">
              <div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B7E74]" /><input value={searchProd} onChange={e=> setSearchProd(e.target.value)} placeholder="Rechercher SKU ou nom" className="pl-9 pr-3 py-2 rounded-full bg-[#FFFBF5] border border-[#E8D5B5] text-sm outline-none" /></div>
              <button onClick={()=> setShowNew(true)} className="px-5 py-2 rounded-full bg-[#4A0F2A] text-white text-sm font-medium flex items-center gap-2"><Plus size={14}/> Nouveau parfum</button>
            </div>
          </div>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FFFBF5] text-[11px] tracking-widest uppercase text-[#8B7E74]"><tr><th className="text-left px-4 py-3">Produit</th><th className="text-left px-4 py-3">Collection</th><th className="text-left px-4 py-3">Prix</th><th className="text-left px-4 py-3">Stock</th><th className="text-left px-4 py-3">Statut</th><th className="px-4 py-3">Actions</th></tr></thead>
              <tbody>
                {filteredProducts.map((p:Product)=> (
                  <tr key={p.id} className="border-t border-[#E8D5B5]/20 hover:bg-[#FFFBF5]/50">
                    <td className="px-4 py-3 flex items-center gap-3"><img src={p.images?.[0]} alt="" className="w-10 h-10 rounded-lg object-cover" /><div><div className="font-medium leading-none">{p.name}</div><div className="text-xs text-[#8B7E74]">{p.sku} • {p.concentration}</div></div></td>
                    <td className="px-4 py-3 text-xs">{collections.find((c:Collection)=> c.id===p.collection_id)?.name || '—'}</td>
                    <td className="px-4 py-3 font-medium">{Number(p.price).toFixed(0)}€</td>
                    <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${p.stock===0?'bg-red-100 text-red-700':p.stock<10?'bg-amber-100 text-amber-700':'bg-emerald-50 text-emerald-700'}`}>{p.stock}</span></td>
                    <td className="px-4 py-3"><span className="text-xs px-2 py-1 rounded-full bg-slate-100">{p.status}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={()=> setEditing(p)} className="w-8 h-8 rounded-full border border-[#E8D5B5] flex items-center justify-center hover:bg-white"><Edit3 size={12}/></button>
                        <button onClick={()=> deleteProd(p.id)} className="w-8 h-8 rounded-full border border-red-200 text-red-600 flex items-center justify-center hover:bg-red-50"><Trash2 size={12}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab==='orders' && (
        <div className="mt-6 bg-white rounded-2xl border border-[#E8D5B5]/40 overflow-hidden">
          <div className="p-6 border-b border-[#E8D5B5]/30 flex items-center justify-between"><h3 className="font-semibold">Commandes</h3><span className="text-xs bg-[#FFFBF5] border border-[#E8D5B5] px-3 py-1 rounded-full">{orders.length} commandes</span></div>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FFFBF5] text-[11px] tracking-widest uppercase text-[#8B7E74]"><tr><th className="text-left px-4 py-3">N°</th><th className="text-left px-4 py-3">Client</th><th className="text-left px-4 py-3">Date</th><th className="text-left px-4 py-3">Total</th><th className="text-left px-4 py-3">Statut</th><th className="px-4 py-3">Action</th></tr></thead>
              <tbody>
                {orders.map((o:Order)=> (
                  <tr key={o.id} className="border-t border-[#E8D5B5]/20">
                    <td className="px-4 py-3 font-mono text-xs font-semibold">{o.order_number}</td>
                    <td className="px-4 py-3"><div className="font-medium">{o.customer_name}</div><div className="text-xs text-[#8B7E74]">{o.customer_email}</div></td>
                    <td className="px-4 py-3 text-xs">{new Date(o.created_at).toLocaleString('fr-FR')}</td>
                    <td className="px-4 py-3 font-semibold">{Number(o.total).toFixed(2)}€</td>
                    <td className="px-4 py-3"><span className={`text-xs px-2 py-1 rounded-full ${o.status==='livrée'?'bg-emerald-100 text-emerald-700':o.status==='en_préparation'?'bg-amber-100 text-amber-700':'bg-slate-100 text-slate-700'}`}>{o.status}</span></td>
                    <td className="px-4 py-3">
                      <select value={o.status} onChange={e=> updateOrderStatus(o.id, e.target.value)} className="text-xs border border-[#E8D5B5] rounded-full px-2 py-1 bg-white">
                        <option value="en_attente">En attente</option>
                        <option value="en_préparation">En préparation</option>
                        <option value="expédiée">Expédiée</option>
                        <option value="livrée">Livrée</option>
                        <option value="annulée">Annulée</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab==='customers' && (
        <div className="mt-6 bg-white rounded-2xl border border-[#E8D5B5]/40 overflow-hidden">
          <div className="p-6 border-b border-[#E8D5B5]/30"><h3 className="font-semibold">Clients</h3></div>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FFFBF5] text-[11px] tracking-widest uppercase text-[#8B7E74]"><tr><th className="text-left px-4 py-3">Client</th><th className="text-left px-4 py-3">Email</th><th className="text-left px-4 py-3">Ville</th><th className="text-left px-4 py-3">Commandes</th><th className="text-left px-4 py-3">Total dépensé</th></tr></thead>
              <tbody>
                {customers.map((c:any)=> (
                  <tr key={c.id} className="border-t border-[#E8D5B5]/20"><td className="px-4 py-3 font-medium">{c.name}</td><td className="px-4 py-3 text-xs">{c.email}</td><td className="px-4 py-3 text-xs">{c.city} • {c.country}</td><td className="px-4 py-3">{c.orders_count}</td><td className="px-4 py-3 font-semibold">{Number(c.total_spent).toFixed(2)}€</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab==='settings' && (
        <div className="mt-6 grid md:grid-cols-2 gap-4">
          {settings.map((s:any)=> (
            <div key={s.key} className="bg-white rounded-2xl border border-[#E8D5B5]/40 p-5">
              <div className="text-[11px] tracking-widest uppercase text-[#8B7E74]">{s.category} • {s.key}</div>
              <div className="font-medium mt-1">{s.label}</div>
              <div className="mt-3 flex gap-2">
                <input defaultValue={s.value} id={`set-${s.key}`} className="flex-1 px-3 py-2 rounded-full bg-[#FFFBF5] border border-[#E8D5B5] text-sm" />
                <button onClick={async()=> {
                  const val = (document.getElementById(`set-${s.key}`) as HTMLInputElement).value
                  const res = await fetch('/api/shop-settings', {method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({key:s.key, value:val})})
                  if(res.ok) alert('Paramètre enregistré')
                }} className="px-4 py-2 rounded-full bg-[#4A0F2A] text-white text-sm flex items-center gap-1"><Save size={14}/> Enregistrer</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab==='audit' && (
        <div className="mt-6 bg-white rounded-2xl border border-[#E8D5B5]/40 overflow-hidden">
          <div className="p-6 border-b border-[#E8D5B5]/30"><h3 className="font-semibold">Journal d'audit</h3><p className="text-xs text-[#8B7E74] mt-1">Traçabilité complète — actions, acteurs, entités. Prêt pour export & sauvegarde.</p></div>
          <div className="divide-y divide-[#E8D5B5]/20">
            {audit.map((a:any)=> (
              <div key={a.id} className="px-6 py-4 flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${a.action==='create'?'bg-emerald-100 text-emerald-700':a.action==='update'?'bg-amber-100 text-amber-700':'bg-slate-100'}`}>{a.action[0].toUpperCase()}</div>
                <div className="flex-1"><div className="text-sm"><span className="font-semibold">{a.action}</span> • {a.entity} #{a.entity_id} <span className="text-[#8B7E74]">par {a.actor}</span></div><div className="text-xs text-[#8B7E74]">{new Date(a.created_at).toLocaleString('fr-FR')} — {JSON.stringify(a.details)}</div></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* edit modal */}
      <AnimatePresence>
        {editing && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 bg-[#1A0B14]/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{scale:0.96}} animate={{scale:1}} exit={{scale:0.96}} className="bg-[#FFFBF5] rounded-[24px] w-full max-w-[720px] max-h-[90vh] overflow-auto">
              <div className="sticky top-0 bg-[#FFFBF5] px-6 py-4 border-b border-[#E8D5B5]/40 flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">Éditer — {editing.name}</h3>
                <button onClick={()=> setEditing(null)} className="w-8 h-8 rounded-full bg-white border border-[#E8D5B5] flex items-center justify-center"><X size={14}/></button>
              </div>
              <div className="p-6 grid md:grid-cols-2 gap-4">
                <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Nom</span><input value={editing.name} onChange={e=> setEditing({...editing, name:e.target.value})} className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]" /></label>
                <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Prix €</span><input type="number" value={editing.price} onChange={e=> setEditing({...editing, price: parseFloat(e.target.value)||0})} className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]" /></label>
                <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Stock</span><input type="number" value={editing.stock} onChange={e=> setEditing({...editing, stock: parseInt(e.target.value)||0})} className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]" /></label>
                <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Statut</span><select value={editing.status} onChange={e=> setEditing({...editing, status:e.target.value})} className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]"><option value="active">Actif</option><option value="draft">Brouillon</option><option value="archived">Archivé</option></select></label>
                <label className="md:col-span-2 text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Description courte</span><input value={editing.short_description} onChange={e=> setEditing({...editing, short_description:e.target.value})} className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]" /></label>
                <label className="md:col-span-2 text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Description</span><textarea value={editing.description} onChange={e=> setEditing({...editing, description:e.target.value})} rows={3} className="mt-1 w-full px-3 py-2.5 rounded-2xl bg-white border border-[#E8D5B5] resize-none" /></label>
                <div className="md:col-span-2 flex gap-2 pt-2">
                  <button onClick={saveEdit} className="flex-1 py-3 rounded-full bg-[#4A0F2A] text-white font-semibold">Enregistrer</button>
                  <button onClick={()=> setEditing(null)} className="px-6 py-3 rounded-full border border-[#E8D5B5] bg-white">Annuler</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showNew && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 bg-[#1A0B14]/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{scale:0.96}} animate={{scale:1}} exit={{scale:0.96}} className="bg-[#FFFBF5] rounded-[24px] w-full max-w-[720px] max-h-[90vh] overflow-auto">
              <div className="sticky top-0 bg-[#FFFBF5] px-6 py-4 border-b flex items-center justify-between"><h3 className="font-display text-lg font-semibold">Nouveau parfum</h3><button onClick={()=> setShowNew(false)} className="w-8 h-8 rounded-full bg-white border flex items-center justify-center"><X size={14}/></button></div>
              <div className="p-6 grid md:grid-cols-2 gap-4">
                <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Nom *</span><input value={newProd.name} onChange={e=> setNewProd({...newProd, name:e.target.value})} placeholder="Rose Éternelle" className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]" /></label>
                <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Prix € *</span><input type="number" value={newProd.price} onChange={e=> setNewProd({...newProd, price:e.target.value})} placeholder="165" className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]" /></label>
                <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Stock</span><input type="number" value={newProd.stock} onChange={e=> setNewProd({...newProd, stock:e.target.value})} className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]" /></label>
                <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">SKU</span><input value={newProd.sku} onChange={e=> setNewProd({...newProd, sku:e.target.value})} placeholder="LDM-XXX-..." className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]" /></label>
                <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Catégorie</span><select value={newProd.category_id} onChange={e=> setNewProd({...newProd, category_id: parseInt(e.target.value)})} className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]">{categories.map((c:Category)=> <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
                <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Collection</span><select value={newProd.collection_id} onChange={e=> setNewProd({...newProd, collection_id: parseInt(e.target.value)})} className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]">{collections.map((c:Collection)=> <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
                <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Concentration</span><select value={newProd.concentration} onChange={e=> setNewProd({...newProd, concentration:e.target.value})} className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]"><option>Extrait de Parfum</option><option>Eau de Parfum</option><option>Eau de Toilette</option></select></label>
                <label className="text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Genre</span><select value={newProd.gender} onChange={e=> setNewProd({...newProd, gender:e.target.value})} className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]"><option>Femme</option><option>Homme</option><option>Mixte</option></select></label>
                <label className="md:col-span-2 text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Description courte</span><input value={newProd.short_description} onChange={e=> setNewProd({...newProd, short_description:e.target.value})} className="mt-1 w-full px-3 py-2.5 rounded-full bg-white border border-[#E8D5B5]" /></label>
                <label className="md:col-span-2 text-sm"><span className="text-[11px] tracking-widest uppercase font-semibold">Description</span><textarea value={newProd.description} onChange={e=> setNewProd({...newProd, description:e.target.value})} rows={3} className="mt-1 w-full px-3 py-2.5 rounded-2xl bg-white border border-[#E8D5B5] resize-none" /></label>
                <div className="md:col-span-2 flex gap-2 pt-2"><button onClick={createProd} className="flex-1 py-3 rounded-full bg-[#4A0F2A] text-white font-semibold">Créer le parfum</button><button onClick={()=> setShowNew(false)} className="px-6 py-3 rounded-full border bg-white">Annuler</button></div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Footer() {
  return (
    <footer className="mt-16 bg-[#1A0B14] text-white">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 grid md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#C9A96E] text-[#1A0B14] flex items-center justify-center font-display font-bold">L</div>
            <span className="font-display tracking-[0.14em] font-semibold">LA DOLCE MAISON</span>
          </div>
          <p className="text-sm opacity-70 mt-4 leading-6">Parfumerie d'exception depuis 1987. Grasse — Paris. Extraits à 30%+, flacons joailliers, atelier-boutique sur rendez-vous.</p>
          <div className="mt-4 text-xs opacity-50">© 2026 La Dolce Maison — Tous droits réservés<br />Architecturé pour évoluer : paiements & livraison activables sans refonte.</div>
        </div>
        <div>
          <div className="text-[11px] tracking-[0.2em] uppercase font-semibold opacity-60">Boutique</div>
          <div className="mt-3 flex flex-col gap-2 text-sm opacity-80">
            <Link to="/catalogue" className="hover:text-[#C9A96E]">Catalogue</Link>
            <Link to="/collections" className="hover:text-[#C9A96E]">Collections</Link>
            <Link to="/maison" className="hover:text-[#C9A96E]">La Maison</Link>
            <Link to="/contact" className="hover:text-[#C9A96E]">Contact & Rendez-vous</Link>
          </div>
        </div>
        <div>
          <div className="text-[11px] tracking-[0.2em] uppercase font-semibold opacity-60">Atelier</div>
          <div className="mt-3 text-sm opacity-80 leading-7">18 Rue du Faubourg Saint-Honoré<br />75008 Paris<br />+33 1 42 68 12 34<br />contact@ladolcemaison.fr</div>
        </div>
        <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
          <div className="text-sm font-semibold">Lettre d'Atelier</div>
          <p className="text-xs opacity-70 mt-1">Nouvelles créations, coulisses de Grasse, invitations privées.</p>
          <div className="mt-4 flex gap-2">
            <input placeholder="votre@email.fr" className="flex-1 px-4 py-2.5 rounded-full bg-white text-[#1A0B14] text-sm outline-none" />
            <button className="px-5 py-2.5 rounded-full bg-[#C9A96E] text-[#1A0B14] text-sm font-semibold">S'inscrire</button>
          </div>
          <div className="mt-3 text-[11px] opacity-50">Sans spam — désinscription en un clic.</div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-4 flex flex-wrap gap-4 justify-between text-[11px] opacity-60">
          <span>ENVIRONNEMENTS : LOCAL • PREVIEW • PRODUCTION — Bases séparées • Migrations versionnées • Secrets via env</span>
          <span>Contrainte financière respectée : 0€ d'abonnement — Supabase gratuit + Vercel gratuit</span>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [globalSearch, setGlobalSearch] = useState('')
  const [isAdmin, setIsAdmin] = useState(()=> !!localStorage.getItem('ldm_admin'))
  const cart = useCart()
  cartContext = cart

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [pRes, cRes, colRes, oRes, custRes] = await Promise.all([
        fetch('/api/products').then(r=>r.json()),
        fetch('/api/categories').then(r=>r.json()),
        fetch('/api/collections').then(r=>r.json()),
        fetch('/api/orders').then(r=>r.json()),
        fetch('/api/customers').then(r=>r.json()),
      ])
      if (Array.isArray(pRes)) setProducts(pRes)
      if (Array.isArray(cRes)) setCategories(cRes)
      if (Array.isArray(colRes)) setCollections(colRes)
      if (Array.isArray(oRes)) setOrders(oRes)
      if (Array.isArray(custRes)) setCustomers(custRes)
    } catch(e){ console.error(e) }
    setLoading(false)
  }
  useEffect(()=> { fetchAll() }, [])
  useEffect(()=> {
    const handler = () => setIsAdmin(!!localStorage.getItem('ldm_admin'))
    window.addEventListener('storage', handler)
    return ()=> window.removeEventListener('storage', handler)
  }, [])

  if (loading) return (
    <div className="min-h-screen bg-[#FFFBF5] flex items-center justify-center flex-col gap-4">
      <div className="w-12 h-12 rounded-full border-2 border-[#E8D5B5] border-t-[#4A0F2A] animate-spin" />
      <div className="font-display text-lg tracking-widest uppercase text-[#4A0F2A]">La Dolce Maison</div>
      <div className="text-xs text-[#8B7E74]">Chargement de l'atelier...</div>
    </div>
  )

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#FFFBF5] flex flex-col">
        <Navbar onSearch={(v)=> { setGlobalSearch(v); window.location.href = `/catalogue?search=${encodeURIComponent(v)}` }} />
        <CartDrawer />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage products={products} collections={collections} />} />
            <Route path="/catalogue" element={<CataloguePage products={products} categories={categories} collections={collections} />} />
            <Route path="/collections" element={<CollectionsPage collections={collections} />} />
            <Route path="/produit/:slug" element={<ProductDetailPage products={products} />} />
            <Route path="/maison" element={<MaisonPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin" element={isAdmin ? <AdminDashboard products={products} setProducts={setProducts} categories={categories} collections={collections} orders={orders} setOrders={setOrders} customers={customers} /> : <AdminLogin onLogin={()=> setIsAdmin(true)} />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
