'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useApp } from '@/lib/context';
import { Workflow, WorkflowStep } from '@/lib/types';
import { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Trash2, MoveUp, MoveDown, Wrench, FileText, X } from 'lucide-react';
import { StarRating } from './star-rating';
import { generateId } from '@/lib/storage';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { FormFieldError } from './form-field-error';

const workflowStepSchema = z.object({
  id: z.string(),
  toolId: z.string().min(1, 'Tool is required'),
  promptId: z.string().min(1, 'Prompt is required'),
  promptVersionId: z.string().optional(),
  notes: z.string().optional(),
  order: z.number(),
});

const workflowFormSchema = z.object({
  name: z.string().min(1, 'Workflow name is required').trim(),
  description: z.string().optional(),
  projectIds: z.array(z.string()).min(1, 'Please select at least one project'),
  steps: z.array(workflowStepSchema),
  rating: z.number().min(1).max(5),
  reviewNotes: z.string().optional(),
});

type WorkflowFormValues = z.infer<typeof workflowFormSchema>;

interface WorkflowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workflow?: Workflow | null;
}

export function WorkflowDialog({ open, onOpenChange, workflow }: WorkflowDialogProps) {
  const { data, addWorkflow, updateWorkflow } = useApp();

  const form = useForm<WorkflowFormValues>({
    resolver: zodResolver(workflowFormSchema),
    defaultValues: {
      name: '',
      description: '',
      projectIds: [],
      steps: [],
      rating: 3,
      reviewNotes: '',
    },
  });

  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: 'steps',
  });

  // Watch form values for controlled components
  const projectIds = form.watch('projectIds');
  const rating = form.watch('rating');

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      if (workflow) {
        form.reset({
          name: workflow.name,
          description: workflow.description || '',
          projectIds: workflow.projectIds,
          steps: workflow.steps,
          rating: workflow.rating || 3,
          reviewNotes: workflow.reviewNotes || '',
        });
      } else {
        form.reset({
          name: '',
          description: '',
          projectIds: [],
          steps: [],
          rating: 3,
          reviewNotes: '',
        });
      }
    }
  }, [open, workflow, form]);

  const handleAddStep = () => {
    const newStep: WorkflowStep = {
      id: generateId(),
      toolId: '',
      promptId: '',
      notes: '',
      order: fields.length,
    };
    append(newStep);
  };

  const handleRemoveStep = (index: number) => {
    remove(index);
    // Update order for remaining steps
    const currentSteps = form.getValues('steps');
    currentSteps.forEach((step, idx) => {
      form.setValue(`steps.${idx}.order`, idx);
    });
  };

  const handleMoveStep = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= fields.length) return;

    move(index, targetIndex);

    // Update order for all steps
    const currentSteps = form.getValues('steps');
    currentSteps.forEach((step, idx) => {
      form.setValue(`steps.${idx}.order`, idx);
    });
  };

  const toggleProject = (projectId: string) => {
    const currentProjectIds = form.getValues('projectIds');
    if (currentProjectIds.includes(projectId)) {
      form.setValue('projectIds', currentProjectIds.filter(id => id !== projectId));
    } else {
      form.setValue('projectIds', [...currentProjectIds, projectId]);
    }
  };

  const removeProject = (projectId: string) => {
    const currentProjectIds = form.getValues('projectIds');
    form.setValue('projectIds', currentProjectIds.filter(id => id !== projectId));
  };

  const onSubmit = (values: WorkflowFormValues) => {
    if (workflow) {
      updateWorkflow({
        ...workflow,
        name: values.name,
        description: values.description || undefined,
        projectIds: values.projectIds,
        steps: values.steps,
        rating: values.rating,
        reviewNotes: values.reviewNotes || undefined,
      });
      toast.success('Workflow updated successfully');
    } else {
      addWorkflow({
        name: values.name,
        description: values.description || undefined,
        projectIds: values.projectIds,
        steps: values.steps,
        rating: values.rating,
        reviewNotes: values.reviewNotes || undefined,
      });
      toast.success('Workflow created successfully');
    }

    onOpenChange(false);
  };

  const activeProjects = data.projects.filter(p => !p.archived);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col flex-1 min-h-0">
          <DialogHeader>
            <DialogTitle>{workflow ? 'Edit Workflow' : 'Create New Workflow'}</DialogTitle>
            <DialogDescription>
              {workflow ? 'Update your workflow details below.' : 'Build a sequential workflow by adding steps.'}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto pr-4">
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Workflow Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., Debug Production Bug #T-1337"
                  {...form.register('name')}
                  autoFocus
                />
                <FormFieldError error={form.formState.errors.name} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="What is this workflow for?"
                  {...form.register('description')}
                  rows={2}
                />
                <FormFieldError error={form.formState.errors.description} />
              </div>

              <div className="space-y-2">
                <Label>Projects * (select one or more)</Label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {projectIds.map(projectId => {
                    const project = activeProjects.find(p => p.id === projectId);
                    if (!project) return null;
                    return (
                      <Badge key={projectId} variant="secondary" className="flex items-center gap-1">
                        {project.name}
                        <button
                          type="button"
                          onClick={() => removeProject(projectId)}
                          className="ml-1 hover:bg-muted rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    );
                  })}
                  {projectIds.length === 0 && (
                    <span className="text-sm text-muted-foreground">No projects selected</span>
                  )}
                </div>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button type="button" variant="outline" size="sm">
                      <Plus className="h-4 w-4 mr-1" />
                      Add Project
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[300px] p-3">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Select Projects</Label>
                      {activeProjects.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No projects available</p>
                      ) : (
                        <div className="space-y-2 max-h-[300px] overflow-y-auto">
                          {activeProjects.map(project => (
                            <div key={project.id} className="flex items-center space-x-2">
                              <Checkbox
                                id={`project-${project.id}`}
                                checked={projectIds.includes(project.id)}
                                onCheckedChange={() => toggleProject(project.id)}
                              />
                              <label
                                htmlFor={`project-${project.id}`}
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                              >
                                {project.name}
                              </label>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </PopoverContent>
                </Popover>
                <FormFieldError error={form.formState.errors.projectIds} />
              </div>

              <div className="space-y-2">
                <Label>Workflow Steps</Label>

                {fields.length === 0 ? (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-8">
                      <p className="text-sm text-muted-foreground mb-3">No steps yet</p>
                      <Button type="button" size="sm" onClick={handleAddStep}>
                        <Plus className="h-4 w-4 mr-1" />
                        Add First Step
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {fields.map((field, index) => (
                      <Card key={field.id}>
                        <CardContent className="pt-4">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">Step {index + 1}</span>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleMoveStep(index, 'up')}
                                  disabled={index === 0}
                                >
                                  <MoveUp className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleMoveStep(index, 'down')}
                                  disabled={index === fields.length - 1}
                                >
                                  <MoveDown className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleRemoveStep(index)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <Label className="text-xs flex items-center gap-1">
                                  <Wrench className="h-3 w-3" />
                                  Tool *
                                </Label>
                                <Select
                                  value={form.watch(`steps.${index}.toolId`)}
                                  onValueChange={(value) => form.setValue(`steps.${index}.toolId`, value)}
                                >
                                  <SelectTrigger className="h-9">
                                    <SelectValue placeholder="Select tool" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {data.tools.map(tool => (
                                      <SelectItem key={tool.id} value={tool.id}>
                                        {tool.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormFieldError error={form.formState.errors.steps?.[index]?.toolId} />
                              </div>

                              <div className="space-y-1.5">
                                <Label className="text-xs flex items-center gap-1">
                                  <FileText className="h-3 w-3" />
                                  Prompt *
                                </Label>
                                <Select
                                  value={form.watch(`steps.${index}.promptId`)}
                                  onValueChange={(value) => {
                                    form.setValue(`steps.${index}.promptId`, value);
                                    // Clear version when changing prompt
                                    form.setValue(`steps.${index}.promptVersionId`, '');
                                  }}
                                >
                                  <SelectTrigger className="h-9">
                                    <SelectValue placeholder="Select prompt" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {data.prompts.map(prompt => (
                                      <SelectItem key={prompt.id} value={prompt.id}>
                                        {prompt.title}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormFieldError error={form.formState.errors.steps?.[index]?.promptId} />
                              </div>
                            </div>

                            {form.watch(`steps.${index}.promptId`) && (() => {
                              const selectedPrompt = data.prompts.find(p => p.id === form.watch(`steps.${index}.promptId`));
                              if (!selectedPrompt || selectedPrompt.versions.length <= 1) return null;

                              return (
                                <div className="space-y-1.5">
                                  <Label className="text-xs">Prompt Version (Optional)</Label>
                                  <Select
                                    value={form.watch(`steps.${index}.promptVersionId`) || 'latest'}
                                    onValueChange={(value) =>
                                      form.setValue(`steps.${index}.promptVersionId`, value === 'latest' ? '' : value)
                                    }
                                  >
                                    <SelectTrigger className="h-9">
                                      <SelectValue placeholder="Use latest version" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="latest">
                                        Latest (always current) - v{selectedPrompt.versions.find(v => v.id === selectedPrompt.currentVersionId)?.versionNumber}
                                      </SelectItem>
                                      {[...selectedPrompt.versions]
                                        .sort((a, b) => b.versionNumber - a.versionNumber)
                                        .map(version => (
                                          <SelectItem key={version.id} value={version.id}>
                                            Pin to v{version.versionNumber} (Rating: {version.rating}/5)
                                          </SelectItem>
                                        ))}
                                    </SelectContent>
                                  </Select>
                                  {form.watch(`steps.${index}.promptVersionId`) && (
                                    <p className="text-xs text-muted-foreground">
                                      This step will always use the selected version, even if the prompt is updated.
                                    </p>
                                  )}
                                </div>
                              );
                            })()}

                            <div className="space-y-1.5">
                              <Label htmlFor={`notes-${index}`} className="text-xs">
                                Notes (Optional)
                              </Label>
                              <Textarea
                                id={`notes-${index}`}
                                placeholder="Output, results, or key insights..."
                                {...form.register(`steps.${index}.notes`)}
                                rows={2}
                                className="text-sm"
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}

                    <Button type="button" size="sm" variant="outline" onClick={handleAddStep} className="w-full">
                      <Plus className="h-4 w-4 mr-1" />
                      Add Step
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Effectiveness Rating (1-5) *</Label>
                <StarRating
                  rating={rating}
                  onRatingChange={(value) => form.setValue('rating', value)}
                  size="lg"
                  showLabel
                />
                <FormFieldError error={form.formState.errors.rating} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reviewNotes">Review Notes (Optional)</Label>
                <Textarea
                  id="reviewNotes"
                  placeholder="e.g., This workflow successfully resolved 3/3 similar issues"
                  {...form.register('reviewNotes')}
                  rows={3}
                />
                <FormFieldError error={form.formState.errors.reviewNotes} />
              </div>
            </div>
          </div>

          <DialogFooter className="mt-4 flex-shrink-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {workflow ? 'Update' : 'Create'} Workflow
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
