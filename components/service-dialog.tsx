'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useApp } from '@/lib/context';
import { Service } from '@/lib/types';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { TagInput } from './tag-input';
import { StarRating } from './star-rating';
import { ProjectSelect } from './project-select';
import { extractUniqueTags } from '@/lib/utils/tags';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { FormFieldError } from './form-field-error';

const serviceFormSchema = z.object({
  name: z.string().min(1, 'Service name is required').trim(),
  description: z.string().trim().optional(),
  notes: z.string().trim(),
  tags: z.array(z.string()),
  rating: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
  projectId: z.string().optional(),
});

type ServiceFormValues = z.infer<typeof serviceFormSchema>;

interface ServiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service?: Service | null;
}

export function ServiceDialog({ open, onOpenChange, service }: ServiceDialogProps) {
  const { data, addService, updateService } = useApp();

  // Get all existing tags from all services
  const existingTags = extractUniqueTags(data.services);

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      name: '',
      description: '',
      notes: '',
      tags: [],
      rating: 3,
      projectId: undefined,
    },
  });

  // Reset form when dialog opens or service changes
  useEffect(() => {
    if (open) {
      if (service) {
        form.reset({
          name: service.name,
          description: service.description || '',
          notes: service.notes,
          tags: service.tags || [],
          rating: service.rating,
          projectId: service.projectId,
        });
      } else {
        form.reset({
          name: '',
          description: '',
          notes: '',
          tags: [],
          rating: 3,
          projectId: undefined,
        });
      }
    }
  }, [open, service, form]);

  const handleSubmit = (values: ServiceFormValues) => {
    if (service) {
      updateService({
        ...service,
        ...values,
        description: values.description || undefined,
      });
      toast.success('Service updated successfully');
    } else {
      addService({
        ...values,
        description: values.description || undefined,
      });
      toast.success('Service added successfully');
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{service ? 'Edit Service' : 'Add New Service'}</DialogTitle>
          <DialogDescription>
            {service ? 'Update your service details below.' : 'Add a new third-party service to your library.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto pr-2">
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Service Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., Clerk, Supabase, Vercel"
                  {...form.register('name')}
                  autoFocus
                />
                <FormFieldError error={form.formState.errors.name?.message} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Brief description of the service"
                  {...form.register('description')}
                />
                <FormFieldError error={form.formState.errors.description?.message} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Configuration Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="API keys location, configuration details, usage notes..."
                  {...form.register('notes')}
                  rows={4}
                />
                <FormFieldError error={form.formState.errors.notes?.message} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">Tags</Label>
                <TagInput
                  tags={form.watch('tags')}
                  existingTags={existingTags}
                  onTagsChange={(tags) => form.setValue('tags', tags)}
                  placeholder="e.g., #auth, #database, #hosting, #payments"
                />
                <FormFieldError error={form.formState.errors.tags?.message} />
              </div>

              <ProjectSelect
                value={form.watch('projectId')}
                onChange={(value) => form.setValue('projectId', value)}
                projects={data.projects}
              />

              <div className="space-y-2">
                <Label>Rating (1-5) *</Label>
                <StarRating
                  rating={form.watch('rating')}
                  onRatingChange={(rating) => form.setValue('rating', rating)}
                  size="lg"
                  showLabel
                />
                <FormFieldError error={form.formState.errors.rating?.message} />
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {service ? 'Update' : 'Add'} Service
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
