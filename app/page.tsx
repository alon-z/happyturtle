'use client';

import { MainLayout } from '@/components/main-layout';
import { useApp } from '@/lib/context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Plus, Archive, FolderOpen, Pencil, Trash2, ArchiveRestore } from 'lucide-react';
import { useState } from 'react';
import { ProjectDialog } from '@/components/project-dialog';
import { DeleteConfirmationDialog } from '@/components/delete-confirmation-dialog';
import { Project } from '@/lib/types';
import { toast } from 'sonner';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { PageHeader } from '@/components/page-header';

export default function ProjectsPage() {
  const { data, deleteProject, archiveProject, unarchiveProject } = useApp();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  const activeProjects = data.projects.filter(p => !p.archived);
  const archivedProjects = data.projects.filter(p => p.archived);

  const handleDelete = () => {
    if (deletingProject) {
      deleteProject(deletingProject.id);
      toast.success('Project deleted successfully');
      setDeletingProject(null);
    }
  };

  const handleArchive = (project: Project) => {
    archiveProject(project.id);
    toast.success('Project archived successfully');
  };

  const handleUnarchive = (project: Project) => {
    unarchiveProject(project.id);
    toast.success('Project restored successfully');
  };

  const ProjectCard = ({ project, isArchived }: { project: Project; isArchived: boolean }) => {
    const workflows = data.workflows.filter(w => w.projectIds.includes(project.id));
    const prompts = data.prompts.filter(p => p.projectId === project.id);

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2">
                <FolderOpen className="h-5 w-5" />
                {project.name}
              </CardTitle>
              <CardDescription className="mt-2">{project.description}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <span>{workflows.length} workflows</span>
            <span>{prompts.length} prompts</span>
          </div>
          <div className="mt-2 text-xs text-muted-foreground">
            Updated {format(new Date(project.updatedAt), 'MMM d, yyyy')}
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Link href={`/projects/${project.id}`}>
            <Button variant="outline" size="sm">
              View Details
            </Button>
          </Link>
          <div className="flex gap-2">
            {!isArchived ? (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setEditingProject(project)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleArchive(project)}
                >
                  <Archive className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setDeletingProject(project)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleUnarchive(project)}
                >
                  <ArchiveRestore className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setDeletingProject(project)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </CardFooter>
      </Card>
    );
  };

  return (
    <MainLayout>
      <PageHeader
        title="Projects"
        description="Organize your AI workflows, prompts, and tools by project"
        actionLabel="New Project"
        onAction={() => setIsCreateDialogOpen(true)}
      />

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">
            Active Projects ({activeProjects.length})
          </TabsTrigger>
          <TabsTrigger value="archived">
            Archived ({archivedProjects.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {activeProjects.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FolderOpen className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-2">No active projects</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Create your first project to get started
                </p>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Project
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeProjects.map(project => (
                <ProjectCard key={project.id} project={project} isArchived={false} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="archived" className="space-y-4">
          {archivedProjects.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Archive className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-2">No archived projects</p>
                <p className="text-sm text-muted-foreground">
                  Archived projects will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {archivedProjects.map(project => (
                <ProjectCard key={project.id} project={project} isArchived={true} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <ProjectDialog
        open={isCreateDialogOpen || !!editingProject}
        onOpenChange={(open) => {
          if (!open) {
            setIsCreateDialogOpen(false);
            setEditingProject(null);
          }
        }}
        project={editingProject}
      />

      <DeleteConfirmationDialog
        open={!!deletingProject}
        onOpenChange={() => setDeletingProject(null)}
        onConfirm={handleDelete}
        title="Delete Project"
        itemName={deletingProject?.name}
        description="This will also delete all associated workflows and unlink prompts. This action cannot be undone."
      />
    </MainLayout>
  );
}
