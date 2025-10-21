'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useApp } from '@/lib/context';
import { Prompt } from '@/lib/types';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { TagInput } from './tag-input';
import { createPromptVersion } from '@/lib/storage';
import { ProjectSelect } from './project-select';
import { StarRating } from './star-rating';
import { extractUniqueTags } from '@/lib/utils/tags';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormFieldError } from './form-field-error';

const promptFormSchema = z.object({
  title: z.string().min(1, 'Prompt title is required').trim(),
  promptText: z.string().min(1, 'Prompt text is required').trim(),
  codeContext: z.string().optional(),
  tags: z.array(z.string()),
  rating: z.number().min(1).max(5),
  reviewNotes: z.string().optional(),
  projectId: z.string().optional(),
});

type PromptFormData = z.infer<typeof promptFormSchema>;

interface PromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prompt?: Prompt | null;
}

export function PromptDialog({ open, onOpenChange, prompt }: PromptDialogProps) {
  const { data, addPrompt, updatePrompt } = useApp();

  // Get all existing tags from all prompts
  const existingTags = extractUniqueTags(data.prompts);

  const form = useForm<PromptFormData>({
    resolver: zodResolver(promptFormSchema),
    defaultValues: {
      title: '',
      promptText: '',
      codeContext: '',
      tags: [],
      rating: 3,
      reviewNotes: '',
      projectId: undefined,
    },
  });

  // Reset form when dialog opens or prompt changes
  useEffect(() => {
    if (open) {
      if (prompt) {
        const currentVersion = prompt.versions.find(v => v.id === prompt.currentVersionId);
        form.reset({
          title: prompt.title,
          promptText: currentVersion?.promptText || '',
          codeContext: currentVersion?.codeContext || '',
          tags: prompt.tags,
          rating: currentVersion?.rating || 3,
          reviewNotes: currentVersion?.reviewNotes || '',
          projectId: prompt.projectId,
        });
      } else {
        form.reset({
          title: '',
          promptText: '',
          codeContext: '',
          tags: [],
          rating: 3,
          reviewNotes: '',
          projectId: undefined,
        });
      }
    }
  }, [open, prompt, form]);

  const onSubmit = (values: PromptFormData) => {
    if (prompt) {
      // Check if content changed - if so, create new version
      const currentVersion = prompt.versions.find(v => v.id === prompt.currentVersionId);
      const contentChanged =
        values.promptText !== currentVersion?.promptText ||
        (values.codeContext?.trim() || undefined) !== currentVersion?.codeContext ||
        values.rating !== currentVersion?.rating ||
        (values.reviewNotes?.trim() || undefined) !== currentVersion?.reviewNotes;

      if (contentChanged) {
        // Create new version
        const updatedPrompt = createPromptVersion(prompt, {
          promptText: values.promptText,
          codeContext: values.codeContext?.trim() || undefined,
          rating: values.rating,
          reviewNotes: values.reviewNotes?.trim() || undefined,
        });
        // Update title, tags, and projectId
        updatePrompt({
          ...updatedPrompt,
          title: values.title,
          tags: values.tags,
          projectId: values.projectId || undefined,
        });
        toast.success(`Prompt updated (v${updatedPrompt.versions.length})`);
      } else {
        // Only update title, tags, or projectId (no new version)
        updatePrompt({
          ...prompt,
          title: values.title,
          tags: values.tags,
          projectId: values.projectId || undefined,
        });
        toast.success('Prompt updated successfully');
      }
    } else {
      addPrompt({
        title: values.title,
        promptText: values.promptText,
        codeContext: values.codeContext?.trim() || undefined,
        tags: values.tags,
        rating: values.rating,
        reviewNotes: values.reviewNotes?.trim() || undefined,
        projectId: values.projectId || undefined,
      });
      toast.success('Prompt created successfully');
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{prompt ? 'Edit Prompt' : 'Create New Prompt'}</DialogTitle>
          <DialogDescription>
            {prompt ? 'Update your prompt details below.' : 'Add a new prompt to your repository.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto pr-2">
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Generate Python Unit Tests"
                  {...form.register('title')}
                  autoFocus
                />
                <FormFieldError error={form.formState.errors.title} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="promptText">Prompt Text *</Label>
                <Textarea
                  id="promptText"
                  placeholder="Enter your prompt here..."
                  {...form.register('promptText')}
                  rows={6}
                />
                <FormFieldError error={form.formState.errors.promptText} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="codeContext">Code Context (Optional)</Label>
                <Textarea
                  id="codeContext"
                  placeholder="Paste relevant code snippet for context..."
                  {...form.register('codeContext')}
                  rows={4}
                  className="font-mono text-sm"
                />
                <FormFieldError error={form.formState.errors.codeContext} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">Tags</Label>
                <TagInput
                  tags={form.watch('tags')}
                  existingTags={existingTags}
                  onTagsChange={(tags) => form.setValue('tags', tags)}
                  placeholder="e.g., #python, #kubernetes"
                />
                <FormFieldError error={form.formState.errors.tags} />
              </div>

              <ProjectSelect
                value={form.watch('projectId')}
                onChange={(value) => form.setValue('projectId', value)}
                projects={data.projects}
              />

              <div className="space-y-2">
                <Label>Quality Rating (1-5) *</Label>
                <StarRating
                  rating={form.watch('rating')}
                  onRatingChange={(rating) => form.setValue('rating', rating)}
                  size="lg"
                  showLabel
                />
                <FormFieldError error={form.formState.errors.rating} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reviewNotes">Review Notes (Optional)</Label>
                <Textarea
                  id="reviewNotes"
                  placeholder="e.g., Works well for simple cases, but fails on complex nested structures"
                  {...form.register('reviewNotes')}
                  rows={3}
                />
                <FormFieldError error={form.formState.errors.reviewNotes} />
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {prompt ? 'Update' : 'Create'} Prompt
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
