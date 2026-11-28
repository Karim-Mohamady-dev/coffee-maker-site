import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  CheckCircle,
  Coffee,
  CoffeeBean,
  Globe,
  Lightning,
  Minus,
  Plus,
  ShoppingBag,
  Sparkle,
  SpeakerSimpleLow,
  Star,
  Thermometer,
  Trash,
  X,
  type Icon,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n.ts'

type ColorId = 'onyx' | 'cream' | 'copper'
type PartId = 'pump' | 'grinder' | 'wand' | 'pid'
type ModelId = 'one' | 'pro' | 'barista'
type BeanId = 'ethiopia' | 'colombia' | 'brazil'
type Strength = 'mild' | 'balanced' | 'bold'
type BrewStage = 'idle' | 'grind' | 'tamp' | 'extract' | 'done'

const COLOR_IDS: ColorId[] = ['onyx', 'cream', 'copper']
const PART_IDS: PartId[] = ['pump', 'grinder', 'wand', 'pid']
const BEAN_IDS: BeanId[] = ['ethiopia', 'colombia', 'brazil']
const STRENGTHS: Strength[] = ['mild', 'balanced', 'bold']

const SCHEMES: Record<ColorId, { body: string; panel: string; dark: string; metal: string; ink: string; cup: string }> = {
  onyx: { body: '#241c14', panel: '#171209', dark: '#0d0a06', metal: '#d4a017', ink: '#e8c25a', cup: '#faf5e9' },
  cream: { body: '#ece0c6', panel: '#dccdaa', dark: '#3a2c1a', metal: '#b98a1f', ink: '#6b4a12', cup: '#fffdf5' },
  copper: { body: '#9a5a30', panel: '#7c4522', dark: '#381d0e', metal: '#f0c573', ink: '#f7dd9a', cup: '#faf5e9' },
}

const MODELS: { id: ModelId; price: number; popular?: boolean }[] = [
  { id: 'one', price: 449 },
  { id: 'pro', price: 699, popular: true },
  { id: 'barista', price: 949 },
]

const BEAN_BASE: Record<BeanId, { acidity: number; body: number; sweetness: number }> = {
  ethiopia: { acidity: 85, body: 55, sweetness: 70 },
  colombia: { acidity: 65, body: 70, sweetness: 78 },
  brazil: { acidity: 45, body: 85, sweetness: 65 },
}

const STRENGTH_MOD: Record<Strength, { acidity: number; body: number; sweetness: number }> = {
  mild: { acidity: 8, body: -12, sweetness: 6 },
  balanced: { acidity: 0, body: 0, sweetness: 0 },
  bold: { acidity: -12, body: 14, sweetness: -6 },
}

const STAGE_MS: Record<Strength, { grind: number; tamp: number; extract: number }> = {
  mild: { grind: 2200, tamp: 1400, extract: 3600 },
  balanced: { grind: 3000, tamp: 1600, extract: 4200 },
  bold: { grind: 3800, tamp: 1800, extract: 5000 },
}

const FEATURE_ICONS: { key: string; icon: Icon }[] = [
  { key: 'f1', icon: CoffeeBean },
  { key: 'f2', icon: Thermometer },
  { key: 'f3', icon: Coffee },
  { key: 'f4', icon: Lightning },
  { key: 'f5', icon: Sparkle },
  { key: 'f6', icon: SpeakerSimpleLow },
]

const HOTSPOT_POS: Record<PartId, { left: string; top: string }> = {
  grinder: { left: '32.5%', top: '19.5%' },
  pump: { left: '30.7%', top: '41.4%' },
  pid: { left: '66.1%', top: '41.1%' },
  wand: { left: '87.5%', top: '56.8%' },
}

type CartItem = { model: ModelId; qty: number }

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem('coffee-maker-site-cart')
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartItem[]
    return Array.isArray(parsed) ? parsed.filter((i) => MODELS.some((m) => m.id === i.model)) : []
  } catch {
    return []
  }
}

const clamp = (v: number) => Math.max(5, Math.min(98, v))

