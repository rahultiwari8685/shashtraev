import { Suspense } from 'react';
import { Listings } from '@/components/listing';
export default function Page() {
    return <Suspense fallback={
        <div className="container page">Loading cars…</div>}>
        <Listings />
    </Suspense>
}
