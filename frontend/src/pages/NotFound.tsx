import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import { MapPinIcon } from '../components/ui/icons';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-brand-600">
        <MapPinIcon className="h-7 w-7" />
      </span>
      <h1 className="text-3xl font-bold text-gray-900">Page not found</h1>
      <p className="mt-2 text-gray-500">
        The page you're looking for doesn't exist or may have moved.
      </p>
      <Link to="/" className="mt-6">
        <Button>Back to browsing</Button>
      </Link>
    </div>
  );
}
