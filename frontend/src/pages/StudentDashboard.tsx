import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Card from '../components/ui/Card';
import Badge, { statusTone } from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import { PageSpinner } from '../components/ui/Spinner';
import { ClipboardListIcon } from '../components/ui/icons';

interface BookingItem {
  id: string;
  status: string;
  moveInDate: string;
  respondByDate: string;
  room: { roomType: string; pricePerMonth: number; hostel: { id: string; name: string } };
}

export default function StudentDashboard() {
  const [bookings, setBookings] = useState<BookingItem[] | null>(null);

  useEffect(() => {
    api.get('/bookings/mine').then((res) => setBookings(res.data));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">My bookings</h1>

      {bookings === null ? (
        <PageSpinner />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<ClipboardListIcon className="h-10 w-10" />}
          title="No bookings yet"
          description="Browse verified hostels near your university and request a room."
          action={
            <Link to="/">
              <Button size="sm">Browse hostels</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <Card key={b.id} className="flex items-center justify-between p-4">
              <div>
                <Link
                  to={`/hostels/${b.room.hostel.id}`}
                  className="font-medium text-gray-900 hover:text-brand-700 hover:underline"
                >
                  {b.room.hostel.name}
                </Link>
                <p className="text-sm capitalize text-gray-500">
                  {b.room.roomType} · PKR {Number(b.room.pricePerMonth).toLocaleString()}/mo · Move-in{' '}
                  {new Date(b.moveInDate).toLocaleDateString()}
                </p>
              </div>
              <Badge tone={statusTone[b.status]}>{b.status.replace('_', ' ')}</Badge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
