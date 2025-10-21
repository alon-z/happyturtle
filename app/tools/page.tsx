'use client';

import { MainLayout } from '@/components/main-layout';
import { useApp } from '@/lib/context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Wrench, Pencil, Trash2, Folder } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { useState, useMemo } from 'react';
import { ToolDialog } from '@/components/tool-dialog';
import { DeleteConfirmationDialog } from '@/components/delete-confirmation-dialog';
import { AITool } from '@/lib/types';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StarRating } from '@/components/star-rating';
import { PageHeader } from '@/components/page-header';
import { useEntityFilters } from '@/lib/hooks/use-entity-filters';

export default function ToolsPage() {
  const { data, deleteTool } = useApp();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTool, setEditingTool] = useState<AITool | null>(null);
  const [deletingTool, setDeletingTool] = useState<AITool | null>(null);

  // Use the entity filters hook
  const [filteredTools, filters] = useEntityFilters(data.tools, {
    searchFields: ['name', 'notes', 'reviewNotes', 'tags'],
    supportsTags: true,
    supportsProject: true,
    supportsRating: true,
  });

  // Get all unique tags - memoized
  const allTags = useMemo(() =>
    Array.from(new Set(data.tools.flatMap(t => t.tags || []))).sort(),
    [data.tools]
  );

  // Sort tools - memoized
  const sortedTools = useMemo(() =>
    [...filteredTools].sort((a, b) => b.rating - a.rating),
    [filteredTools]
  );

  const handleDelete = () => {
    if (deletingTool) {
      deleteTool(deletingTool.id);
      toast.success('Tool deleted successfully');
      setDeletingTool(null);
    }
  };

  const ToolCard = ({ tool }: { tool: AITool }) => {
    const project = tool.projectId ? data.projects.find(p => p.id === tool.projectId) : null;

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2 mb-2">
                <Wrench className="h-5 w-5" />
                {tool.name}
              </CardTitle>
              <div className="flex items-center gap-3 mb-2">
                <StarRating rating={tool.rating} readonly size="sm" />
                <span className="text-xs text-muted-foreground">({tool.rating}/5)</span>
              </div>
              {project && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                  <Folder className="h-3 w-3" />
                  {project.name}
                </div>
              )}
              {(tool.tags || []).length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {tool.tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setEditingTool(tool)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDeletingTool(tool)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {tool.notes && (
            <div className="mb-3">
              <div className="text-xs font-semibold text-muted-foreground mb-1">Technical Notes</div>
              <CardDescription className="whitespace-pre-wrap line-clamp-2">{tool.notes}</CardDescription>
            </div>
          )}
          {tool.reviewNotes && (
            <div className="mb-3">
              <div className="text-xs font-semibold text-muted-foreground mb-1">Review</div>
              <CardDescription className="whitespace-pre-wrap line-clamp-2">{tool.reviewNotes}</CardDescription>
            </div>
          )}
          <div className="mt-4 text-xs text-muted-foreground">
            Updated {format(new Date(tool.updatedAt), 'MMM d, yyyy')}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <MainLayout>
      <PageHeader
        title="AI Tools Library"
        description="Your personal catalog of AI tools with ratings and technical notes"
        actionLabel="Add Tool"
        onAction={() => setIsCreateDialogOpen(true)}
      />

      <div className="space-y-4 mb-6">
        <Input
          placeholder="Search tools by name, notes, reviews, or tags..."
          value={filters.searchQuery}
          onChange={(e) => filters.setSearchQuery(e.target.value)}
          className="max-w-md"
        />

        <div className="flex flex-wrap gap-3">
          <Select value={filters.selectedTag} onValueChange={filters.setSelectedTag}>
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

          <Select value={filters.selectedProject} onValueChange={filters.setSelectedProject}>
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

          <Select value={filters.ratingFilter} onValueChange={filters.setRatingFilter}>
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

          {filters.hasActiveFilters && (
            <Button
              variant="outline"
              onClick={filters.clearFilters}
            >
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {sortedTools.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title={filters.hasActiveFilters
            ? 'No tools found'
            : 'No AI tools yet'}
          description={filters.hasActiveFilters
            ? 'Try adjusting your filters'
            : 'Add your first AI tool to get started'}
          actionLabel="Add Tool"
          onAction={() => setIsCreateDialogOpen(true)}
          showAction={!filters.hasActiveFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedTools.map(tool => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      )}

      <ToolDialog
        open={isCreateDialogOpen || !!editingTool}
        onOpenChange={(open) => {
          if (!open) {
            setIsCreateDialogOpen(false);
            setEditingTool(null);
          }
        }}
        tool={editingTool}
      />

      <DeleteConfirmationDialog
        open={!!deletingTool}
        onOpenChange={() => setDeletingTool(null)}
        onConfirm={handleDelete}
        title="Delete Tool"
        itemName={deletingTool?.name}
      />
    </MainLayout>
  );
}
