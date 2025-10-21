'use client';

import { Input } from '@/components/ui/input';
import { useFormContext } from './Form';
import { FormField } from './FormField';

interface FormInputProps extends React.ComponentProps<typeof Input> {
  name: string;
  label?: string;
  required?: boolean;
  description?: string;
  hideLabel?: boolean;
}

export function FormInput({
  name,
  label,
  required = false,
  description,
  hideLabel = false,
  ...inputProps
}: FormInputProps) {
  const { form } = useFormContext();
  const fieldId = `field-${name}`;

  return (
    <FormField name={name} label={label} required={required} hideLabel={hideLabel} description={description}>
      <Input
        id={fieldId}
        {...form.register(name)}
        {...inputProps}
      />
    </FormField>
  );
}
