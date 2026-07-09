import { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { AlertCircleIcon, CheckCircleIcon } from './icons';

type Tone = 'error' | 'success' | 'info';

const tones: Record<Tone, string> = {
  error: 'bg-red-50 text-red-700 border-red-200',
  success: 'bg-green-50 text-green-700 border-green-200',
  info: 'bg-brand-50 text-brand-700 border-brand-200',
};

export default function Alert({
  tone = 'info',
  children,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  const Icon = tone === 'error' ? AlertCircleIcon : CheckCircleIcon;
  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-sm animate-fade-in',
        tones[tone],
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0" />
      <span>{children}</span>
    </div>
  );
}
