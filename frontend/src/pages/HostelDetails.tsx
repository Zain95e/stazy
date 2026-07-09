import { FormEvent, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { Select, Textarea } from '../components/ui/Field';
import Alert from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import { PageSpinner } from '../components/ui/Spinner';
import ImageLightbox from '../components/ui/ImageLightbox';
import { ExpandIcon, ImageOffIcon, MapPinIcon, StarIcon } from '../components/ui/icons';

interface Room {
  id: string;
  roomType: string;
  pricePerMonth: number;
  availableCount: number;
}
interface ReviewItem {
  id: string;
  rating: number;
  comment: string;
  student: { fullName: string };
}
interface HostelDetail {
  id: string;
  name: string;
  description: string;
  city: string;
  address: string;
  nearestUniversity: string;
  distanceToUniversityKm: number;
  amenities: string[];
  imageUrls: string[];
  rooms: Room[];
  reviews: ReviewItem[];
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5 text-amber-400">
      {Array.from({ length: 5 }).map((_, i) => (
        <StarIcon key={i} className={`h-3.5 w-3.5 ${i < rating ? '' : 'text-gray-200'}`} />
      ))}
    </div>
  );
}

export default function HostelDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [hostel, setHostel] = useState<HostelDetail | null>(null);
  const [moveInDate, setMoveInDate] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [message, setMessage] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const load = () => api.get(`/hostels/${id}`).then((res) => setHostel(res.data));

  useEffect(() => {
    load();
  }, [id]);

  const handleBook = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    setBookingSubmitting(true);
    try {
      await api.post('/bookings', { roomId: selectedRoom, moveInDate });
      setMessage('Booking request sent! The manager has 48 hours to respond.');
      load();
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Could not create booking.');
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleReview = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    setReviewSubmitting(true);
    try {
      await api.post(`/reviews/hostel/${id}`, { rating, comment: reviewText });
      setReviewText('');
      load();
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Could not submit review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (!hostel) return <PageSpinner label="Loading hostel details…" />;

  const availableRooms = hostel.rooms.filter((r) => r.availableCount > 0);
  const avgRating = hostel.reviews.length
    ? hostel.reviews.reduce((s, r) => s + r.rating, 0) / hostel.reviews.length
    : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {hostel.imageUrls.length > 0 ? (
        <>
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            className="group relative block h-56 w-full overflow-hidden rounded-xl bg-brand-50 sm:h-72"
          >
            <img
              src={hostel.imageUrls[0]}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              alt={hostel.name}
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/30 group-hover:opacity-100">
              <span className="flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-sm font-medium text-white">
                <ExpandIcon className="h-4 w-4" />
                View photos
              </span>
            </div>
            {hostel.imageUrls.length > 1 && (
              <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
                1 / {hostel.imageUrls.length}
              </span>
            )}
          </button>

          {hostel.imageUrls.length > 1 && (
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {hostel.imageUrls.map((url, i) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setLightboxIndex(i)}
                  className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200 transition-opacity hover:opacity-80"
                >
                  <img src={url} className="h-full w-full object-cover" alt="" />
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="flex h-56 flex-col items-center justify-center gap-2 rounded-xl bg-brand-50 text-sm text-brand-400 sm:h-72">
          <ImageOffIcon className="h-8 w-8" />
          No photos uploaded yet
        </div>
      )}

      {lightboxIndex !== null && (
        <ImageLightbox
          images={hostel.imageUrls}
          startIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h1 className="text-2xl font-bold text-gray-900">{hostel.name}</h1>
            {avgRating !== null && (
              <div className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-700">
                <StarIcon className="h-4 w-4" />
                {avgRating.toFixed(1)}
                <span className="text-amber-500">({hostel.reviews.length})</span>
              </div>
            )}
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-gray-500">
            <MapPinIcon className="h-4 w-4 flex-shrink-0" />
            {hostel.address}, {hostel.city} · {hostel.distanceToUniversityKm} km from{' '}
            {hostel.nearestUniversity}
          </p>
          <p className="mt-4 leading-relaxed text-gray-700">{hostel.description}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {hostel.amenities.map((a) => (
              <Badge key={a} tone="brand">
                {a.replace('_', ' ')}
              </Badge>
            ))}
          </div>

          <h2 className="mb-3 mt-8 text-lg font-semibold text-gray-900">Rooms</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {hostel.rooms.map((r) => (
              <Card key={r.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium capitalize text-gray-900">{r.roomType}</p>
                  <p className="text-sm text-gray-500">
                    PKR {Number(r.pricePerMonth).toLocaleString()}/mo
                  </p>
                </div>
                <Badge tone={r.availableCount > 0 ? 'green' : 'red'}>
                  {r.availableCount > 0 ? `${r.availableCount} open` : 'Full'}
                </Badge>
              </Card>
            ))}
          </div>

          <h2 className="mb-3 mt-10 text-lg font-semibold text-gray-900">Reviews</h2>
          {hostel.reviews.length === 0 ? (
            <EmptyState title="No reviews yet" description="Be the first to review this hostel." />
          ) : (
            <div className="space-y-3">
              {hostel.reviews.map((r) => (
                <Card key={r.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">{r.student.fullName}</p>
                    <Stars rating={r.rating} />
                  </div>
                  <p className="mt-1.5 text-sm text-gray-600">{r.comment}</p>
                </Card>
              ))}
            </div>
          )}

          {user?.role === 'student' && (
            <Card className="mt-4 p-4">
              <p className="mb-3 text-xs text-gray-500">
                Only students with a confirmed booking at this hostel can leave a review.
              </p>
              <form onSubmit={handleReview} className="space-y-3">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium text-gray-700">Rating</label>
                  <Select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-24"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </Select>
                </div>
                <Textarea
                  required
                  placeholder="Share your experience..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={3}
                />
                <Button type="submit" size="sm" loading={reviewSubmitting}>
                  Submit review
                </Button>
              </form>
            </Card>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-20">
            {user?.role === 'student' && (
              <Card className="p-5">
                <h2 className="mb-3 text-lg font-semibold text-gray-900">Book a room</h2>
                {availableRooms.length === 0 ? (
                  <p className="text-sm text-gray-500">No rooms currently available.</p>
                ) : (
                  <form onSubmit={handleBook} className="space-y-3">
                    <Select
                      required
                      value={selectedRoom}
                      onChange={(e) => setSelectedRoom(e.target.value)}
                    >
                      <option value="">Choose room type</option>
                      {availableRooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.roomType} — PKR {Number(r.pricePerMonth).toLocaleString()}
                        </option>
                      ))}
                    </Select>
                    <input
                      type="date"
                      required
                      value={moveInDate}
                      onChange={(e) => setMoveInDate(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500"
                    />
                    <Button type="submit" fullWidth loading={bookingSubmitting}>
                      Request booking
                    </Button>
                  </form>
                )}
                {message && (
                  <Alert
                    tone={message.toLowerCase().includes('sent') ? 'success' : 'error'}
                    className="mt-3"
                  >
                    {message}
                  </Alert>
                )}
              </Card>
            )}
            {!user && (
              <Card className="p-5 text-sm text-gray-600">
                <a href="/login" className="font-medium text-brand-600 hover:text-brand-700">
                  Log in
                </a>{' '}
                as a student to book a room here.
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
