import { useState } from 'react';
import { Input } from './ui/Field';
import Button from './ui/Button';
import { MapPinIcon, SearchIcon } from './ui/icons';

export interface Filters {
  city?: string;
  university?: string;
  maxPrice?: number;
  maxDistanceKm?: number;
}

export default function FilterBar({ onApply }: { onApply: (f: Filters) => void }) {
  const [filters, setFilters] = useState<Filters>({});

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onApply(filters);
      }}
      className="mb-6 grid grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-card sm:grid-cols-4"
    >
      <Input
        placeholder="City"
        icon={<MapPinIcon className="h-4 w-4" />}
        onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value || undefined }))}
      />
      <Input
        placeholder="University"
        onChange={(e) => setFilters((f) => ({ ...f, university: e.target.value || undefined }))}
      />
      <Input
        placeholder="Max price / mo"
        type="number"
        min={0}
        onChange={(e) =>
          setFilters((f) => ({
            ...f,
            maxPrice: e.target.value ? Number(e.target.value) : undefined,
          }))
        }
      />
      <Input
        placeholder="Max distance (km)"
        type="number"
        min={0}
        onChange={(e) =>
          setFilters((f) => ({
            ...f,
            maxDistanceKm: e.target.value ? Number(e.target.value) : undefined,
          }))
        }
      />
      <Button type="submit" className="col-span-2 gap-2 sm:col-span-4">
        <SearchIcon className="h-4 w-4" />
        Search
      </Button>
    </form>
  );
}
