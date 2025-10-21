'use client';

import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Project } from '@/lib/types';

interface ProjectSelectProps {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  projects: Project[];
  label?: string;
  required?: boolean;
}

export function ProjectSelect({
  value,
  onChange,
  projects,
  label = "Project",
  required = false
}: ProjectSelectProps) {
  const activeProjects = projects.filter(p => !p.archived);

  return (
    <div className="space-y-2">
      <Label htmlFor="project">
        {label} {!required && '(Optional)'}
      </Label>
      <Select
        value={value || 'none'}
        onValueChange={(v) => onChange(v === 'none' ? undefined : v)}
      >
        <SelectTrigger id="project">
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
    </div>
  );
}
