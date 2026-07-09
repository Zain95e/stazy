import { FormEvent, useEffect, useState } from 'react';
import api from '../api/client';
import Card from '../components/ui/Card';
import Badge, { statusTone } from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Field';
import Alert from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import { BuildingIcon, ClipboardListIcon } from '../components/ui/icons';

interface Room {
  id: string;
  roomType: string;
  pricePerMonth: number;
  totalCapacity: number;
  availableCount: number;
}
interface Hostel {
  id: string;
  name: string;
  city: string;
  status: string;
  rejectionReason: string | null;
  rooms: Room[];
}
interface BookingRow {
  id: string;
  status: string;
  moveInDate: string;
  student: { fullName: string; email: string };
  room: { roomType: string; hostel: { name: string } };
}

const emptyForm = {
  name: '',
  description: '',
  city: 'Abbottabad',
  address: '',
  latitude: 34.1688,
  longitude: 73.2215,
  nearestUniversity: '',
  distanceToUniversityKm: 1,
  amenities: 'wifi,power_backup',
  imageUrls: '',
  roomType: 'single',
  pricePerMonth: 15000,
  totalCapacity: 4,
};

export default function ManagerDashboard() {
  const [hostels, setHostels] = useState<Hostel[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadAll = () => {
    api.get('/hostels/manager/mine').then((res) => setHostels(res.data));
    api.get('/bookings/manager/incoming').then((res) => setBookings(res.data));
  };

  useEffect(loadAll, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    setSubmitting(true);
    try {
      await api.post('/hostels/manager', {
        name: form.name,
        description: form.description,
        city: form.city,
        address: form.address,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        nearestUniversity: form.nearestUniversity,
        distanceToUniversityKm: Number(form.distanceToUniversityKm),
        amenities: form.amenities.split(',').map((s) => s.trim()).filter(Boolean),
        imageUrls: form.imageUrls.split(',').map((s) => s.trim()).filter(Boolean),
        rooms: [
          {
            roomType: form.roomType,
            pricePerMonth: Number(form.pricePerMonth),
            totalCapacity: Number(form.totalCapacity),
          },
        ],
      });
      setMessage('Listing submitted for admin verification.');
      setForm(emptyForm);
      loadAll();
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Could not create listing.');
    } finally {
      setSubmitting(false);
    }
  };

  const updateAvailability = async (roomId: string, availableCount: number) => {
    await api.patch(`/hostels/manager/rooms/${roomId}/availability`, { availableCount });
    loadAll();
  };

  const respond = async (id: string, approve: boolean) => {
    await api.patch(`/bookings/${id}/${approve ? 'approve' : 'reject'}`);
    loadAll();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6">
      <div>
        <h1 className="mb-4 text-2xl font-bold text-gray-900">My listings</h1>
        {hostels.length === 0 ? (
          <EmptyState
            icon={<BuildingIcon className="h-10 w-10" />}
            title="No listings yet"
            description="Add your first hostel listing below to get started."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {hostels.map((h) => (
              <Card key={h.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{h.name}</p>
                    <p className="text-sm text-gray-500">{h.city}</p>
                  </div>
                  <Badge tone={statusTone[h.status]}>{h.status.replace('_', ' ')}</Badge>
                </div>
                {h.rejectionReason && (
                  <p className="mt-1 text-xs text-red-500">Reason: {h.rejectionReason}</p>
                )}
                <div className="mt-3 space-y-2 border-t border-gray-100 pt-3">
                  {h.rooms.map((r) => (
                    <div key={r.id} className="flex items-center justify-between text-sm">
                      <span className="capitalize text-gray-700">
                        {r.roomType} · PKR {Number(r.pricePerMonth).toLocaleString()}
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={r.totalCapacity}
                        defaultValue={r.availableCount}
                        onBlur={(e) => updateAvailability(r.id, Number(e.target.value))}
                        className="w-16 rounded-md border border-gray-300 px-2 py-1 text-right text-sm focus:border-brand-500"
                      />
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-4 text-xl font-bold text-gray-900">Add a new listing</h2>
        <Card className="p-5">
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                required
                label="Hostel name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="sm:col-span-2">
              <Textarea
                required
                label="Description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
            <Input
              required
              label="City"
              value={form.city}
              onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
            />
            <Input
              required
              label="Address"
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
            />
            <Input
              required
              label="Nearest university"
              value={form.nearestUniversity}
              onChange={(e) => setForm((f) => ({ ...f, nearestUniversity: e.target.value }))}
            />
            <Input
              required
              type="number"
              step="0.1"
              label="Distance to university (km)"
              value={form.distanceToUniversityKm}
              onChange={(e) =>
                setForm((f) => ({ ...f, distanceToUniversityKm: Number(e.target.value) }))
              }
            />
            <div className="sm:col-span-2">
              <Input
                label="Amenities"
                hint="Comma separated, e.g. wifi,power_backup,laundry"
                value={form.amenities}
                onChange={(e) => setForm((f) => ({ ...f, amenities: e.target.value }))}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Image URLs"
                hint="Comma separated"
                value={form.imageUrls}
                onChange={(e) => setForm((f) => ({ ...f, imageUrls: e.target.value }))}
              />
            </div>
            <Input
              required
              label="Room type"
              placeholder="e.g. single"
              value={form.roomType}
              onChange={(e) => setForm((f) => ({ ...f, roomType: e.target.value }))}
            />
            <Input
              required
              type="number"
              label="Price per month"
              value={form.pricePerMonth}
              onChange={(e) => setForm((f) => ({ ...f, pricePerMonth: Number(e.target.value) }))}
            />
            <Input
              required
              type="number"
              label="Total capacity"
              value={form.totalCapacity}
              onChange={(e) => setForm((f) => ({ ...f, totalCapacity: Number(e.target.value) }))}
            />
            <Button type="submit" loading={submitting} className="sm:col-span-2">
              Submit for verification
            </Button>
          </form>
          {message && (
            <Alert tone={message.toLowerCase().includes('submitted') ? 'success' : 'error'} className="mt-3">
              {message}
            </Alert>
          )}
        </Card>
      </div>

      <div>
        <h2 className="mb-4 text-xl font-bold text-gray-900">Incoming booking requests</h2>
        {bookings.length === 0 ? (
          <EmptyState
            icon={<ClipboardListIcon className="h-10 w-10" />}
            title="No booking requests yet"
          />
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <Card key={b.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium text-gray-900">{b.student.fullName}</p>
                  <p className="text-sm text-gray-500">
                    {b.room.hostel.name} · {b.room.roomType} · Move-in{' '}
                    {new Date(b.moveInDate).toLocaleDateString()}
                  </p>
                </div>
                {b.status === 'pending_approval' ? (
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => respond(b.id, true)}>
                      Approve
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => respond(b.id, false)}>
                      Reject
                    </Button>
                  </div>
                ) : (
                  <Badge tone={statusTone[b.status]}>{b.status.replace('_', ' ')}</Badge>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
