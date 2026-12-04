import { requireProfile } from '@/lib/require-profile';
export default async function Layout({ children }: { children: React.ReactNode }) { await requireProfile('produtor'); return children; }
