import { useEffect, useState } from 'react';
import api from '../api/client';
import HostelCard, { HostelCardData } from '../components/HostelCard';
import FilterBar, { Filters } from '../components/FilterBar';
import { HostelCardSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import Alert from '../components/ui/Alert';
import { SearchIcon, ShieldCheckIcon } from '../components/ui/icons';

// Public browse page - no login required (FR-1 Guest Access).
export default function Home() {
  const [hostels, setHostels] = useState<HostelCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (filters: Filters = {}) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/hostels', { params: filters });
      setHostels(data);
    } catch (e) {
      setError('Could not load listings. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <div className="bg-gradient-to-b from-brand-700 to-brand-600 text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="flex items-center gap-2 text-sm font-medium text-brand-100">
            <ShieldCheckIcon className="h-4 w-4" />
            Every listing is reviewed by an administrator before it appears here
          </div>
          <h1 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            Find a verified hostel near your university
          </h1>
          <p className="mt-2 max-w-xl text-brand-100">
            Compare prices, amenities, and availability across Abbottabad and Mansehra — all in one
            place.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <FilterBar onApply={load} />

        {error && (
          <Alert tone="error" className="mb-5">
            {error}
          </Alert>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <HostelCardSkeleton key={i} />
            ))}
          </div>
        ) : hostels.length === 0 ? (
          <EmptyState
            icon={<SearchIcon className="h-10 w-10" />}
            title="No listings match your filters"
            description="Try widening your search — a higher max price, larger distance, or clearing a filter."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hostels.map((h) => (
              <HostelCard key={h.id} hostel={h} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
