'use client';

import { Textarea } from '@/components/ui/textarea';
import { useFormContext } from './Form';
import { FormField } from './FormField';

interface FormTextareaProps extends React.ComponentProps<typeof Textarea> {
  name: string;
  label?: string;
  required?: boolean;
  description?: string;
  hideLabel?: boolean;
}

export function FormTextarea({
  name,
  label,
  required = false,
  description,
  hideLabel = false,
  ...textareaProps
}: FormTextareaProps) {
  const { form } = useFormContext();
  const fieldId = `field-${name}`;

  return (
    <FormField name={name} label={label} required={required} hideLabel={hideLabel} description={description}>
      <Textarea
        id={fieldId}
        {...form.register(name)}
        {...textareaProps}
      />
    </FormField>
  );
}
