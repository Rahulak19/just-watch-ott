import { SearchSkeleton } from '@/components/search/SearchSkeleton';

export default function SearchLoading() {
  return (
    <main id="main" className="withNav">
      <SearchSkeleton />
    </main>
  );
}
