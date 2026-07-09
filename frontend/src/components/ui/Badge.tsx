import { ReactNode } from 'react';
import { cn } from '../../lib/cn';

type Tone = 'green' | 'amber' | 'red' | 'gray' | 'brand';

const tones: Record<Tone, string> = {
  green: 'bg-green-100 text-green-700',
  amber: 'bg-amber-100 text-amber-700',
  red: 'bg-red-100 text-red-700',
  gray: 'bg-gray-100 text-gray-600',
  brand: 'bg-brand-100 text-brand-700',
};

export const statusTone: Record<string, Tone> = {
  pending_approval: 'amber',
  pending_verification: 'amber',
  pending: 'amber',
  approved: 'green',
  active: 'green',
  verified: 'green',
  rejected: 'red',
  suspended: 'red',
  cancelled: 'gray',
  expired: 'gray',
};

export default function Badge({
  tone = 'gray',
  children,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium capitalize',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
