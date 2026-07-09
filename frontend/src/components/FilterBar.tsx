import { useEffect, useRef, useState } from 'react';
import { Input } from './ui/Field';
import Button from './ui/Button';
import { SearchIcon } from './ui/icons';

export interface Filters {
  q?: string;
  maxPrice?: number;
  maxDistanceKm?: number;
}

export default function FilterBar({ onApply }: { onApply: (f: Filters) => void }) {
  const [filters, setFilters] = useState<Filters>({});
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    [],
  );

  const updateQuery = (q: string) => {
    const next = { ...filters, q: q || undefined };
    setFilters(next);
    // Live, typo-tolerant search as you type (see HostelsService#browse on the backend).
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => onApply(next), 350);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (debounceRef.current) clearTimeout(debounceRef.current);
        onApply(filters);
      }}
      className="mb-6 grid grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-card sm:grid-cols-4"
    >
      <div className="col-span-2">
        <Input
          placeholder="Search by hostel, city, or university…"
          icon={<SearchIcon className="h-4 w-4" />}
          onChange={(e) => updateQuery(e.target.value)}
        />
      </div>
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
