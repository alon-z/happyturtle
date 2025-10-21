'use client';

import { MainLayout } from '@/components/main-layout';
import { useApp } from '@/lib/context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Layers, Pencil, Trash2, Folder } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { useState } from 'react';
import { TechStackDialog } from '@/components/tech-stack-dialog';
import { DeleteConfirmationDialog } from '@/components/delete-confirmation-dialog';
import { TechStack } from '@/lib/types';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StarRating } from '@/components/star-rating';
import { PageHeader } from '@/components/page-header';

export default function TechStackPage() {
  const { data, deleteTechStack } = useApp();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTechStack, setEditingTechStack] = useState<TechStack | null>(null);
  const [deletingTechStack, setDeletingTechStack] = useState<TechStack | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');

  // Get all unique tags and categories
  const allTags = Array.from(new Set(data.techStack.flatMap(t => t.tags || []))).sort();
  const allCategories = Array.from(new Set(data.techStack.map(t => t.category))).sort();

  // Filter tech stack
  const filteredTechStack = data.techStack.filter(tech => {
    const matchesSearch =
      tech.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tech.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tech.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      tech.notes.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tech.tags || []).some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTag = selectedTag === 'all' || (tech.tags || []).includes(selectedTag);
    const matchesCategory = selectedCategory === 'all' || tech.category === selectedCategory;

    const matchesProject =
      selectedProject === 'all' ||
      (selectedProject === 'unassigned' ? !tech.projectId : tech.projectId === selectedProject);

    const matchesRating =
      ratingFilter === 'all' ||
      tech.rating >= parseInt(ratingFilter);

    return matchesSearch && matchesTag && matchesCategory && matchesProject && matchesRating;
  });

  const sortedTechStack = [...filteredTechStack].sort((a, b) => b.rating - a.rating);

  const handleDelete = () => {
    if (deletingTechStack) {
      deleteTechStack(deletingTechStack.id);
      toast.success('Tech stack item deleted successfully');
      setDeletingTechStack(null);
    }
  };

  const TechStackCard = ({ tech }: { tech: TechStack }) => {
    const project = tech.projectId ? data.projects.find(p => p.id === tech.projectId) : null;

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2 mb-2">
                <Layers className="h-5 w-5" />
                {tech.name}
              </CardTitle>
              <div className="flex items-center gap-3 mb-2">
                <Badge variant="outline" className="text-xs">{tech.category}</Badge>
                <StarRating rating={tech.rating} readonly size="sm" />
                <span className="text-xs text-muted-foreground">({tech.rating}/5)</span>
              </div>
              {tech.description && (
                <p className="text-sm text-muted-foreground mb-2">{tech.description}</p>
              )}
              {project && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                  <Folder className="h-3 w-3" />
                  {project.name}
                </div>
              )}
              {(tech.tags || []).length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {tech.tags.map(tag => (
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
                onClick={() => setEditingTechStack(tech)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDeletingTechStack(tech)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <CardDescription className="whitespace-pre-wrap line-clamp-3">{tech.notes}</CardDescription>
          <div className="mt-4 text-xs text-muted-foreground">
            Updated {format(new Date(tech.updatedAt), 'MMM d, yyyy')}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <MainLayout>
      <PageHeader
        title="Tech Stack Library"
        description="Manage technologies like Shadcn, Tanstack, Drizzle, etc."
        actionLabel="Add Tech Stack"
        onAction={() => setIsCreateDialogOpen(true)}
      />

      <div className="space-y-4 mb-6">
        <Input
          placeholder="Search tech stack by name, category, description, notes, or tags..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-md"
        />

        <div className="flex flex-wrap gap-3">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {allCategories.map(category => (
                <SelectItem key={category} value={category}>{category}</SelectItem>
              ))}
            </SelectContent>
          </Select>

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

          {(selectedTag !== 'all' || selectedCategory !== 'all' || selectedProject !== 'all' || ratingFilter !== 'all' || searchQuery) && (
            <Button
              variant="outline"
              onClick={() => {
                setSelectedTag('all');
                setSelectedCategory('all');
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

      {sortedTechStack.length === 0 ? (
        <EmptyState
          icon={Layers}
          title={searchQuery || selectedTag !== 'all' || selectedCategory !== 'all' || selectedProject !== 'all' || ratingFilter !== 'all'
            ? 'No tech stack items found'
            : 'No tech stack items yet'}
          description={searchQuery || selectedTag !== 'all' || selectedCategory !== 'all' || selectedProject !== 'all' || ratingFilter !== 'all'
            ? 'Try adjusting your filters'
            : 'Add your first tech stack item to get started'}
          actionLabel="Add Tech Stack"
          onAction={() => setIsCreateDialogOpen(true)}
          showAction={!searchQuery && selectedTag === 'all' && selectedCategory === 'all' && selectedProject === 'all' && ratingFilter === 'all'}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedTechStack.map(tech => (
            <TechStackCard key={tech.id} tech={tech} />
          ))}
        </div>
      )}

      <TechStackDialog
        open={isCreateDialogOpen || !!editingTechStack}
        onOpenChange={(open) => {
          if (!open) {
            setIsCreateDialogOpen(false);
            setEditingTechStack(null);
          }
        }}
        techStack={editingTechStack}
      />

      <DeleteConfirmationDialog
        open={!!deletingTechStack}
        onOpenChange={() => setDeletingTechStack(null)}
        onConfirm={handleDelete}
        title="Delete Tech Stack Item"
        itemName={deletingTechStack?.name}
      />
    </MainLayout>
  );
}
