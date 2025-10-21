'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFormContext } from './Form';
import { FormField } from './FormField';
import { Controller } from 'react-hook-form';
import { Project } from '@/lib/types';

interface FormProjectSelectProps {
  name: string;
  label?: string;
  required?: boolean;
  description?: string;
  hideLabel?: boolean;
  projects: Project[];
}

export function FormProjectSelect({
  name,
  label = 'Project',
  required = false,
  description,
  hideLabel = false,
  projects
}: FormProjectSelectProps) {
  const { form } = useFormContext();
  const activeProjects = projects.filter(p => !p.archived);
  const fieldId = `field-${name}`;

  return (
    <FormField name={name} label={label} required={required} hideLabel={hideLabel} description={description}>
      <Controller
        name={name}
        control={form.control}
        render={({ field }) => (
          <Select
            value={field.value || 'none'}
            onValueChange={(v) => field.onChange(v === 'none' ? undefined : v)}
          >
            <SelectTrigger id={fieldId}>
              <SelectValue placeholder="Select a project" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No project</SelectItem>
              {activeProjects.map(project => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </FormField>
  );
}
