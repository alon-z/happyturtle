'use client';

import { Label } from '@/components/ui/label';
import { FormFieldError } from '@/components/form-field-error';
import { useFormContext } from './Form';
import { get } from 'react-hook-form';

interface FormFieldProps {
  name: string;
  label?: React.ReactNode;
  required?: boolean;
  hideLabel?: boolean;
  description?: string;
  children: React.ReactNode;
}

export function FormField({
  name,
  label,
  required = false,
  hideLabel = false,
  description,
  children
}: FormFieldProps) {
  const { form } = useFormContext();
  const error = get(form.formState.errors, name);
  const fieldId = `field-${name}`;

  return (
    <div className="space-y-2">
      {label && !hideLabel && (
        <Label htmlFor={fieldId}>
          {label} {required && '*'}
        </Label>
      )}
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      {children}
      <FormFieldError error={error} />
    </div>
  );
}
