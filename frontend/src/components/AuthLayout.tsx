import { ReactNode } from 'react';
import { BuildingIcon, ShieldCheckIcon } from './ui/icons';

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-64px)] max-w-5xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-12">
      <div className="hidden flex-col justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-10 text-white lg:flex">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
          <BuildingIcon className="h-6 w-6" />
        </span>
        <h2 className="mt-6 text-2xl font-bold leading-snug">
          Verified student accommodation, made simple.
        </h2>
        <p className="mt-3 text-brand-100">
          Stazy connects students with hostels near their university that have been reviewed and
          approved by our admin team.
        </p>
        <div className="mt-8 flex items-center gap-2 text-sm text-brand-100">
          <ShieldCheckIcon className="h-4 w-4 flex-shrink-0" />
          Every listing goes through manual verification
        </div>
      </div>

      <div className="mx-auto w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-card">
          {children}
        </div>
        <p className="mt-4 text-center text-sm text-gray-500">{footer}</p>
      </div>
    </div>
  );
}
