'use client';
import Link from 'next/link'; import { useState, useEffect } from 'react'; import { ArrowUpRight, ArrowLeft, ArrowRight, CarFront, Car, ShieldCheck, Wallet, Handshake, Wrench, Search, ChevronRight, UserRound, MapPin, CalendarDays, MessageCircle } from 'lucide-react'; import { photo, bodies, articles, money } from '@/lib/data'; import { useStore } from './store'; import { CarGrid, Photo, SearchPanel, Field } from './vehicles';
export function SectionHead({ title, href = '/listings', children }: { title: string; href?: string; children?: React.ReactNode }) { return <div className="section-head"><h2>{title}</h2>{children}<Link href={href}>View all <ArrowUpRight size={17} /></Link></div> }
export function Hero() { const { inventory } = useStore(); const [index, setIndex] = useState(0); const [paused, setPaused] = useState(false); const [hovered, setHovered] = useState(false); const slides = ['chevrolet-camaro', 'bmw-x1', 'porsche-911'].map(id => inventory.find(c => c.id === id)!); const car = slides[index % slides.length]; useEffect(() => { if (paused || hovered || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; const timer = setInterval(() => setIndex(v => (v + 1) % slides.length), 6500); return () => clearInterval(timer) }, [slides.length, paused, hovered]); return <section className="hero" aria-label="Featured vehicles" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}><Photo key={car.id} src={car.photo} alt={`${car.make} ${car.model} — sample vehicle photograph`} className="hero-image" eager /><div className="hero-overlay" /><div className="container hero-inner"><div className="hero-copy"><div className="hero-kicker"><span /> THE ROAD STARTS HERE</div><h1>{car.year} {car.make}<br />{car.model}</h1><div className="hero-spec"><span>{car.condition} car</span><span>{car.km.toLocaleString()} km</span><span>{money(car.price)}</span></div><Link href={'/listings/' + car.id} className="btn primary"><MessageCircle size={19} /> View vehicle <ArrowUpRight size={17} /></Link><div className="hero-dealer"><span className="avatar"><UserRound size={21} /></span><div>{car.dealer}<small>Featured dealer</small></div></div></div><div className="hero-controls"><button aria-label="Previous slide" onClick={() => setIndex(v => (v + slides.length - 1) % slides.length)}><ArrowLeft /></button><button aria-label="Next slide" onClick={() => setIndex(v => (v + 1) % slides.length)}><ArrowRight /></button></div><div className="hero-dots"><button className="pause-slide" onClick={() => setPaused(v => !v)} aria-label={paused ? "Play slideshow" : "Pause slideshow"}>{paused ? "▶" : "Ⅱ"}</button>{slides.map((c, i) => <button key={c.id} className={i === index ? 'active' : ''} onClick={() => setIndex(i)} aria-label={'Slide ' + (i + 1)} aria-current={i === index} />)}</div></div></section> }
export function LoanCalculator() { const [price, setPrice] = useState(35000); const [down, setDown] = useState(20); const [rate, setRate] = useState(6); const [term, setTerm] = useState(60); const financed = Math.max(0, price * (1 - down / 100)); const r = rate / 1200; const payment = r ? financed * r / (1 - Math.pow(1 + r, -term)) : financed / term; return <section className="loan-section"><div className="container loan-grid"><div><div className="eyebrow">FINANCE YOUR NEXT DRIVE</div><h2>Auto Loan Calculator</h2><p>Estimate your monthly payments before you choose your next vehicle.</p><div className="loan-inputs"><Field label="Total price ($)"><input type="number" min="0" value={price} onChange={e => setPrice(Math.max(0, Number(e.target.value)))} /></Field><Field label="Down payment (%)"><input type="number" min="0" max="100" value={down} onChange={e => setDown(Math.min(100, Math.max(0, Number(e.target.value))))} /></Field><Field label="Interest rate (% APR)"><input type="number" min="0" max="100" step="0.1" value={rate} onChange={e => setRate(Math.min(100, Math.max(0, Number(e.target.value))))} /></Field><Field label="Loan term"><select value={term} onChange={e => setTerm(Number(e.target.value))}>{[12, 24, 36, 48, 60, 72, 84].map(n => <option key={n} value={n}>{n} months</option>)}</select></Field></div><div className="loan-results"><div><small>Down payment</small><b>{money(price - financed)}</b></div><div><small>Amount financed</small><b>{money(financed)}</b></div><div><small>Monthly payment</small><b className="accent">{money(payment)}</b></div></div><Link href="/contact?subject=Financing" className="btn primary">Apply for a loan <ArrowUpRight size={17} /></Link><p className="small muted">Illustrative estimate, excluding fees and taxes.</p></div><Photo src={photo(1)} alt="Sports car" className="loan-image" /></div></section> }
export function BrandGrid() { const { inventory } = useStore(); return <div className="brand-grid">{['BMW', 'Toyota', 'Nissan', 'Ford', 'Porsche', 'Audi', 'Chevrolet', 'Mercedes-Benz'].map((make, i) => <Link className="brand" href={'/listings?make=' + encodeURIComponent(make)} key={make}><span className={'brand-symbol brand-' + i}>{['BMW', 'T', 'N', 'Ford', 'P', '○○○○', 'CHEV', 'MB'][i]}</span><b>{make}</b><small>{inventory.filter(c => c.make === make).length} cars</small></Link>)}</div> }
export function ArticleGrid() { return <div className="article-grid">{articles.map(a => <article className="article" key={a.id}><Link href={'/blog/' + a.id}><Photo src={a.photo} alt="Automotive editorial illustration" /></Link><div><span className="muted small"><CalendarDays size={14} /> Buying guide</span><h3><Link href={'/blog/' + a.id}>{a.title}</Link></h3><p>{a.text.slice(0, 115)}…</p><Link className="text-link" href={'/blog/' + a.id}>Read more <ArrowUpRight size={16} /></Link></div></article>)}</div> }
export default function Home() {
    const { inventory } = useStore();
    const [body, setBody] = useState('All');
    return <>
        <Hero />
        <SearchPanel />
        <section className="container section first-section">
            <SectionHead title="Used Cars By Body Type" />
            <div className="pills">{['All', 'SUV', 'Hatchback', 'Sedan', 'Coupe'].map(b => <button key={b} className={body === b ? 'active' : ''} onClick={() => setBody(b)}>{b}</button>)}
            </div>
            <CarGrid cars={inventory.filter(c => c.condition === 'Used' && (body === 'All' || body === c.body)).slice(0, 8)} />
        </section>
        <section className="container section compact">
            <SectionHead title="What would you like to find?" />
            <BrandGrid /></section><LoanCalculator />
        <section className="container section center">
            <div className="eyebrow">HOW WE CAN HELP</div>
            <h2>Find your dream car, easily and quickly</h2>
            <p className="muted">Explore vehicles from leading brands and make your next move with confidence.</p>
            <div className="service-grid">{[{ icon: Search, title: 'Browse inventory', text: 'Find the right car for your budget and lifestyle.', link: '/listings' }, { icon: Handshake, title: 'Get an offer', text: 'List your vehicle and start your next chapter.', link: '/add-listing' }, { icon: Wallet, title: 'Apply for financing', text: 'Explore your options and plan your purchase.', link: '/contact?subject=Financing' }, { icon: Wrench, title: 'Expert service', text: 'Connect with our team for vehicle assistance.', link: '/contact?subject=Service' }].map(s => <Link className="service" key={s.title} href={s.link}><s.icon size={40} />
                <h3>{s.title}</h3><p>{s.text}</p>
                <span>Learn more <ArrowUpRight size={15} /></span>
            </Link>)}
            </div>
        </section>
        <section className="soft"><div className="container section">
            <SectionHead title="Recommended Used Cars For You" />
            <CarGrid cars={inventory.filter(c => c.condition === 'Used').slice(0, 4)} />
        </div>
        </section>
        <section className="container section">
            <SectionHead title="Search by body" /><div className="body-grid">{bodies.map((b, i) => <Link key={b} href={'/listings?body=' + encodeURIComponent(b)}>
                <Car size={46} strokeWidth={1.2} style={{ transform: i % 2 ? 'scaleX(-1)' : undefined }} /><b>{b}</b>
                <small>{inventory.filter(c => c.body === b).length} cars</small></Link>)}
            </div>
        </section>
        <section className="container section compact">
            <SectionHead title="Car reviews and buying advice" href="/blog" />
            <ArticleGrid /></section><section className="benefits">
            <div className="container benefits-grid">{[{ icon: ShieldCheck, title: 'Shop with confidence', text: 'Transparent vehicle information' }, { icon: CarFront, title: 'A wide selection', text: 'Find a vehicle that fits' }, { icon: MapPin, title: 'Connect with dealers', text: 'Explore your local options' }, { icon: ChevronRight, title: 'Compare easily', text: 'Make an informed choice' }].map(x => <div key={x.title}><x.icon size={35} />
                <span><b>{x.title}</b><small>{x.text}</small></span>
            </div>)}
            </div>
        </section></>
}
