'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { useFormContext } from './Form';
import { FormField } from './FormField';
import { Controller } from 'react-hook-form';
import { ReactNode } from 'react';

interface CheckboxOption {
  id: string;
  label: string;
  icon?: ReactNode;
}

interface FormCheckboxListProps {
  name: string;
  label?: ReactNode;
  required?: boolean;
  description?: string;
  hideLabel?: boolean;
  options: CheckboxOption[];
  maxHeight?: string;
  showCount?: boolean;
}

export function FormCheckboxList({
  name,
  label,
  required = false,
  description,
  hideLabel = false,
  options,
  maxHeight = 'max-h-40',
  showCount = false
}: FormCheckboxListProps) {
  const { form } = useFormContext();

  return (
    <FormField name={name} label={label} required={required} hideLabel={hideLabel} description={description}>
      <Controller
        name={name}
        control={form.control}
        render={({ field }) => {
          const selectedIds = field.value || [];

          const toggleSelection = (id: string) => {
            if (selectedIds.includes(id)) {
              field.onChange(selectedIds.filter((i: string) => i !== id));
            } else {
              field.onChange([...selectedIds, id]);
            }
          };

          return (
            <>
              {showCount && (
                <p className="text-sm text-muted-foreground mb-2">
                  {selectedIds.length} selected
                </p>
              )}
              <div className={`border rounded-lg p-3 space-y-2 ${maxHeight} overflow-y-auto`}>
                {options.map((option) => (
                  <div key={option.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${name}-${option.id}`}
                      checked={selectedIds.includes(option.id)}
                      onCheckedChange={() => toggleSelection(option.id)}
                    />
                    <label
                      htmlFor={`${name}-${option.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex items-center gap-2"
                    >
                      {option.icon}
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            </>
          );
        }}
      />
    </FormField>
  );
}
