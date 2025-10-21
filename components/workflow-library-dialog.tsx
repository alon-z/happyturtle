'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useApp } from '@/lib/context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GitBranch, Star, Plus, Check } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useState } from 'react';
import { Input } from '@/components/ui/input';

interface WorkflowLibraryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
}

export function WorkflowLibraryDialog({ open, onOpenChange, projectId }: WorkflowLibraryDialogProps) {
  const { data, updateWorkflow } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWorkflowIds, setSelectedWorkflowIds] = useState<Set<string>>(new Set());

  // Get workflows NOT currently associated with this project
  const availableWorkflows = data.workflows.filter(w => !w.projectIds.includes(projectId));

  // Filter by search
  const filteredWorkflows = availableWorkflows.filter(workflow => {
    if (!searchQuery) return true;
    return workflow.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           workflow.description?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const toggleWorkflow = (workflowId: string) => {
    const newSet = new Set(selectedWorkflowIds);
    if (newSet.has(workflowId)) {
      newSet.delete(workflowId);
    } else {
      newSet.add(workflowId);
    }
    setSelectedWorkflowIds(newSet);
  };

  const handleAddWorkflows = () => {
    if (selectedWorkflowIds.size === 0) {
      toast.error('Please select at least one workflow');
      return;
    }

    // Update each selected workflow to include this project
    selectedWorkflowIds.forEach(workflowId => {
      const workflow = data.workflows.find(w => w.id === workflowId);
      if (workflow) {
        updateWorkflow({
          ...workflow,
          projectIds: [...workflow.projectIds, projectId],
        });
      }
    });

    toast.success(`Added ${selectedWorkflowIds.size} workflow${selectedWorkflowIds.size > 1 ? 's' : ''} to project`);
    setSelectedWorkflowIds(new Set());
    setSearchQuery('');
    onOpenChange(false);
  };

  const StarRating = ({ rating }: { rating: number }) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3 w-3 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      if (!isOpen) {
        setSelectedWorkflowIds(new Set());
        setSearchQuery('');
      }
      onOpenChange(isOpen);
    }}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            Add Workflows from Library
          </DialogTitle>
          <DialogDescription>
            Select existing workflows to add to this project. Workflows can be associated with multiple projects.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="Search workflows..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          {selectedWorkflowIds.size > 0 && (
            <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-lg">
              <Badge variant="default">{selectedWorkflowIds.size} selected</Badge>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSelectedWorkflowIds(new Set())}
              >
                Clear selection
              </Button>
            </div>
          )}
        </div>

        <ScrollArea className="flex-1 pr-4">
          {filteredWorkflows.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <GitBranch className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-2">
                  {availableWorkflows.length === 0
                    ? 'No workflows available'
                    : 'No workflows found'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {availableWorkflows.length === 0
                    ? 'All workflows are already added to this project or create a new workflow'
                    : 'Try adjusting your search query'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3 py-2">
              {filteredWorkflows.map(workflow => {
                const isSelected = selectedWorkflowIds.has(workflow.id);
                const projects = data.projects.filter(p => workflow.projectIds.includes(p.id));

                return (
                  <Card
                    key={workflow.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      isSelected ? 'border-primary shadow-md' : ''
                    }`}
                    onClick={() => toggleWorkflow(workflow.id)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="flex items-center gap-2 text-lg">
                            <GitBranch className="h-4 w-4" />
                            {workflow.name}
                            {isSelected && (
                              <Badge variant="default" className="flex items-center gap-1">
                                <Check className="h-3 w-3" />
                                Selected
                              </Badge>
                            )}
                          </CardTitle>
                          {workflow.description && (
                            <CardDescription className="mt-1">
                              {workflow.description}
                            </CardDescription>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex items-center gap-3">
                        <StarRating rating={workflow.rating || 3} />
                        <span className="text-xs text-muted-foreground">({workflow.rating || 3}/5)</span>
                        <Badge variant="outline" className="text-xs">
                          {workflow.steps.length} steps
                        </Badge>
                      </div>

                      {projects.length > 0 && (
                        <div className="text-xs text-muted-foreground">
                          Currently in: {projects.map(p => p.name).join(', ')}
                        </div>
                      )}

                      <div className="text-xs text-muted-foreground">
                        Updated {format(new Date(workflow.updatedAt), 'MMM d, yyyy')}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </ScrollArea>

        <DialogFooter className="flex-shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSelectedWorkflowIds(new Set());
              setSearchQuery('');
              onOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleAddWorkflows}
            disabled={selectedWorkflowIds.size === 0}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add {selectedWorkflowIds.size > 0 ? `${selectedWorkflowIds.size} ` : ''}Workflow
            {selectedWorkflowIds.size !== 1 ? 's' : ''}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