function MachineSVG({ color, activePart }: { color: ColorId; activePart: PartId | null }) {
  const s = SCHEMES[color]
  return (
    <svg viewBox="0 0 560 440" className="h-auto w-full" role="img" aria-label="AURA Brew espresso machine illustration">
      {/* cup-warmer rail */}
      <rect x="120" y="38" width="320" height="10" rx="5" fill={s.metal} />
      <rect x="140" y="48" width="8" height="12" fill={s.dark} />
      <rect x="412" y="48" width="8" height="12" fill={s.dark} />
      {/* grinder hopper */}
      <rect x="144" y="50" width="76" height="12" rx="4" fill={s.metal} />
      <polygon points="150,62 214,62 204,112 160,112" fill={s.panel} stroke={s.metal} strokeWidth="1.5" />
      <circle cx="182" cy="86" r="12" fill={s.dark} opacity="0.55" />
      {/* body */}
      <rect x="90" y="112" width="380" height="288" rx="20" fill={s.body} stroke={s.metal} strokeWidth="1.5" />
      {/* front panel */}
      <rect x="112" y="132" width="336" height="140" rx="12" fill={s.panel} />
      {/* pressure gauge */}
      <circle cx="172" cy="182" r="30" fill="#faf5e9" stroke={s.dark} strokeWidth="3" />
      <line x1="172" y1="158" x2="172" y2="164" stroke={s.dark} strokeWidth="2" />
      <line x1="152" y1="182" x2="158" y2="182" stroke={s.dark} strokeWidth="2" />
      <line x1="192" y1="182" x2="186" y2="182" stroke={s.dark} strokeWidth="2" />
      <line x1="172" y1="182" x2="190" y2="166" stroke="#b91c1c" strokeWidth="3" strokeLinecap="round" />
      <circle cx="172" cy="182" r="4" fill={s.dark} />
      <text x="172" y="212" textAnchor="middle" fontSize="10" fill={s.dark} fontWeight="700">BAR</text>
      {/* PID display */}
      <rect x="322" y="158" width="96" height="46" rx="8" fill="#0f0c08" stroke={s.metal} strokeWidth="1.5" />
      <text x="370" y="189" textAnchor="middle" fontSize="22" fontWeight="700" fill="#eab308" fontFamily="monospace">93.5°</text>
      {/* brand */}
      <text x="280" y="256" textAnchor="middle" fontSize="26" fontWeight="600" letterSpacing="8" fill={s.ink} fontFamily="Fraunces, Georgia, serif">AURA</text>
      {/* power button */}
      <circle cx="420" cy="248" r="9" fill={s.dark} stroke={s.metal} strokeWidth="1.5" />
      <circle cx="420" cy="248" r="3.5" fill={s.metal} />
      {/* group head + portafilter */}
      <rect x="232" y="272" width="96" height="24" rx="6" fill={s.dark} />
      <rect x="328" y="280" width="104" height="10" rx="5" fill={s.dark} transform="rotate(8 328 285)" />
      <rect x="252" y="296" width="8" height="16" fill={s.dark} />
      <rect x="300" y="296" width="8" height="16" fill={s.dark} />
      {/* steam above the cup */}
      <g stroke="#faf5e9" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8">
        <path className="steam" d="M262 318 q6 -12 0 -22 q-6 -10 0 -20" />
        <path className="steam steam-delay-1" d="M280 318 q-6 -12 0 -22 q6 -10 0 -20" />
        <path className="steam steam-delay-2" d="M298 318 q6 -12 0 -22 q-6 -10 0 -20" />
      </g>
      {/* cup */}
      <path d="M238 322 L322 322 L312 378 L248 378 Z" fill={s.cup} stroke={s.dark} strokeWidth="2" />
      <ellipse cx="280" cy="324" rx="36" ry="5" fill="#2e1503" />
      <path d="M322 336 q22 4 0 26" fill="none" stroke={s.dark} strokeWidth="3" />
      {/* saucer */}
      <rect x="222" y="378" width="116" height="8" rx="4" fill={s.metal} />
      {/* drip tray */}
      <rect x="112" y="392" width="336" height="8" rx="4" fill={s.dark} opacity="0.85" />
      {/* steam wand */}
      <line x1="470" y1="190" x2="506" y2="300" stroke={s.dark} strokeWidth="10" strokeLinecap="round" />
      <circle cx="506" cy="302" r="7" fill={s.metal} />
      {/* milk jug */}
      <path d="M484 330 L530 330 L524 384 L490 384 Z" fill={s.metal} opacity="0.9" />
      <path d="M530 342 q16 4 0 22" fill="none" stroke={s.metal} strokeWidth="3" />
      {/* feet */}
      <rect x="130" y="400" width="20" height="12" rx="3" fill={s.dark} />
      <rect x="410" y="400" width="20" height="12" rx="3" fill={s.dark} />
      {/* active-part highlight */}
      {activePart === 'pump' && (
        <circle cx="172" cy="182" r="44" fill="rgba(234,179,8,0.12)" stroke="#eab308" strokeWidth="2.5" className="glow-pulse" />
      )}
      {activePart === 'grinder' && (
        <rect x="138" y="44" width="88" height="78" rx="12" fill="rgba(234,179,8,0.12)" stroke="#eab308" strokeWidth="2.5" className="glow-pulse" />
      )}
      {activePart === 'pid' && (
        <rect x="314" y="150" width="112" height="62" rx="10" fill="rgba(234,179,8,0.12)" stroke="#eab308" strokeWidth="2.5" className="glow-pulse" />
      )}
      {activePart === 'wand' && (
        <ellipse cx="493" cy="252" rx="30" ry="62" fill="rgba(234,179,8,0.12)" stroke="#eab308" strokeWidth="2.5" className="glow-pulse" transform="rotate(12 493 252)" />
      )}
    </svg>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [color, setColor] = useState<ColorId>('onyx')
  const [activePart, setActivePart] = useState<PartId>('pump')
  const [selectedModel, setSelectedModel] = useState<ModelId>('pro')
  const [qty, setQty] = useState(1)
  const [addedFlash, setAddedFlash] = useState(false)
  const [cart, setCart] = useState<CartItem[]>(loadCart)
  const [cartOpen, setCartOpen] = useState(false)
  const [order, setOrder] = useState<{ number: string; total: number } | null>(null)
  const [bean, setBean] = useState<BeanId>('ethiopia')
  const [strength, setStrength] = useState<Strength>('balanced')
  const [stage, setStage] = useState<BrewStage>('idle')
  const [elapsedMs, setElapsedMs] = useState(0)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('coffee-maker-site-lang', lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem('coffee-maker-site-cart', JSON.stringify(cart))
    } catch {
      // storage unavailable
    }
  }, [cart])

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current)
    },
    [],
  )

  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const subtotal = cart.reduce((s, i) => s + (MODELS.find((m) => m.id === i.model)?.price ?? 0) * i.qty, 0)
  const currentModel = MODELS.find((m) => m.id === selectedModel) ?? MODELS[1]

  const toggleLang = () => setLang((l) => (l === 'en' ? 'ar' : 'en'))

  const addToCart = (model: ModelId, n: number) => {
    setCart((prev) => {
      const found = prev.find((i) => i.model === model)
      if (found) return prev.map((i) => (i.model === model ? { ...i, qty: i.qty + n } : i))
      return [...prev, { model, qty: n }]
    })
    setAddedFlash(true)
    window.setTimeout(() => setAddedFlash(false), 1800)
  }

  const setQtyFor = (model: ModelId, n: number) => {
    setCart((prev) =>
      n <= 0 ? prev.filter((i) => i.model !== model) : prev.map((i) => (i.model === model ? { ...i, qty: n } : i)),
    )
  }

  const checkout = () => {
    const number = `AUR-${Date.now().toString().slice(-6)}`
    setOrder({ number, total: subtotal })
    setCart([])
  }

  const totalMs = STAGE_MS[strength].grind + STAGE_MS[strength].tamp + STAGE_MS[strength].extract
  const progress = stage === 'idle' ? 0 : stage === 'done' ? 100 : Math.min(100, Math.round((elapsedMs / totalMs) * 100))
  const cupFill =
    stage === 'extract'
      ? Math.round(((elapsedMs - STAGE_MS[strength].grind - STAGE_MS[strength].tamp) / STAGE_MS[strength].extract) * 100)
      : stage === 'done'
        ? 100
        : 0

  const startBrew = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current)
    setStage('grind')
    setElapsedMs(0)
    const started = Date.now()
    timerRef.current = window.setInterval(() => {
      const e = Date.now() - started
      setElapsedMs(e)
      if (e < STAGE_MS[strength].grind) setStage('grind')
      else if (e < STAGE_MS[strength].grind + STAGE_MS[strength].tamp) setStage('tamp')
      else if (e < totalMs) setStage('extract')
      else {
        if (timerRef.current !== null) window.clearInterval(timerRef.current)
        timerRef.current = null
        setStage('done')
      }
    }, 100)
  }

  const taste = {
    acidity: clamp(BEAN_BASE[bean].acidity + STRENGTH_MOD[strength].acidity),
    body: clamp(BEAN_BASE[bean].body + STRENGTH_MOD[strength].body),
    sweetness: clamp(BEAN_BASE[bean].sweetness + STRENGTH_MOD[strength].sweetness),
  }
  const brewing = stage === 'grind' || stage === 'tamp' || stage === 'extract'

  const stageLabel =
    stage === 'grind' ? t('brewLab.stageGrind') : stage === 'tamp' ? t('brewLab.stageTamp') : t('brewLab.stageExtract')

  return (
    <div className="min-h-screen bg-[#0f0c08] text-[#faf5e9]">
      {/* ---------- Header ---------- */}
      <header className="sticky top-0 z-40 border-b border-[#d4a017]/20 bg-[#0f0c08]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d4a017] text-[#0f0c08]">
              <Coffee size={20} weight="fill" />
            </span>
            <span className="font-display text-xl font-semibold tracking-wide">
              AURA <span className="text-[#eab308]">Brew</span>
            </span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
            <a href="#machine" className="hover:text-[#eab308]">{t('nav.machine')}</a>
            <a href="#features" className="hover:text-[#eab308]">{t('nav.features')}</a>
            <a href="#models" className="hover:text-[#eab308]">{t('nav.models')}</a>
            <a href="#brewlab" className="hover:text-[#eab308]">{t('nav.brewLab')}</a>
            <a href="#buy" className="hover:text-[#eab308]">{t('nav.buy')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleLang}
              className="flex items-center gap-1.5 rounded-full border border-[#d4a017]/40 px-3 py-1.5 text-sm font-bold hover:bg-[#d4a017]/10"
            >
              <Globe size={16} />
              {lang === 'en' ? 'عربي' : 'EN'}
            </button>
            <button
              onClick={() => {
                setOrder(null)
                setCartOpen(true)
              }}
              className="relative flex items-center gap-1.5 rounded-full bg-[#d4a017] px-3.5 py-1.5 text-sm font-bold text-[#0f0c08] hover:bg-[#eab308]"
              aria-label={t('nav.cart')}
            >
              <ShoppingBag size={17} weight="fill" />
              <span className="hidden sm:inline">{t('nav.cart')}</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -end-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#faf5e9] text-xs font-extrabold text-[#0f0c08]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ---------- Hero / Machine ---------- */}
      <section id="top" className="mx-auto max-w-6xl px-4 pt-10 pb-6 md:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="fade-in-up">
            <span className="inline-block rounded-full border border-[#d4a017]/50 bg-[#d4a017]/10 px-3 py-1 text-xs font-bold tracking-wide text-[#eab308]">
              {t('hero.badge')}
            </span>
            <h1 className="font-display mt-4 text-5xl leading-[1.05] font-semibold md:text-6xl">
              {t('hero.titleA')} <span className="text-[#eab308] italic">{t('hero.titleB')}</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#faf5e9]/75">{t('hero.sub')}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#machine"
                className="flex items-center gap-2 rounded-full bg-[#d4a017] px-5 py-3 text-sm font-bold text-[#0f0c08] hover:bg-[#eab308]"
              >
                {t('hero.ctaMachine')} <ArrowRight size={16} />
              </a>
              <a
                href="#brewlab"
                className="flex items-center gap-2 rounded-full border border-[#d4a017]/60 px-5 py-3 text-sm font-bold hover:bg-[#d4a017]/10"
              >
                <CoffeeBean size={16} /> {t('hero.ctaBrew')}
              </a>
            </div>
            <div className="mt-8 grid max-w-md grid-cols-3 gap-4">
              {[
                { v: t('hero.stat1v'), l: t('hero.stat1l') },
                { v: t('hero.stat2v'), l: t('hero.stat2l') },
                { v: t('hero.stat3v'), l: t('hero.stat3l') },
              ].map((s) => (
                <div key={s.l} className="rounded-2xl border border-[#d4a017]/20 bg-[#1a140e] p-3 text-center">
                  <div className="font-display text-xl font-semibold text-[#eab308]">{s.v}</div>
                  <div className="mt-1 text-[11px] font-semibold text-[#faf5e9]/60">{s.l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Machine visual + hotspots */}
          <div id="machine" className="scroll-mt-24">
            <div className="relative rounded-3xl border border-[#d4a017]/25 bg-[#1a140e] p-4 shadow-[0_0_60px_rgba(212,160,23,0.12)]">
              <MachineSVG color={color} activePart={activePart} />
              {PART_IDS.map((p) => (
                <button
                  key={p}
                  onClick={() => setActivePart(p)}
                  style={{ left: HOTSPOT_POS[p].left, top: HOTSPOT_POS[p].top }}
                  className={`absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 font-extrabold transition ${
                    activePart === p
                      ? 'border-[#eab308] bg-[#eab308] text-[#0f0c08] shadow-[0_0_0_6px_rgba(234,179,8,0.25)]'
                      : 'border-[#eab308] bg-[#0f0c08]/80 text-[#eab308] hover:bg-[#eab308] hover:text-[#0f0c08]'
                  }`}
                  aria-label={t(`hotspots.${p}.name`)}
                >
                  <span className="text-sm leading-none">+</span>
                </button>
              ))}
              <p className="pb-1 text-center text-xs font-semibold text-[#faf5e9]/50">{t('hero.machineNote')}</p>
            </div>

            {/* color selector */}
            <div className="mt-4 flex items-center justify-center gap-3">
              <span className="text-sm font-bold text-[#faf5e9]/70">{t('colors.label')}:</span>
              {COLOR_IDS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-bold ${
                    color === c ? 'border-[#eab308] bg-[#d4a017]/15 text-[#eab308]' : 'border-[#d4a017]/30 text-[#faf5e9]/75 hover:border-[#eab308]'
                  }`}
                >
                  <span
                    className="h-4 w-4 rounded-full border border-white/30"
                    style={{ background: c === 'onyx' ? '#241c14' : c === 'cream' ? '#ece0c6' : '#b87333' }}
                  />
                  {t(`colors.${c}`)}
                </button>
              ))}
            </div>

            {/* hotspot spec panel */}
            <div className="mt-4 rounded-2xl border border-[#d4a017]/25 bg-[#1a140e] p-5 fade-in-up" key={activePart}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-xl font-semibold text-[#eab308]">{t(`hotspots.${activePart}.name`)}</h3>
                <span className="rounded-full bg-[#d4a017]/15 px-3 py-1 text-xs font-bold text-[#eab308]">
                  {t(`hotspots.${activePart}.spec`)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#faf5e9]/75">{t(`hotspots.${activePart}.desc`)}</p>
              <p className="mt-3 text-xs font-semibold text-[#faf5e9]/40">{t('hotspots.hint')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12">
        <h2 className="font-display text-center text-3xl font-semibold md:text-4xl">{t('features.title')}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-[#faf5e9]/70">{t('features.sub')}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_ICONS.map(({ key, icon: FIcon }) => (
            <div key={key} className="rounded-2xl border border-[#d4a017]/20 bg-[#1a140e] p-5 hover:border-[#d4a017]/50">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#d4a017]/15 text-[#eab308]">
                <FIcon size={24} />
              </span>
              <h3 className="mt-3 text-lg font-bold">{t(`features.${key}.title`)}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#faf5e9]/70">{t(`features.${key}.desc`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Models ---------- */}
      <section id="models" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12">
        <h2 className="font-display text-center text-3xl font-semibold md:text-4xl">{t('models.title')}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-[#faf5e9]/70">{t('models.sub')}</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {MODELS.map((m) => {
            const selected = selectedModel === m.id
            return (
              <article
                key={m.id}
                className={`relative flex flex-col rounded-3xl border p-6 ${
                  selected ? 'border-[#eab308] bg-[#241a0d] shadow-[0_0_40px_rgba(212,160,23,0.18)]' : 'border-[#d4a017]/20 bg-[#1a140e]'
                }`}
              >
                {m.popular && (
                  <span className="absolute -top-3 start-6 rounded-full bg-[#eab308] px-3 py-1 text-xs font-extrabold text-[#0f0c08]">
                    {t('models.best')}
                  </span>
                )}
                <h3 className="font-display text-2xl font-semibold">{t(`models.${m.id}.name`)}</h3>
                <p className="mt-1 text-sm text-[#faf5e9]/65">{t(`models.${m.id}.tagline`)}</p>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-semibold text-[#eab308]">${m.price}</span>
                </div>
                <dl className="mt-5 flex-1 space-y-2.5 border-t border-[#d4a017]/15 pt-4 text-sm">
                  {(['pressure', 'grinder', 'boiler', 'milk', 'warranty'] as const).map((spec) => (
                    <div key={spec} className="flex justify-between gap-3">
                      <dt className="text-[#faf5e9]/55">{t(`models.specs.${spec}`)}</dt>
                      <dd className="text-end font-semibold">{t(`models.${m.id}.${spec}`)}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  onClick={() => setSelectedModel(m.id)}
                  className={`mt-6 flex items-center justify-center gap-2 rounded-full py-3 text-sm font-bold ${
                    selected ? 'bg-[#eab308] text-[#0f0c08]' : 'border border-[#d4a017]/60 hover:bg-[#d4a017]/10'
                  }`}
                >
                  {selected && <Check size={16} weight="bold" />}
                  {selected ? t('models.selected') : t('models.select')}
                </button>
              </article>
            )
          })}
        </div>
      </section>

      {/* ---------- Brew Lab ---------- */}
      <section id="brewlab" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12">
        <div className="rounded-3xl border border-[#d4a017]/25 bg-[#1a140e] p-6 md:p-8">
          <h2 className="font-display text-center text-3xl font-semibold md:text-4xl">{t('brewLab.title')}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-[#faf5e9]/70">{t('brewLab.sub')}</p>

          <div className="mx-auto mt-8 grid max-w-4xl gap-8 lg:grid-cols-2">
            <div>
              <p className="text-sm font-bold text-[#faf5e9]/80">{t('brewLab.beansLabel')}</p>
              <div className="mt-2 space-y-2">
                {BEAN_IDS.map((b) => (
                  <button
                    key={b}
                    onClick={() => setBean(b)}
                    className={`w-full rounded-2xl border p-3.5 text-start ${
                      bean === b ? 'border-[#eab308] bg-[#d4a017]/10' : 'border-[#d4a017]/20 hover:border-[#d4a017]/50'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-bold">{t(`brewLab.beans.${b}.name`)}</span>
                      <span className="text-xs text-[#faf5e9]/55">{t(`brewLab.beans.${b}.origin`)}</span>
                    </span>
                    <span className="mt-1 block text-xs text-[#eab308]/90">{t(`brewLab.beans.${b}.notes`)}</span>
                  </button>
                ))}
              </div>

              <p className="mt-5 text-sm font-bold text-[#faf5e9]/80">{t('brewLab.strengthLabel')}</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {STRENGTHS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setStrength(s)}
                    className={`rounded-full py-2.5 text-sm font-bold ${
                      strength === s ? 'bg-[#eab308] text-[#0f0c08]' : 'border border-[#d4a017]/40 hover:bg-[#d4a017]/10'
                    }`}
                  >
                    {t(`brewLab.${s}`)}
                  </button>
                ))}
              </div>

              <button
                onClick={startBrew}
                disabled={brewing}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#d4a017] py-3.5 text-sm font-bold text-[#0f0c08] hover:bg-[#eab308] disabled:opacity-50"
              >
                <CoffeeBean size={18} weight="fill" />
                {brewing ? t('brewLab.brewing') : t('brewLab.brew')}
              </button>
              <p className="mt-3 text-center text-xs text-[#faf5e9]/45">{t('brewLab.demoNote')}</p>
            </div>

            {/* brew visual + result */}
            <div className="rounded-2xl border border-[#d4a017]/20 bg-[#0f0c08] p-5">
              {stage === 'idle' && (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
                  <Coffee size={48} className="text-[#d4a017]/50" />
                  <p className="mt-3 max-w-xs text-sm text-[#faf5e9]/60">{t('brewLab.sub')}</p>
                </div>
              )}
              {brewing && (
                <div className="fade-in-up">
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span className="text-[#eab308]">{stageLabel}</span>
                    <span className="text-[#faf5e9]/60">{(elapsedMs / 1000).toFixed(1)}s · {progress}%</span>
                  </div>
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#d4a017]/15">
                    <div className="h-full rounded-full bg-[#eab308] transition-[width] duration-100" style={{ width: `${progress}%` }} />
                  </div>
                  {/* cup filling */}
                  <div className="relative mx-auto mt-8 h-44 w-40">
                    {stage === 'extract' && (
                      <div className="pour-stream absolute start-1/2 top-0 h-24 w-1.5 -translate-x-1/2 rounded bg-[#3a2210]" />
                    )}
                    <div className="absolute inset-x-4 bottom-0 h-36 overflow-hidden rounded-b-[2rem] border-2 border-[#d4a017]/50 bg-[#1a140e]">
                      <div
                        className="absolute inset-x-0 bottom-0 bg-[#2e1503] transition-[height] duration-200"
                        style={{ height: `${cupFill}%` }}
                      />
                      <div className="absolute inset-x-0 top-0 h-3 bg-[#eab308]/30" />
                    </div>
                    <div className="absolute -bottom-1 inset-x-0 h-2 rounded-full bg-[#d4a017]/40" />
                  </div>
                  <p className="mt-4 text-center text-xs text-[#faf5e9]/55">
                    {t(`brewLab.beans.${bean}.name`)} · {t(`brewLab.${strength}`)}
                  </p>
                </div>
              )}
              {stage === 'done' && (
                <div className="fade-in-up">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={22} className="text-[#eab308]" weight="fill" />
                    <h3 className="font-display text-xl font-semibold">{t('brewLab.resultTitle')}</h3>
                  </div>
                  <p className="mt-2 text-sm text-[#faf5e9]/75">
                    {t(`brewLab.beans.${bean}.name`)} · {t(`brewLab.${strength}`)}
                  </p>
                  <p className="mt-3 text-sm">
                    <span className="font-bold text-[#eab308]">{t('brewLab.notesLabel')}: </span>
                    {t(`brewLab.beans.${bean}.notes`)}
                  </p>
                  <div className="mt-4 space-y-3">
                    {(
                      [
                        ['acidity', taste.acidity],
                        ['body', taste.body],
                        ['sweetness', taste.sweetness],
                      ] as const
                    ).map(([key, val]) => (
                      <div key={key}>
                        <div className="flex justify-between text-xs font-bold">
                          <span>{t(`brewLab.${key}`)}</span>
                          <span className="text-[#eab308]">{val}/100</span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#d4a017]/15">
                          <div className="h-full rounded-full bg-[#eab308]" style={{ width: `${val}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setStage('idle')}
                    className="mt-5 w-full rounded-full border border-[#d4a017]/60 py-2.5 text-sm font-bold hover:bg-[#d4a017]/10"
                  >
                    {t('brewLab.brewAgain')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Buy ---------- */}
      <section id="buy" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12">
        <h2 className="font-display text-center text-3xl font-semibold md:text-4xl">{t('buy.title')}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-[#faf5e9]/70">{t('buy.sub')}</p>
        <div className="mx-auto mt-8 grid max-w-3xl items-center gap-6 rounded-3xl border border-[#d4a017]/25 bg-[#1a140e] p-6 md:grid-cols-2 md:p-8">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#eab308] uppercase">{t(`colors.${color}`)}</p>
            <h3 className="font-display mt-1 text-3xl font-semibold">{t(`models.${selectedModel}.name`)}</h3>
            <p className="mt-1 text-sm text-[#faf5e9]/65">{t(`models.${selectedModel}.tagline`)}</p>
            <p className="font-display mt-4 text-4xl font-semibold text-[#eab308]">${currentModel.price}</p>
            <p className="mt-2 text-xs text-[#faf5e9]/55">{t('buy.shipping')}</p>
            <p className="mt-1 text-xs text-[#faf5e9]/55">{t('buy.warrantyNote')}</p>
          </div>
          <div>
            <p className="text-sm font-bold">{t('buy.qty')}</p>
            <div className="mt-2 flex items-center gap-3">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4a017]/50 hover:bg-[#d4a017]/10"
                aria-label="Decrease quantity"
              >
                <Minus size={16} weight="bold" />
              </button>
              <span className="w-8 text-center text-xl font-extrabold">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(9, q + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4a017]/50 hover:bg-[#d4a017]/10"
                aria-label="Increase quantity"
              >
                <Plus size={16} weight="bold" />
              </button>
              <span className="text-sm font-bold text-[#faf5e9]/70">= ${currentModel.price * qty}</span>
            </div>
            <button
              onClick={() => addToCart(selectedModel, qty)}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#d4a017] py-3.5 text-sm font-bold text-[#0f0c08] hover:bg-[#eab308]"
            >
              {addedFlash ? <Check size={18} weight="bold" /> : <ShoppingBag size={18} weight="fill" />}
              {addedFlash ? t('buy.added') : t('buy.add')}
            </button>
            <p className="mt-4 text-sm">
              <span className="font-bold text-[#eab308]">{t('buy.includes')}: </span>
              <span className="text-[#faf5e9]/70">{t('buy.includesText')}</span>
            </p>
          </div>
        </div>
      </section>

      {/* ---------- Reviews ---------- */}
      <section id="reviews" className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="font-display text-center text-3xl font-semibold md:text-4xl">{t('reviews.title')}</h2>
        <p className="mt-3 text-center text-[#faf5e9]/70">{t('reviews.sub')}</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {(['r1', 'r2', 'r3'] as const).map((r) => (
            <figure key={r} className="rounded-2xl border border-[#d4a017]/20 bg-[#1a140e] p-5">
              <div className="flex gap-0.5 text-[#eab308]">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} size={16} weight="fill" />
                ))}
              </div>
              <blockquote className="mt-3 text-sm leading-relaxed text-[#faf5e9]/80">{t(`reviews.${r}.text`)}</blockquote>
              <figcaption className="mt-4">
                <span className="block font-bold">{t(`reviews.${r}.name`)}</span>
                <span className="text-xs text-[#faf5e9]/55">{t(`reviews.${r}.role`)}</span>
                <span className="mt-2 block text-[11px] font-bold text-[#eab308]/80">{t('reviews.verified')}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-[#d4a017]/20 bg-[#0d0a06]">
        <div className="mx-auto max-w-6xl px-4 py-10 text-center">
          <p className="font-display text-xl font-semibold">
            AURA <span className="text-[#eab308]">Brew</span>
          </p>
          <p className="mt-2 text-sm text-[#faf5e9]/65">{t('footer.tagline')}</p>
          <p className="mx-auto mt-4 max-w-2xl text-xs leading-relaxed text-[#faf5e9]/45">{t('footer.demo')}</p>
          <p className="mt-2 text-xs text-[#faf5e9]/45">{t('footer.rights')}</p>
          <p className="mt-2 text-xs text-[#faf5e9]/35">{t('footer.madeNote')}</p>
        </div>
      </footer>

      {/* ---------- Cart drawer ---------- */}
      {cartOpen && (
        <div className="fixed inset-0 z-50">
          <button
            className="absolute inset-0 bg-black/70"
            onClick={() => setCartOpen(false)}
            aria-label={t('cart.close')}
          />
          <aside className="drawer-in absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-[#1a140e] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#d4a017]/20 p-5">
              <h2 className="font-display text-2xl font-semibold">{order ? t('cart.orderTitle') : t('cart.title')}</h2>
              <button
                onClick={() => setCartOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#d4a017]/10"
                aria-label={t('cart.close')}
              >
                <X size={20} />
              </button>
            </div>

            {order ? (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                <CheckCircle size={56} className="text-[#eab308]" weight="fill" />
                <p className="mt-4 text-lg font-bold">{t('cart.orderThanks')}</p>
                <p className="mt-3 rounded-full bg-[#d4a017]/15 px-4 py-2 text-sm font-bold text-[#eab308]">
                  {t('cart.orderNumber')}: {order.number}
                </p>
                <p className="mt-2 text-sm text-[#faf5e9]/60">
                  ${order.total} · {t('cart.orderHint')}
                </p>
                <button
                  onClick={() => {
                    setOrder(null)
                    setCartOpen(false)
                  }}
                  className="mt-6 rounded-full bg-[#d4a017] px-6 py-3 text-sm font-bold text-[#0f0c08] hover:bg-[#eab308]"
                >
                  {t('cart.continue')}
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                <ShoppingBag size={48} className="text-[#d4a017]/40" />
                <p className="mt-4 font-bold">{t('cart.empty')}</p>
                <p className="mt-1 text-sm text-[#faf5e9]/60">{t('cart.emptyHint')}</p>
                <button
                  onClick={() => setCartOpen(false)}
                  className="mt-6 rounded-full bg-[#d4a017] px-6 py-3 text-sm font-bold text-[#0f0c08] hover:bg-[#eab308]"
                >
                  {t('cart.continue')}
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto p-5">
                  {cart.map((item) => {
                    const model = MODELS.find((m) => m.id === item.model)
                    if (!model) return null
                    return (
                      <div key={item.model} className="flex items-center gap-3 rounded-2xl border border-[#d4a017]/20 bg-[#0f0c08] p-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#d4a017]/15 text-[#eab308]">
                          <Coffee size={22} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold">{t(`models.${item.model}.name`)}</p>
                          <p className="text-xs text-[#faf5e9]/55">${model.price} {t('cart.each')}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setQtyFor(item.model, item.qty - 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#d4a017]/40 hover:bg-[#d4a017]/10"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={13} weight="bold" />
                          </button>
                          <span className="w-6 text-center text-sm font-extrabold">{item.qty}</span>
                          <button
                            onClick={() => setQtyFor(item.model, item.qty + 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#d4a017]/40 hover:bg-[#d4a017]/10"
                            aria-label="Increase quantity"
                          >
                            <Plus size={13} weight="bold" />
                          </button>
                        </div>
                        <span className="w-16 text-end text-sm font-extrabold text-[#eab308]">${model.price * item.qty}</span>
                        <button
                          onClick={() => setQtyFor(item.model, 0)}
                          className="text-[#faf5e9]/50 hover:text-red-400"
                          aria-label={t('cart.remove')}
                        >
                          <Trash size={17} />
                        </button>
                      </div>
                    )
                  })}
                </div>
                <div className="border-t border-[#d4a017]/20 p-5">
                  <div className="flex justify-between text-lg font-bold">
                    <span>{t('cart.subtotal')}</span>
                    <span className="text-[#eab308]">${subtotal}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#faf5e9]/50">{t('cart.demoNote')}</p>
                  <button
                    onClick={checkout}
                    className="mt-4 w-full rounded-full bg-[#d4a017] py-3.5 text-sm font-bold text-[#0f0c08] hover:bg-[#eab308]"
                  >
                    {t('cart.checkout')}
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
