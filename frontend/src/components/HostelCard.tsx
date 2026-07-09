import { Link } from 'react-router-dom';
import { ImageOffIcon, MapPinIcon } from './ui/icons';
import Badge from './ui/Badge';

export interface HostelCardData {
  id: string;
  name: string;
  city: string;
  nearestUniversity: string;
  distanceToUniversityKm: number;
  amenities: string[];
  rooms: { pricePerMonth: number; availableCount: number }[];
  imageUrls: string[];
}

export default function HostelCard({ hostel }: { hostel: HostelCardData }) {
  const cheapest = hostel.rooms.length
    ? Math.min(...hostel.rooms.map((r) => Number(r.pricePerMonth)))
    : null;
  const totalAvailable = hostel.rooms.reduce((sum, r) => sum + r.availableCount, 0);

  return (
    <Link
      to={`/hostels/${hostel.id}`}
      className="group block overflow-hidden rounded-xl border border-gray-200 bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-popover"
    >
      <div className="flex h-36 items-center justify-center overflow-hidden bg-brand-50 text-brand-400">
        {hostel.imageUrls[0] ? (
          <img
            src={hostel.imageUrls[0]}
            alt={hostel.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-xs">
            <ImageOffIcon className="h-6 w-6" />
            No photo yet
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="truncate font-semibold text-gray-900">{hostel.name}</h3>
        <p className="mt-0.5 flex items-center gap-1 text-sm text-gray-500">
          <MapPinIcon className="h-3.5 w-3.5 flex-shrink-0" />
          <span className="truncate">
            {hostel.city} · {hostel.distanceToUniversityKm} km from {hostel.nearestUniversity}
          </span>
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1">
          {hostel.amenities.slice(0, 3).map((a) => (
            <Badge key={a} tone="gray">
              {a.replace('_', ' ')}
            </Badge>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
          <span className="font-semibold text-brand-700">
            {cheapest !== null ? `PKR ${cheapest.toLocaleString()}/mo` : 'Price TBD'}
          </span>
          <Badge tone={totalAvailable > 0 ? 'green' : 'red'}>
            {totalAvailable > 0 ? `${totalAvailable} rooms open` : 'Full'}
          </Badge>
        </div>
      </div>
    </Link>
  );
}
