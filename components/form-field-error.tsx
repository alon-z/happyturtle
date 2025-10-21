'use client';

import { AlertCircle } from 'lucide-react';
import { FieldError } from 'react-hook-form';

interface FormFieldErrorProps {
  error?: FieldError | { message?: string } | string;
  show?: boolean;
}

export function FormFieldError({ error, show = true }: FormFieldErrorProps) {
  if (!error || !show) return null;

  const errorMessage = typeof error === 'string' ? error : error.message;

  if (!errorMessage) return null;

  return (
    <div className="flex items-center gap-1 text-sm text-destructive mt-1" role="alert">
      <AlertCircle className="h-3 w-3" aria-hidden="true" />
      <span>{errorMessage}</span>
    </div>
  );
}
