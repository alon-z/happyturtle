'use client';

import { TagInput } from '@/components/tag-input';
import { useFormContext } from './Form';
import { FormField } from './FormField';
import { Controller } from 'react-hook-form';

interface FormTagInputProps {
  name: string;
  label?: string;
  required?: boolean;
  description?: string;
  hideLabel?: boolean;
  existingTags: string[];
  placeholder?: string;
}

export function FormTagInput({
  name,
  label,
  required = false,
  description,
  hideLabel = false,
  existingTags,
  placeholder
}: FormTagInputProps) {
  const { form } = useFormContext();

  return (
    <FormField name={name} label={label} required={required} hideLabel={hideLabel} description={description}>
      <Controller
        name={name}
        control={form.control}
        render={({ field }) => (
          <TagInput
            tags={field.value || []}
            existingTags={existingTags}
            onTagsChange={field.onChange}
            placeholder={placeholder}
          />
        )}
      />
    </FormField>
  );
}
