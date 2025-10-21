'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useApp } from '@/lib/context';
import { TechStack } from '@/lib/types';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { TagInput } from './tag-input';
import { StarRating } from './star-rating';
import { ProjectSelect } from './project-select';
import { extractUniqueTags } from '@/lib/utils/tags';

const techStackSchema = z.object({
  name: z.string().min(1, 'Tech stack name is required').trim(),
  category: z.string().min(1, 'Category is required').trim(),
  description: z.string().optional(),
  notes: z.string(),
  tags: z.array(z.string()),
  rating: z.number().min(1).max(5),
  projectId: z.string().optional(),
});

interface TechStackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  techStack?: TechStack | null;
}

type TechStackFormData = z.infer<typeof techStackSchema>;

export function TechStackDialog({ open, onOpenChange, techStack }: TechStackDialogProps) {
  const { data, addTechStack, updateTechStack } = useApp();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<TechStackFormData>({
    resolver: zodResolver(techStackSchema),
    defaultValues: {
      name: '',
      category: '',
      description: '',
      notes: '',
      tags: [],
      rating: 3,
      projectId: undefined,
    },
  });

  // Get all existing tags and categories
  const existingTags = extractUniqueTags(data.techStack);
  const existingCategories = Array.from(new Set(data.techStack.map(t => t.category))).sort();

  // Watch form values for controlled components
  const tags = watch('tags');
  const rating = watch('rating');
  const projectId = watch('projectId');

  // Reset form when dialog opens or closes
  useEffect(() => {
    if (open) {
      if (techStack) {
        reset({
          name: techStack.name,
          category: techStack.category,
          description: techStack.description || '',
          notes: techStack.notes,
          tags: techStack.tags || [],
          rating: techStack.rating,
          projectId: techStack.projectId,
        });
      } else {
        reset({
          name: '',
          category: '',
          description: '',
          notes: '',
          tags: [],
          rating: 3,
          projectId: undefined,
        });
      }
    }
  }, [open, techStack, reset]);

  const onSubmit = (formData: TechStackFormData) => {
    if (techStack) {
      updateTechStack({
        ...techStack,
        name: formData.name,
        category: formData.category,
        description: formData.description || undefined,
        notes: formData.notes,
        tags: formData.tags,
        rating: formData.rating,
        projectId: formData.projectId || undefined,
      });
      toast.success('Tech stack updated successfully');
    } else {
      addTechStack({
        name: formData.name,
        category: formData.category,
        description: formData.description || undefined,
        notes: formData.notes,
        tags: formData.tags,
        rating: formData.rating,
        projectId: formData.projectId || undefined,
      });
      toast.success('Tech stack added successfully');
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{techStack ? 'Edit Tech Stack' : 'Add New Tech Stack'}</DialogTitle>
          <DialogDescription>
            {techStack ? 'Update your tech stack details below.' : 'Add a new technology to your tech stack.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto pr-2">
            <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Shadcn UI, Tanstack Query, Drizzle ORM"
                {...register('name')}
                autoFocus
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Input
                id="category"
                placeholder="e.g., UI Framework, State Management, Database, Testing"
                {...register('category')}
                list="category-suggestions"
              />
              <datalist id="category-suggestions">
                {existingCategories.map(cat => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
              {errors.category && (
                <p className="text-sm text-destructive">{errors.category.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="Brief description"
                {...register('description')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Technical Notes</Label>
              <Textarea
                id="notes"
                placeholder="Version info, configuration notes, best practices..."
                {...register('notes')}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <TagInput
                tags={tags}
                existingTags={existingTags}
                onTagsChange={(newTags) => setValue('tags', newTags)}
                placeholder="e.g., #frontend, #backend, #testing"
              />
            </div>

            <ProjectSelect
              value={projectId}
              onChange={(newProjectId) => setValue('projectId', newProjectId)}
              projects={data.projects}
            />

            <div className="space-y-2">
              <Label>Rating (1-5) *</Label>
              <StarRating
                rating={rating}
                onRatingChange={(newRating) => setValue('rating', newRating)}
                size="lg"
                showLabel
              />
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {techStack ? 'Update' : 'Add'} Tech Stack
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
