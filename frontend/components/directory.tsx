// 'use client';
// import Link from 'next/link';
// import {ArrowUpRight, UserRound, CarFront, Store, Check} from 'lucide-react';
// import {useStore} from './store';
// import {Breadcrumb} from './listing';
// import {CarGrid} from './vehicles';
// const people=[{id:'alex-morgan',name:'Alex Morgan',dealer:'Morgan Auto',city:'Demo showroom 01'},{id:'sarah-wilson',name:'Sarah Wilson',dealer:'Wilson Motors',city:'Demo showroom 02'},{id:'chris-parker',name:'Chris Parker',dealer:'Parker Automotive',city:'Demo showroom 03'}];
// export function Directory({agent=false,id}:{agent?:boolean;id?:string}){const {inventory}=useStore();const path=agent?'/agents':'/dealers';const label=agent?'Sale agents':'Dealer listing';const person=people.find(p=>p.id===id);if(id&&!person)return <div className="container page empty"><h1>Profile not found</h1><Link href={path} className="btn primary">Browse profiles</Link></div>;return <div className="container page"><Breadcrumb title={person?(agent?person.name:person.dealer):label}/><h1>{person?(agent?person.name:person.dealer):label}</h1><p>Explore the demonstration marketplace and its sample seller profiles.</p>{person?<><div className="directory-profile detail-box"><div className="profile-icon">{agent?<UserRound size={52}/>:<Store size={52}/>}</div><div><h2>{agent?person.name:person.dealer}</h2><p>{person.city} · {person.name}</p><Link href={'/contact?subject='+encodeURIComponent('Enquiry for '+person.name)} className="btn primary">Contact <ArrowUpRight size={17}/></Link></div></div><h2 className="related-title">Available sample vehicles</h2><CarGrid cars={inventory.filter(c=>c.dealer===person.name)}/></>:<div className="directory-grid">{people.map(p=><article className="detail-box directory-card" key={p.id}><div className="profile-icon">{agent?<UserRound size={42}/>:<Store size={42}/>}</div><h2>{agent?p.name:p.dealer}</h2><p>{p.city}</p><p><CarFront size={17}/> {inventory.filter(c=>c.dealer===p.name).length} sample cars</p><Link className="btn outline" href={path+'/'+p.id}>View profile <ArrowUpRight size={17}/></Link></article>)}</div>}</div>}
// export function Pricing(){return <div className="container page"><Breadcrumb title="Pricing"/><div className="center pricing-heading"><h1>Choose your listing plan</h1><p>Sample pricing for the marketplace. No payment will be collected.</p></div><div className="directory-grid">{[{title:'Basic',price:'$0',items:['1 active listing','Standard search placement','Listing management']},{title:'Professional',price:'$29',items:['10 active listings','Featured listing options','Dealer profile']},{title:'Dealer',price:'$79',items:['50 active listings','Dealer dashboard','Priority placement options']}].map((plan,i)=><article className={'detail-box pricing-card '+(i===1?'featured-plan':'')} key={plan.title}><h2>{plan.title}</h2><div className="plan-price">{plan.price}<small> / month</small></div>{plan.items.map(v=><p key={v}><Check size={18}/> {v}</p>)}<Link className={'btn '+(i===1?'primary':'outline')} href={'/contact?subject='+encodeURIComponent(plan.title+' plan enquiry')}>Enquire about plan</Link></article>)}</div></div>}


'use client';
import Link from 'next/link';
import {ArrowUpRight, UserRound, CarFront, Store, Check} from 'lucide-react';
import {useStore} from './store';
import {Breadcrumb} from './listing';
import {CarGrid} from './vehicles';
const people=[{id:'alex-morgan',name:'Alex Morgan',dealer:'Morgan Auto',city:'Demo showroom 01'},{id:'sarah-wilson',name:'Sarah Wilson',dealer:'Wilson Motors',city:'Demo showroom 02'},{id:'chris-parker',name:'Chris Parker',dealer:'Parker Automotive',city:'Demo showroom 03'}];
export function Directory({agent=false,id}:{agent?:boolean;id?:string}){const {inventory}=useStore();const path=agent?'/agents':'/dealers';const label=agent?'Sale agents':'Dealer listing';const person=people.find(p=>p.id===id);if(id&&!person)return <div className="container page empty">
    <h1>Profile not found</h1>
    <Link href={path} className="btn primary">Browse profiles</Link>
</div>;return <div className="container page">
    <Breadcrumb title={person?(agent?person.name:person.dealer):label} />
    <h1>{person?(agent?person.name:person.dealer):label}</h1>
    <p>Explore the demonstration marketplace and its sample seller profiles.</p>{person?<>
        <div className="directory-profile detail-box">
            <div className="profile-icon">{agent?
                <UserRound size={52} />:
                <Store size={52} />}
            </div>
            <div>
                <h2>{agent?person.name:person.dealer}</h2>
                <p>{person.city} · {person.name}</p>
                <Link href={'/contact?subject='+encodeURIComponent(' Enquiry for '+person.name)} className="btn primary">Contact <ArrowUpRight size={17}/></Link></div></div><h2 className="related-title">Available sample vehicles</h2><CarGrid cars={inventory.filter(c=>c.dealer===person.name)}/></>:<div className="directory-grid">{people.map(p=><article className="detail-box directory-card" key={p.id}><div className="profile-icon">{agent?<UserRound size={42}/>:<Store size={42}/>}</div><h2>{agent?p.name:p.dealer}</h2><p>{p.city}</p><p><CarFront size={17}/> {inventory.filter(c=>c.dealer===p.name).length} sample cars</p><Link className="btn outline" href={path+' /'+p.id}>View profile
                <ArrowUpRight size={17} />
                </Link>
                </article>)}
            </div>}
        </div>}
        export function Pricing(){return <div className="container page">
            <Breadcrumb title="Pricing" />
            <div className="center pricing-heading">
                <h1>Choose your listing plan</h1>
                <p>Sample pricing for the marketplace. No payment will be collected.</p>
            </div>
            <div className="directory-grid">{[{title:'Basic',price:'$0',items:['1 active listing','Standard search placement','Listing management']},{title:'Professional',price:'$29',items:['10 active listings','Featured listing options','Dealer profile']},{title:'Dealer',price:'$79',items:['50 active listings','Dealer dashboard','Priority placement options']}].map((plan,i)=><article className={'detail-box pricing-card '+(i===1?' featured-plan':'')} key={plan.title}>
                    <h2>{plan.title}</h2>
                    <div className="plan-price">{plan.price}<small> / month</small></div>{plan.items.map(v=><p key={v}>
                        <Check size={18} /> {v}
                    </p>)}
                    <Link className={'btn '+(i===1?' primary':'outline')} href={'/contact?subject='+encodeURIComponent(plan.title+' plan enquiry')}>Enquire about plan</Link>
                </article>)}</div>
        </div>}
