import { Directory } from '@/components/directory';
export default async function Page({ params }:
    {
        params: Promise<{ id: string }>
    }) {
    const { id } = await params; return
    <Directory id={id} />
}
