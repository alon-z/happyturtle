'use client';

import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { MoveUp, MoveDown, Trash2, Wrench, FileText } from 'lucide-react';
import { WorkflowStep } from '@/lib/types';
import { PromptVersionSelector } from './prompt-version-selector';
import { UI_CONSTANTS } from '@/lib/constants';

interface WorkflowStepItemProps {
  step: WorkflowStep;
  index: number;
  totalSteps: number;
  tools: Array<{ id: string; name: string }>;
  prompts: Array<{ id: string; title: string; currentVersionId: string; versions: any[] }>;
  onUpdateStep: (stepId: string, field: keyof WorkflowStep, value: string) => void;
  onMoveStep: (index: number, direction: 'up' | 'down') => void;
  onRemoveStep: (stepId: string) => void;
}

export function WorkflowStepItem({
  step,
  index,
  totalSteps,
  tools,
  prompts,
  onUpdateStep,
  onMoveStep,
  onRemoveStep,
}: WorkflowStepItemProps) {
  const selectedPrompt = prompts.find(p => p.id === step.promptId);

  return (
    <Card>
      <CardContent className="pt-4">
        <div className="space-y-3">
          {/* Step Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">Step {index + 1}</span>
            </div>
            <div className="flex gap-1">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => onMoveStep(index, 'up')}
                disabled={index === 0}
                aria-label={`Move step ${index + 1} up`}
              >
                <MoveUp className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => onMoveStep(index, 'down')}
                disabled={index === totalSteps - 1}
                aria-label={`Move step ${index + 1} down`}
              >
                <MoveDown className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => onRemoveStep(step.id)}
                aria-label={`Remove step ${index + 1}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Tool and Prompt Selection */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs flex items-center gap-1">
                <Wrench className="h-3 w-3" aria-hidden="true" />
                Tool *
              </Label>
              <Select
                value={step.toolId}
                onValueChange={(value) => onUpdateStep(step.id, 'toolId', value)}
              >
                <SelectTrigger className="h-9" aria-label="Select tool">
                  <SelectValue placeholder="Select tool" />
                </SelectTrigger>
                <SelectContent>
                  {tools.map(tool => (
                    <SelectItem key={tool.id} value={tool.id}>
                      {tool.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs flex items-center gap-1">
                <FileText className="h-3 w-3" aria-hidden="true" />
                Prompt *
              </Label>
              <Select
                value={step.promptId}
                onValueChange={(value) => {
                  onUpdateStep(step.id, 'promptId', value);
                  // Clear version when changing prompt
                  onUpdateStep(step.id, 'promptVersionId', '');
                }}
              >
                <SelectTrigger className="h-9" aria-label="Select prompt">
                  <SelectValue placeholder="Select prompt" />
                </SelectTrigger>
                <SelectContent>
                  {prompts.map(prompt => (
                    <SelectItem key={prompt.id} value={prompt.id}>
                      {prompt.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Prompt Version Selector */}
          {selectedPrompt && selectedPrompt.versions.length > 1 && (
            <PromptVersionSelector
              prompt={selectedPrompt}
              selectedVersionId={step.promptVersionId}
              onVersionChange={(versionId) => onUpdateStep(step.id, 'promptVersionId', versionId)}
            />
          )}

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor={`notes-${step.id}`} className="text-xs">
              Notes (Optional)
            </Label>
            <Textarea
              id={`notes-${step.id}`}
              placeholder="Output, results, or key insights..."
              value={step.notes || ''}
              onChange={(e) => onUpdateStep(step.id, 'notes', e.target.value)}
              rows={UI_CONSTANTS.TEXTAREA_ROWS.SMALL}
              className="text-sm"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
