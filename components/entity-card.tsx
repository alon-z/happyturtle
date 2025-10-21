'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, LucideIcon } from 'lucide-react';
import { StarRating } from '@/components/star-rating';
import { format } from 'date-fns';
import Link from 'next/link';

export interface EntityCardProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  rating?: number;
  tags?: string[];
  projectName?: string;
  projectId?: string;
  updatedAt: string;
  onEdit: () => void;
  onDelete: () => void;
  children?: React.ReactNode;
  className?: string;
}

export function EntityCard({
  icon: Icon,
  title,
  description,
  rating,
  tags = [],
  projectName,
  projectId,
  updatedAt,
  onEdit,
  onDelete,
  children,
  className = '',
}: EntityCardProps) {
  return (
    <Card className={`hover:shadow-md transition-shadow ${className}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <Icon className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div className="flex-1">
              <CardTitle className="text-lg">{title}</CardTitle>
              {description && (
                <CardDescription className="mt-1.5 line-clamp-2">
                  {description}
                </CardDescription>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {rating !== undefined && (
              <StarRating rating={rating} readonly size="sm" />
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={onEdit}
              className="h-8 w-8"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onDelete}
              className="h-8 w-8 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      {(children || tags.length > 0 || projectName) && (
        <CardContent>
          {children}
          <div className="flex items-center justify-between text-xs text-muted-foreground mt-4 pt-4 border-t">
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
            <div className="flex items-center gap-4">
              {projectName && projectId && (
                <Link
                  href={`/projects/${projectId}`}
                  className="hover:text-foreground transition-colors"
                >
                  {projectName}
                </Link>
              )}
              <span>Updated {format(new Date(updatedAt), 'MMM d, yyyy')}</span>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
