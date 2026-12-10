import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/components/store';
import { Header, Footer } from '@/components/chrome';
export const metadata: Metadata = {title:{default:'shashraEV | Find your next drive',template:'%s | shashraEV'},description:'Explore new and used vehicles, compare cars and estimate financing.'};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en"><body><StoreProvider><Header/><main>{children}</main><Footer/></StoreProvider></body></html>}
