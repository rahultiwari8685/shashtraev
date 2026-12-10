import Link from 'next/link';
import { Breadcrumb } from '@/components/listing';
import { Photo } from '@/components/vehicles';
import { photo } from '@/lib/data';
export default function Page() {
    return <div className="container page">
        <Breadcrumb title="About us" />
        <div className="about-grid">
            <div>
                <div className="eyebrow">ABOUT shashraEV</div>
                <h1>A better way to find your next drive.</h1>
                <p>shashraEV brings vehicle discovery, comparison and financing estimates together in one convenient experience. Explore our demonstration inventory to see how the marketplace works.</p>
                <Link className="btn primary" href="/listings">Explore cars</Link>
            </div>
            <Photo src={photo(3)} alt="Car on the road" />
        </div>
    </div>
}
