'use client';

import { MainLayout } from '@/components/main-layout';
import { useApp } from '@/lib/context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Pencil, Trash2, Code2, Folder, GitBranch, History } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { useState, useMemo } from 'react';
import { PromptDialog } from '@/components/prompt-dialog';
import { PromptVersionHistory } from '@/components/prompt-version-history';
import { DeleteConfirmationDialog } from '@/components/delete-confirmation-dialog';
import { Prompt } from '@/lib/types';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StarRating } from '@/components/star-rating';
import { PageHeader } from '@/components/page-header';

export default function PromptsPage() {
  const { data, deletePrompt } = useApp();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);
  const [deletingPrompt, setDeletingPrompt] = useState<Prompt | null>(null);
  const [versionHistoryPrompt, setVersionHistoryPrompt] = useState<Prompt | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');

  // Memoize expensive computations: create map of prompt relationships
  const promptRelationships = useMemo(() => {
    const relationships = new Map<string, { workflowCount: number; workflows: typeof data.workflows }>();

    data.prompts.forEach(prompt => {
      const workflowsUsingPrompt = data.workflows.filter(w =>
        w.steps.some(s => s.promptId === prompt.id)
      );

      relationships.set(prompt.id, {
        workflowCount: workflowsUsingPrompt.length,
        workflows: workflowsUsingPrompt,
      });
    });

    return relationships;
  }, [data.prompts, data.workflows]);

  // Get all unique tags - memoized
  const allTags = useMemo(() =>
    Array.from(new Set(data.prompts.flatMap(p => p.tags))).sort(),
    [data.prompts]
  );

  // Filter prompts - memoized based on filter values
  const filteredPrompts = useMemo(() => {
    return data.prompts.filter(prompt => {
      const currentVersion = prompt.versions.find(v => v.id === prompt.currentVersionId);
      if (!currentVersion) return false;

      const matchesSearch =
        prompt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        currentVersion.promptText.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prompt.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesTag = selectedTag === 'all' || prompt.tags.includes(selectedTag);

      const matchesProject =
        selectedProject === 'all' ||
        (selectedProject === 'unassigned' ? !prompt.projectId : prompt.projectId === selectedProject);

      const matchesRating =
        ratingFilter === 'all' ||
        currentVersion.rating >= parseInt(ratingFilter);

      return matchesSearch && matchesTag && matchesProject && matchesRating;
    });
  }, [data.prompts, searchQuery, selectedTag, selectedProject, ratingFilter]);

  // Sort prompts - memoized
  const sortedPrompts = useMemo(() =>
    [...filteredPrompts].sort((a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    ),
    [filteredPrompts]
  );

  const handleDelete = () => {
    if (deletingPrompt) {
      deletePrompt(deletingPrompt.id);
      toast.success('Prompt deleted successfully');
      setDeletingPrompt(null);
    }
  };

  const PromptCard = ({ prompt }: { prompt: Prompt }) => {
    const project = prompt.projectId ? data.projects.find(p => p.id === prompt.projectId) : null;
    const currentVersion = prompt.versions.find(v => v.id === prompt.currentVersionId);

    // Use memoized relationship data instead of recalculating
    const relationship = promptRelationships.get(prompt.id);
    const workflowsUsingPrompt = relationship?.workflows || [];

    if (!currentVersion) return null;

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2 mb-2">
                <FileText className="h-5 w-5" />
                {prompt.title}
              </CardTitle>
              <div className="flex items-center gap-3 mb-2">
                <StarRating rating={currentVersion.rating} readonly size="sm" />
                <span className="text-xs text-muted-foreground">({currentVersion.rating}/5)</span>
                {prompt.versions.length > 1 && (
                  <Badge variant="outline" className="text-xs">
                    v{currentVersion.versionNumber}
                  </Badge>
                )}
              </div>
              {project && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                  <Folder className="h-3 w-3" />
                  {project.name}
                </div>
              )}
              <div className="flex flex-wrap gap-1">
                {prompt.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              {prompt.versions.length > 1 && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setVersionHistoryPrompt(prompt)}
                  title="View version history"
                >
                  <History className="h-4 w-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setEditingPrompt(prompt)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDeletingPrompt(prompt)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <CardDescription className="whitespace-pre-wrap line-clamp-3 mb-3">
            {currentVersion.promptText}
          </CardDescription>
          {currentVersion.codeContext && (
            <div className="mb-3 p-2 bg-muted rounded text-xs flex items-center gap-2">
              <Code2 className="h-3 w-3" />
              <span className="text-muted-foreground">Includes code context</span>
            </div>
          )}
          {currentVersion.reviewNotes && (
            <div className="text-xs text-muted-foreground italic mb-3">
              Note: {currentVersion.reviewNotes}
            </div>
          )}
          {workflowsUsingPrompt.length > 0 && (
            <div className="mb-3 p-2 bg-muted rounded text-xs">
              <div className="flex items-center gap-1 mb-1 font-medium">
                <GitBranch className="h-3 w-3" />
                <span>Used in {workflowsUsingPrompt.length} workflow{workflowsUsingPrompt.length > 1 ? 's' : ''}</span>
              </div>
              <div className="text-muted-foreground">
                {workflowsUsingPrompt.slice(0, 2).map(w => {
                  const workflowProjects = data.projects.filter(p => w.projectIds.includes(p.id));
                  return (
                    <div key={w.id} className="truncate">
                      • {w.name} {workflowProjects.length > 0 && `(${workflowProjects.map(p => p.name).join(', ')})`}
                    </div>
                  );
                })}
                {workflowsUsingPrompt.length > 2 && (
                  <div className="text-muted-foreground">
                    +{workflowsUsingPrompt.length - 2} more
                  </div>
                )}
              </div>
            </div>
          )}
          <div className="text-xs text-muted-foreground">
            Updated {format(new Date(prompt.updatedAt), 'MMM d, yyyy')}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <MainLayout>
      <PageHeader
        title="Prompts Repository"
        description="Your collection of reusable prompts with tags and ratings"
        actionLabel="New Prompt"
        onAction={() => setIsCreateDialogOpen(true)}
      />

      <div className="space-y-4 mb-6">
        <Input
          placeholder="Search prompts by title, content, or tags..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-md"
        />

        <div className="flex flex-wrap gap-3">
          <Select value={selectedTag} onValueChange={setSelectedTag}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by tag" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All tags</SelectItem>
              {allTags.map(tag => (
                <SelectItem key={tag} value={tag}>{tag}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by project" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All projects</SelectItem>
              <SelectItem value="unassigned">Unassigned</SelectItem>
              {data.projects.filter(p => !p.archived).map(project => (
                <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={ratingFilter} onValueChange={setRatingFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by rating" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All ratings</SelectItem>
              <SelectItem value="5">5 stars</SelectItem>
              <SelectItem value="4">4+ stars</SelectItem>
              <SelectItem value="3">3+ stars</SelectItem>
              <SelectItem value="2">2+ stars</SelectItem>
            </SelectContent>
          </Select>

          {(selectedTag !== 'all' || selectedProject !== 'all' || ratingFilter !== 'all' || searchQuery) && (
            <Button
              variant="outline"
              onClick={() => {
                setSelectedTag('all');
                setSelectedProject('all');
                setRatingFilter('all');
                setSearchQuery('');
              }}
            >
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {sortedPrompts.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={searchQuery || selectedTag !== 'all' || selectedProject !== 'all' || ratingFilter !== 'all'
            ? 'No prompts found'
            : 'No prompts yet'}
          description={searchQuery || selectedTag !== 'all' || selectedProject !== 'all' || ratingFilter !== 'all'
            ? 'Try adjusting your filters'
            : 'Create your first prompt to get started'}
          actionLabel="New Prompt"
          onAction={() => setIsCreateDialogOpen(true)}
          showAction={!searchQuery && selectedTag === 'all' && selectedProject === 'all' && ratingFilter === 'all'}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedPrompts.map(prompt => (
            <PromptCard key={prompt.id} prompt={prompt} />
          ))}
        </div>
      )}

      <PromptDialog
        open={isCreateDialogOpen || !!editingPrompt}
        onOpenChange={(open) => {
          if (!open) {
            setIsCreateDialogOpen(false);
            setEditingPrompt(null);
          }
        }}
        prompt={editingPrompt}
      />

      <PromptVersionHistory
        open={!!versionHistoryPrompt}
        onOpenChange={(open) => {
          if (!open) setVersionHistoryPrompt(null);
        }}
        prompt={versionHistoryPrompt}
      />

      <DeleteConfirmationDialog
        open={!!deletingPrompt}
        onOpenChange={() => setDeletingPrompt(null)}
        onConfirm={handleDelete}
        title="Delete Prompt"
        itemName={deletingPrompt?.title}
      />
    </MainLayout>
  );
}
