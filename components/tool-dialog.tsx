'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useApp } from '@/lib/context';
import { AITool } from '@/lib/types';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { TagInput } from './tag-input';
import { ProjectSelect } from './project-select';
import { StarRating } from './star-rating';
import { extractUniqueTags } from '@/lib/utils/tags';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { FormFieldError } from './form-field-error';

const toolFormSchema = z.object({
  name: z.string().min(1, 'Tool name is required').trim(),
  notes: z.string().trim(),
  reviewNotes: z.string().trim().optional(),
  tags: z.array(z.string()),
  rating: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
  projectId: z.string().optional(),
});

type ToolFormValues = z.infer<typeof toolFormSchema>;

interface ToolDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tool?: AITool | null;
}

export function ToolDialog({ open, onOpenChange, tool }: ToolDialogProps) {
  const { data, addTool, updateTool } = useApp();

  // Get all existing tags from all tools
  const existingTags = extractUniqueTags(data.tools);

  const form = useForm<ToolFormValues>({
    resolver: zodResolver(toolFormSchema),
    defaultValues: {
      name: '',
      notes: '',
      reviewNotes: '',
      tags: [],
      rating: 3,
      projectId: undefined,
    },
  });

  // Reset form when dialog opens or tool changes
  useEffect(() => {
    if (open) {
      if (tool) {
        form.reset({
          name: tool.name,
          notes: tool.notes,
          reviewNotes: tool.reviewNotes || '',
          tags: tool.tags || [],
          rating: tool.rating,
          projectId: tool.projectId,
        });
      } else {
        form.reset({
          name: '',
          notes: '',
          reviewNotes: '',
          tags: [],
          rating: 3,
          projectId: undefined,
        });
      }
    }
  }, [open, tool, form]);

  const handleSubmit = (values: ToolFormValues) => {
    if (tool) {
      updateTool({
        ...tool,
        ...values,
      });
      toast.success('Tool updated successfully');
    } else {
      addTool(values);
      toast.success('Tool added successfully');
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{tool ? 'Edit Tool' : 'Add New Tool'}</DialogTitle>
          <DialogDescription>
            {tool ? 'Update your AI tool details below.' : 'Add a new AI tool to your library.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto pr-2">
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Tool Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., GitHub Copilot, ChatGPT-4"
                  {...form.register('name')}
                  autoFocus
                />
                <FormFieldError error={form.formState.errors.name} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Technical Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Model versions, API endpoints, configuration details..."
                  {...form.register('notes')}
                  rows={4}
                />
                <FormFieldError error={form.formState.errors.notes} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reviewNotes">Review Notes</Label>
                <Textarea
                  id="reviewNotes"
                  placeholder="Your personal review and experience with this tool..."
                  {...form.register('reviewNotes')}
                  rows={4}
                />
                <FormFieldError error={form.formState.errors.reviewNotes} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">Tags</Label>
                <TagInput
                  tags={form.watch('tags')}
                  existingTags={existingTags}
                  onTagsChange={(tags) => form.setValue('tags', tags)}
                  placeholder="e.g., #code-generation, #python, #debugging"
                />
                <FormFieldError error={form.formState.errors.tags} />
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
                <FormFieldError error={form.formState.errors.rating} />
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {tool ? 'Update' : 'Add'} Tool
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
