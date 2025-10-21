'use client';

import { MainLayout } from '@/components/main-layout';
import { useApp } from '@/lib/context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Pencil, Trash2, Cloud, Layers, Wrench, FileText, GitBranch } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { useState } from 'react';
import { TemplateDialog } from '@/components/template-dialog';
import { DeleteConfirmationDialog } from '@/components/delete-confirmation-dialog';
import { Template } from '@/lib/types';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/page-header';

export default function TemplatesPage() {
  const { data, deleteTemplate } = useApp();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [deletingTemplate, setDeletingTemplate] = useState<Template | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');

  // Get all unique tags
  const allTags = Array.from(new Set(data.templates.flatMap(t => t.tags || []))).sort();

  // Filter templates
  const filteredTemplates = data.templates.filter(template => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (template.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (template.tags || []).some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTag = selectedTag === 'all' || (template.tags || []).includes(selectedTag);

    return matchesSearch && matchesTag;
  });

  const sortedTemplates = [...filteredTemplates].sort((a, b) =>
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const handleDelete = () => {
    if (deletingTemplate) {
      deleteTemplate(deletingTemplate.id);
      toast.success('Template deleted successfully');
      setDeletingTemplate(null);
    }
  };

  const TemplateCard = ({ template }: { template: Template }) => {
    const services = template.serviceIds.map(id => data.services.find(s => s.id === id)).filter((s): s is NonNullable<typeof s> => !!s);
    const techStack = template.techStackIds.map(id => data.techStack.find(t => t.id === id)).filter((t): t is NonNullable<typeof t> => !!t);
    const tools = template.toolIds.map(id => data.tools.find(t => t.id === id)).filter((t): t is NonNullable<typeof t> => !!t);
    const prompts = template.promptIds.map(id => data.prompts.find(p => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p);
    const workflows = template.workflowIds.map(id => data.workflows.find(w => w.id === id)).filter((w): w is NonNullable<typeof w> => !!w);

    const totalItems = services.length + techStack.length + tools.length + prompts.length + workflows.length;

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2 mb-2">
                <Package className="h-5 w-5" />
                {template.name}
              </CardTitle>
              {template.description && (
                <p className="text-sm text-muted-foreground mb-3">{template.description}</p>
              )}
              {(template.tags || []).length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {template.tags.map(tag => (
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
                onClick={() => setEditingTemplate(template)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDeletingTemplate(template)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="text-sm text-muted-foreground">
              <strong>{totalItems} items</strong> in this template
            </div>

            {services.length > 0 && (
              <div className="flex items-start gap-2">
                <Cloud className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <div className="text-xs font-medium mb-1">Services ({services.length})</div>
                  <div className="flex flex-wrap gap-1">
                    {services.map(service => (
                      <Badge key={service.id} variant="outline" className="text-xs">
                        {service.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {techStack.length > 0 && (
              <div className="flex items-start gap-2">
                <Layers className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <div className="text-xs font-medium mb-1">Tech Stack ({techStack.length})</div>
                  <div className="flex flex-wrap gap-1">
                    {techStack.map(tech => (
                      <Badge key={tech.id} variant="outline" className="text-xs">
                        {tech.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tools.length > 0 && (
              <div className="flex items-start gap-2">
                <Wrench className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <div className="text-xs font-medium mb-1">Tools ({tools.length})</div>
                  <div className="flex flex-wrap gap-1">
                    {tools.map(tool => (
                      <Badge key={tool.id} variant="outline" className="text-xs">
                        {tool.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {prompts.length > 0 && (
              <div className="flex items-start gap-2">
                <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <div className="text-xs font-medium mb-1">Prompts ({prompts.length})</div>
                  <div className="flex flex-wrap gap-1">
                    {prompts.map(prompt => (
                      <Badge key={prompt.id} variant="outline" className="text-xs">
                        {prompt.title}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {workflows.length > 0 && (
              <div className="flex items-start gap-2">
                <GitBranch className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <div className="text-xs font-medium mb-1">Workflows ({workflows.length})</div>
                  <div className="flex flex-wrap gap-1">
                    {workflows.map(workflow => (
                      <Badge key={workflow.id} variant="outline" className="text-xs">
                        {workflow.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-4 text-xs text-muted-foreground">
              Updated {format(new Date(template.updatedAt), 'MMM d, yyyy')}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <MainLayout>
      <PageHeader
        title="Templates Library"
        description="Save and reuse combinations of services, tech stack, tools, prompts, and workflows"
        actionLabel="Add Template"
        onAction={() => setIsCreateDialogOpen(true)}
      />

      <div className="space-y-4 mb-6">
        <Input
          placeholder="Search templates by name, description, or tags..."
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

          {(selectedTag !== 'all' || searchQuery) && (
            <Button
              variant="outline"
              onClick={() => {
                setSelectedTag('all');
                setSearchQuery('');
              }}
            >
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {sortedTemplates.length === 0 ? (
        <EmptyState
          icon={Package}
          title={searchQuery || selectedTag !== 'all'
            ? 'No templates found'
            : 'No templates yet'}
          description={searchQuery || selectedTag !== 'all'
            ? 'Try adjusting your filters'
            : 'Create your first template to get started'}
          actionLabel="Add Template"
          onAction={() => setIsCreateDialogOpen(true)}
          showAction={!searchQuery && selectedTag === 'all'}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedTemplates.map(template => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      )}

      <TemplateDialog
        open={isCreateDialogOpen || !!editingTemplate}
        onOpenChange={(open) => {
          if (!open) {
            setIsCreateDialogOpen(false);
            setEditingTemplate(null);
          }
        }}
        template={editingTemplate}
      />

      <DeleteConfirmationDialog
        open={!!deletingTemplate}
        onOpenChange={() => setDeletingTemplate(null)}
        onConfirm={handleDelete}
        title="Delete Template"
        itemName={deletingTemplate?.name}
      />
    </MainLayout>
  );
}
