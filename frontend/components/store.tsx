'use client';
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {cars,type Car} from '@/lib/data';
type Store={inventory:Car[];saved:string[];
    compare:string[];
    toggleSaved:(id:string)=>void;
    toggleCompare:(id:string)=>void;
    addCar:(car:Car)=>void;removeCar:(id:string)=>void};
const Context=createContext<Store|null>(null);
export function StoreProvider({children}:{children:ReactNode})
{const [saved,setSaved]=useState<string[]>([]);
    const [compare,setCompare]=useState<string[]>([]);
    const [custom,setCustom]=useState<Car[]>([]);
    const [ready,setReady]=useState(false);
useEffect(()=>{try{setSaved(JSON.parse(localStorage.getItem('ad-saved')||'[]'));
    setCompare(JSON.parse(localStorage.getItem('ad-compare')||'[]'));
    setCustom(JSON.parse(localStorage.getItem('ad-custom')||'[]'));
}
catch{}setReady(true)},[]);

useEffect(()=>{
    if(ready){try{localStorage.setItem('ad-saved',JSON.stringify(saved));
        localStorage.setItem('ad-compare',JSON.stringify(compare));
        localStorage.setItem('ad-custom',JSON.stringify(custom));
    }
    catch{}}},[ready,saved,compare,custom]);

const toggle=(values:string[],id:string)=>values.includes(id)?values.filter(x=>x!==id):[...values,id];
return <Context.Provider value={{inventory:[...custom,...cars],saved,compare,toggleSaved:id=>setSaved(v=>toggle(v,id)),toggleCompare:id=>setCompare(v=>v.includes(id)?v.filter(x=>x!==id):v.length<3?[...v,id]:v),addCar:car=>setCustom(v=>[car,...v]),removeCar:id=>{setCustom(v=>v.filter(c=>c.id!==id));setSaved(v=>v.filter(x=>x!==id));setCompare(v=>v.filter(x=>x!==id))}}}>
    {children}
    </Context.Provider>
    }
export function useStore(){
    const value=useContext(Context);
    if(!value)throw Error('Missing store');
    return value
}
