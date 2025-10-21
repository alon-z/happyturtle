'use client';

import { MainLayout } from '@/components/main-layout';
import { useApp } from '@/lib/context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Cloud, Pencil, Trash2, Folder } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { useState } from 'react';
import { ServiceDialog } from '@/components/service-dialog';
import { DeleteConfirmationDialog } from '@/components/delete-confirmation-dialog';
import { Service } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StarRating } from '@/components/star-rating';
import { PageHeader } from '@/components/page-header';
import { useEntityCRUD } from '@/lib/hooks/use-entity-crud';

export default function ServicesPage() {
  const { data, deleteService } = useApp();
  const [crudState, crudActions] = useEntityCRUD<Service>();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');

  // Get all unique tags
  const allTags = Array.from(new Set(data.services.flatMap(s => s.tags || []))).sort();

  // Filter services
  const filteredServices = data.services.filter(service => {
    const matchesSearch =
      service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (service.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.notes.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (service.tags || []).some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTag = selectedTag === 'all' || (service.tags || []).includes(selectedTag);

    const matchesProject =
      selectedProject === 'all' ||
      (selectedProject === 'unassigned' ? !service.projectId : service.projectId === selectedProject);

    const matchesRating =
      ratingFilter === 'all' ||
      service.rating >= parseInt(ratingFilter);

    return matchesSearch && matchesTag && matchesProject && matchesRating;
  });

  const sortedServices = [...filteredServices].sort((a, b) => b.rating - a.rating);

  const ServiceCard = ({ service }: { service: Service }) => {
    const project = service.projectId ? data.projects.find(p => p.id === service.projectId) : null;

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2 mb-2">
                <Cloud className="h-5 w-5" />
                {service.name}
              </CardTitle>
              <div className="flex items-center gap-3 mb-2">
                <StarRating rating={service.rating} readonly size="sm" />
                <span className="text-xs text-muted-foreground">({service.rating}/5)</span>
              </div>
              {service.description && (
                <p className="text-sm text-muted-foreground mb-2">{service.description}</p>
              )}
              {project && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                  <Folder className="h-3 w-3" />
                  {project.name}
                </div>
              )}
              {(service.tags || []).length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {service.tags.map(tag => (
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
                onClick={() => crudActions.openEditDialog(service)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => crudActions.openDeleteDialog(service)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <CardDescription className="whitespace-pre-wrap line-clamp-3">{service.notes}</CardDescription>
          <div className="mt-4 text-xs text-muted-foreground">
            Updated {format(new Date(service.updatedAt), 'MMM d, yyyy')}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <MainLayout>
      <PageHeader
        title="Services Library"
        description="Manage third-party services like Clerk, Supabase, Vercel, etc."
        actionLabel="Add Service"
        onAction={crudActions.openCreateDialog}
      />

      <div className="space-y-4 mb-6">
        <Input
          placeholder="Search services by name, description, notes, or tags..."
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

      {sortedServices.length === 0 ? (
        <EmptyState
          icon={Cloud}
          title={searchQuery || selectedTag !== 'all' || selectedProject !== 'all' || ratingFilter !== 'all'
            ? 'No services found'
            : 'No services yet'}
          description={searchQuery || selectedTag !== 'all' || selectedProject !== 'all' || ratingFilter !== 'all'
            ? 'Try adjusting your filters'
            : 'Add your first service to get started'}
          actionLabel="Add Service"
          onAction={crudActions.openCreateDialog}
          showAction={!searchQuery && selectedTag === 'all' && selectedProject === 'all' && ratingFilter === 'all'}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedServices.map(service => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      )}

      <ServiceDialog
        open={crudState.isCreateDialogOpen || !!crudState.editingEntity}
        onOpenChange={(open) => {
          if (!open) {
            crudActions.closeDialogs();
          }
        }}
        service={crudState.editingEntity}
      />

      <DeleteConfirmationDialog
        open={!!crudState.deletingEntity}
        onOpenChange={crudActions.closeDialogs}
        onConfirm={() => crudActions.handleDelete(deleteService, 'Service deleted successfully')}
        title="Delete Service"
        itemName={crudState.deletingEntity?.name}
      />
    </MainLayout>
  );
}
