'use client';

import { StarRating } from '@/components/star-rating';
import { useFormContext } from './Form';
import { FormField } from './FormField';
import { Controller } from 'react-hook-form';

interface FormStarRatingProps {
  name: string;
  label?: string;
  required?: boolean;
  description?: string;
  hideLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export function FormStarRating({
  name,
  label = 'Rating (1-5)',
  required = false,
  description,
  hideLabel = false,
  size = 'lg',
  showLabel = true
}: FormStarRatingProps) {
  const { form } = useFormContext();

  return (
    <FormField name={name} label={label} required={required} hideLabel={hideLabel} description={description}>
      <Controller
        name={name}
        control={form.control}
        render={({ field }) => (
          <StarRating
            rating={field.value || 3}
            onRatingChange={field.onChange}
            size={size}
            showLabel={showLabel}
          />
        )}
      />
    </FormField>
  );
}
