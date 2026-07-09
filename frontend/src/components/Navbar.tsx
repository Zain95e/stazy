import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './ui/Button';
import { BuildingIcon, CloseIcon, LogOutIcon, MenuIcon } from './ui/icons';
import { cn } from '../lib/cn';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const dashboardPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'manager' ? '/manager' : '/student';

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-md px-3 py-2 text-sm font-medium transition-colors',
      isActive ? 'bg-white/10 text-white' : 'text-brand-100 hover:bg-white/10 hover:text-white',
    );

  return (
    <header className="sticky top-0 z-30 bg-brand-700/95 text-white shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-extrabold tracking-tight"
          onClick={() => setOpen(false)}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
            <BuildingIcon className="h-5 w-5" />
          </span>
          Stazy
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          <NavLink to="/" end className={navLinkClass}>
            Browse
          </NavLink>
          {user ? (
            <>
              <NavLink to={dashboardPath} className={navLinkClass}>
                Dashboard
              </NavLink>
              <span className="mx-2 hidden text-sm text-brand-100 lg:inline">
                Hi, {user.fullName.split(' ')[0]}
              </span>
              <button
                onClick={handleLogout}
                className="ml-1 inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/20"
              >
                <LogOutIcon className="h-4 w-4" />
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Log in
              </NavLink>
              <Link to="/register">
                <Button size="sm" className="ml-1 !bg-white !text-brand-700 hover:!bg-brand-50">
                  Sign up
                </Button>
              </Link>
            </>
          )}
        </nav>

        <button
          className="rounded-md p-2 text-white hover:bg-white/10 sm:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-white/10 px-4 py-3 sm:hidden animate-slide-up">
          <NavLink to="/" end className={navLinkClass} onClick={() => setOpen(false)}>
            Browse
          </NavLink>
          {user ? (
            <>
              <NavLink to={dashboardPath} className={navLinkClass} onClick={() => setOpen(false)}>
                Dashboard
              </NavLink>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-brand-100 hover:bg-white/10 hover:text-white"
              >
                <LogOutIcon className="h-4 w-4" />
                Log out ({user.fullName.split(' ')[0]})
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass} onClick={() => setOpen(false)}>
                Log in
              </NavLink>
              <NavLink to="/register" className={navLinkClass} onClick={() => setOpen(false)}>
                Sign up
              </NavLink>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
