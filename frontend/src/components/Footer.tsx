import { Link } from 'react-router-dom';
import { BuildingIcon } from './ui/icons';

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-8 text-sm text-gray-500 sm:flex-row sm:justify-between sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-semibold text-gray-700">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-100 text-brand-700">
            <BuildingIcon className="h-3.5 w-3.5" />
          </span>
          Stazy
        </Link>
        <p>Verified student accommodation near your university.</p>
        <p>&copy; {new Date().getFullYear()} Stazy. All rights reserved.</p>
      </div>
    </footer>
  );
}
