'use client';

import { MainLayout } from '@/components/main-layout';
import { useApp } from '@/lib/context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GitBranch, Pencil, Trash2, Folder, ArrowRight, Wrench, FileText } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { useState } from 'react';
import { WorkflowDialog } from '@/components/workflow-dialog';
import { DeleteConfirmationDialog } from '@/components/delete-confirmation-dialog';
import { Workflow } from '@/lib/types';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/star-rating';
import { PageHeader } from '@/components/page-header';

export default function WorkflowsPage() {
  const { data, deleteWorkflow } = useApp();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingWorkflow, setEditingWorkflow] = useState<Workflow | null>(null);
  const [deletingWorkflow, setDeletingWorkflow] = useState<Workflow | null>(null);
  const [selectedProject, setSelectedProject] = useState<string>('all');

  const activeProjects = data.projects.filter(p => !p.archived);

  const filteredWorkflows = selectedProject === 'all'
    ? data.workflows
    : data.workflows.filter(w => w.projectIds.includes(selectedProject));

  const sortedWorkflows = [...filteredWorkflows].sort((a, b) =>
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const handleDelete = () => {
    if (deletingWorkflow) {
      deleteWorkflow(deletingWorkflow.id);
      toast.success('Workflow deleted successfully');
      setDeletingWorkflow(null);
    }
  };

  const WorkflowCard = ({ workflow }: { workflow: Workflow }) => {
    const projects = data.projects.filter(p => workflow.projectIds.includes(p.id));

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2 mb-2">
                <GitBranch className="h-5 w-5" />
                {workflow.name}
              </CardTitle>
              {workflow.description && (
                <CardDescription className="mb-2">{workflow.description}</CardDescription>
              )}
              <div className="flex items-center gap-3 mb-2">
                <StarRating rating={workflow.rating || 3} readonly size="sm" />
                <span className="text-xs text-muted-foreground">({workflow.rating || 3}/5)</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                <Folder className="h-3 w-3" />
                <span>Used in {projects.length} project{projects.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {projects.map(project => (
                  <Badge key={project.id} variant="outline" className="text-xs">
                    {project.name}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setEditingWorkflow(workflow)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDeletingWorkflow(workflow)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Badge variant="outline">{workflow.steps.length} steps</Badge>
            </div>

            {workflow.steps.length > 0 && (
              <div className="space-y-2">
                {workflow.steps.slice(0, 3).map((step, index) => {
                  const tool = data.tools.find(t => t.id === step.toolId);
                  const prompt = data.prompts.find(p => p.id === step.promptId);

                  return (
                    <div key={step.id} className="flex items-start gap-2 text-xs p-2 bg-muted rounded">
                      <div className="flex items-center gap-1 min-w-0 flex-1">
                        <span className="font-medium text-muted-foreground">{index + 1}.</span>
                        <div className="flex items-center gap-1 min-w-0">
                          <Wrench className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate">{tool?.name || 'Unknown Tool'}</span>
                        </div>
                        <ArrowRight className="h-3 w-3 flex-shrink-0" />
                        <div className="flex items-center gap-1 min-w-0">
                          <FileText className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate">{prompt?.title || 'Unknown Prompt'}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {workflow.steps.length > 3 && (
                  <div className="text-xs text-muted-foreground text-center">
                    +{workflow.steps.length - 3} more steps
                  </div>
                )}
              </div>
            )}

            <div className="text-xs text-muted-foreground pt-2 border-t">
              Updated {format(new Date(workflow.updatedAt), 'MMM d, yyyy')}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <MainLayout>
      <PageHeader
        title="Workflows"
        description="Document step-by-step processes combining tools and prompts"
        actionLabel="New Workflow"
        onAction={() => setIsCreateDialogOpen(true)}
      />

      <div className="mb-6">
        <Select value={selectedProject} onValueChange={setSelectedProject}>
          <SelectTrigger className="w-[250px]">
            <SelectValue placeholder="Filter by project" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All projects</SelectItem>
            {activeProjects.map(project => (
              <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {sortedWorkflows.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title={selectedProject === 'all' ? 'No workflows yet' : 'No workflows in this project'}
          description={selectedProject === 'all'
            ? 'Create your first workflow to get started'
            : 'Create a workflow for this project'}
          actionLabel="New Workflow"
          onAction={() => setIsCreateDialogOpen(true)}
          showAction={true}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedWorkflows.map(workflow => (
            <WorkflowCard key={workflow.id} workflow={workflow} />
          ))}
        </div>
      )}

      <WorkflowDialog
        open={isCreateDialogOpen || !!editingWorkflow}
        onOpenChange={(open) => {
          if (!open) {
            setIsCreateDialogOpen(false);
            setEditingWorkflow(null);
          }
        }}
        workflow={editingWorkflow}
      />

      <DeleteConfirmationDialog
        open={!!deletingWorkflow}
        onOpenChange={() => setDeletingWorkflow(null)}
        onConfirm={handleDelete}
        title="Delete Workflow"
        itemName={deletingWorkflow?.name}
      />
    </MainLayout>
  );
}
