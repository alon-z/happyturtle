'use client';

import { MainLayout } from '@/components/main-layout';
import { useApp } from '@/lib/context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, GitBranch, FileText, Pencil, Archive, ArchiveRestore, Plus, Wrench, Star } from 'lucide-react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { ProjectDialog } from '@/components/project-dialog';
import { WorkflowDialog } from '@/components/workflow-dialog';
import { WorkflowLibraryDialog } from '@/components/workflow-library-dialog';
import { PromptDialog } from '@/components/prompt-dialog';
import { ToolDialog } from '@/components/tool-dialog';
import { toast } from 'sonner';
import { StarRating } from '@/components/star-rating';

export default function ProjectDetailPage() {
  const params = useParams();
  const { data, archiveProject, unarchiveProject } = useApp();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isWorkflowDialogOpen, setIsWorkflowDialogOpen] = useState(false);
  const [isWorkflowLibraryOpen, setIsWorkflowLibraryOpen] = useState(false);
  const [isPromptDialogOpen, setIsPromptDialogOpen] = useState(false);
  const [isToolDialogOpen, setIsToolDialogOpen] = useState(false);

  const projectId = params.id as string;
  const project = data.projects.find(p => p.id === projectId);

  if (!project) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center py-12">
          <p className="text-lg font-medium mb-4">Project not found</p>
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Projects
            </Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  const workflows = data.workflows.filter(w => w.projectIds.includes(projectId));
  const prompts = data.prompts.filter(p => p.projectId === projectId);
  const tools = data.tools.filter(t => t.projectId === projectId);

  // Get unique tools used in workflows (excluding directly assigned tools)
  const toolsUsedInWorkflows = new Set(
    workflows.flatMap(w => w.steps.map(s => s.toolId))
  );
  const toolsUsedButNotAssigned = data.tools.filter(t =>
    toolsUsedInWorkflows.has(t.id) && t.projectId !== projectId
  );

  const handleToggleArchive = () => {
    if (project.archived) {
      unarchiveProject(project.id);
      toast.success('Project restored successfully');
    } else {
      archiveProject(project.id);
      toast.success('Project archived successfully');
    }
  };

  return (
    <MainLayout>
      <div className="mb-6">
        <Link href="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Projects
          </Button>
        </Link>
      </div>

      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-4xl font-bold">{project.name}</h1>
              {project.archived && (
                <Badge variant="secondary">Archived</Badge>
              )}
            </div>
            {project.description && (
              <p className="text-muted-foreground text-lg">{project.description}</p>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(true)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <Button variant="outline" onClick={handleToggleArchive}>
              {project.archived ? (
                <>
                  <ArchiveRestore className="mr-2 h-4 w-4" />
                  Restore
                </>
              ) : (
                <>
                  <Archive className="mr-2 h-4 w-4" />
                  Archive
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Workflows</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{workflows.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Prompts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{prompts.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Tools</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tools.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Last Updated</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm">{format(new Date(project.updatedAt), 'MMM d, yyyy')}</div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs defaultValue="workflows" className="space-y-4">
        <TabsList>
          <TabsTrigger value="workflows">Workflows ({workflows.length})</TabsTrigger>
          <TabsTrigger value="prompts">Prompts ({prompts.length})</TabsTrigger>
          <TabsTrigger value="tools">Tools ({tools.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="workflows" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Workflows</h2>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsWorkflowLibraryOpen(true)}>
                <GitBranch className="mr-2 h-4 w-4" />
                Add from Library
              </Button>
              <Button onClick={() => setIsWorkflowDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                New Workflow
              </Button>
            </div>
          </div>

          {workflows.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <GitBranch className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-2">No workflows yet</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Create a workflow to document your process
                </p>
                <Button onClick={() => setIsWorkflowDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  New Workflow
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {workflows.map(workflow => (
                <Card key={workflow.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <GitBranch className="h-5 w-5" />
                      {workflow.name}
                    </CardTitle>
                    {workflow.description && (
                      <CardDescription>{workflow.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="text-sm font-medium mb-3">
                        {workflow.steps.length} steps
                      </div>
                      {workflow.steps.map((step, index) => {
                        const tool = data.tools.find(t => t.id === step.toolId);
                        const prompt = data.prompts.find(p => p.id === step.promptId);

                        return (
                          <div key={step.id} className="p-3 bg-muted rounded space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <span className="font-medium">Step {index + 1}:</span>
                              <div className="flex items-center gap-1">
                                <Wrench className="h-3 w-3" />
                                <span>{tool?.name || 'Unknown Tool'}</span>
                              </div>
                              <span>→</span>
                              <div className="flex items-center gap-1">
                                <FileText className="h-3 w-3" />
                                <span>{prompt?.title || 'Unknown Prompt'}</span>
                              </div>
                            </div>
                            {step.notes && (
                              <p className="text-xs text-muted-foreground italic pl-6">
                                {step.notes}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="prompts" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Prompts</h2>
            <Button onClick={() => setIsPromptDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              New Prompt
            </Button>
          </div>

          {prompts.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-2">No prompts yet</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Add prompts to this project
                </p>
                <Button onClick={() => setIsPromptDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  New Prompt
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {prompts.map(prompt => {
                const currentVersion = prompt.versions.find(v => v.id === prompt.currentVersionId);
                if (!currentVersion) return null;

                return (
                  <Card key={prompt.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        {prompt.title}
                      </CardTitle>
                      <div className="flex items-center gap-3">
                        <StarRating rating={currentVersion.rating} readonly size="sm" />
                        <span className="text-xs text-muted-foreground">({currentVersion.rating}/5)</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="whitespace-pre-wrap line-clamp-3 mb-3">
                        {currentVersion.promptText}
                      </CardDescription>
                      {prompt.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {prompt.tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="tools" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Tools</h2>
            <Button onClick={() => setIsToolDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Tool
            </Button>
          </div>

          {tools.length === 0 && toolsUsedButNotAssigned.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Wrench className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-2">No tools yet</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Add tools to this project
                </p>
                <Button onClick={() => setIsToolDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Tool
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {tools.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Assigned Tools</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {tools.map(tool => (
                      <Card key={tool.id}>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <Wrench className="h-5 w-5" />
                            {tool.name}
                          </CardTitle>
                          <div className="flex items-center gap-3">
                            <StarRating rating={tool.rating} readonly size="sm" />
                            <span className="text-xs text-muted-foreground">({tool.rating}/5)</span>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <CardDescription className="whitespace-pre-wrap line-clamp-3 mb-3">
                            {tool.notes}
                          </CardDescription>
                          {(tool.tags || []).length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {tool.tags.map(tag => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {toolsUsedButNotAssigned.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-muted-foreground">
                    Also Used in Workflows (Not Assigned)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {toolsUsedButNotAssigned.map(tool => (
                      <Card key={tool.id} className="border-dashed">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-muted-foreground">
                            <Wrench className="h-5 w-5" />
                            {tool.name}
                          </CardTitle>
                          <div className="flex items-center gap-3">
                            <StarRating rating={tool.rating} readonly size="sm" />
                            <span className="text-xs text-muted-foreground">({tool.rating}/5)</span>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <CardDescription className="whitespace-pre-wrap line-clamp-3">
                            {tool.notes}
                          </CardDescription>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <ProjectDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        project={project}
      />

      <WorkflowDialog
        open={isWorkflowDialogOpen}
        onOpenChange={setIsWorkflowDialogOpen}
        workflow={null}
      />

      <WorkflowLibraryDialog
        open={isWorkflowLibraryOpen}
        onOpenChange={setIsWorkflowLibraryOpen}
        projectId={projectId}
      />

      <PromptDialog
        open={isPromptDialogOpen}
        onOpenChange={setIsPromptDialogOpen}
        prompt={null}
      />

      <ToolDialog
        open={isToolDialogOpen}
        onOpenChange={setIsToolDialogOpen}
        tool={null}
      />
    </MainLayout>
  );
}
