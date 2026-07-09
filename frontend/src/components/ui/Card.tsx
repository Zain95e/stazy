import { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export default function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-xl border border-gray-200 bg-white shadow-card', className)}
      {...props}
    />
  );
}
