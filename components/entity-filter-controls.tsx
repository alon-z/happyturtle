'use client';

import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

export interface FilterConfig {
  showSearch?: boolean;
  showProjectFilter?: boolean;
  showTagFilter?: boolean;
  showRatingFilter?: boolean;
  searchPlaceholder?: string;
}

interface EntityFilterControlsProps {
  // Search
  searchTerm: string;
  onSearchChange: (value: string) => void;

  // Projects
  projects?: Array<{ id: string; name: string }>;
  selectedProjectId?: string;
  onProjectChange?: (value: string) => void;

  // Tags
  availableTags?: string[];
  selectedTags?: string[];
  onTagToggle?: (tag: string) => void;

  // Rating
  selectedRating?: number;
  onRatingChange?: (value: number) => void;

  // Configuration
  config?: FilterConfig;
}

export function EntityFilterControls({
  searchTerm,
  onSearchChange,
  projects,
  selectedProjectId,
  onProjectChange,
  availableTags = [],
  selectedTags = [],
  onTagToggle,
  selectedRating,
  onRatingChange,
  config = {},
}: EntityFilterControlsProps) {
  const {
    showSearch = true,
    showProjectFilter = false,
    showTagFilter = false,
    showRatingFilter = false,
    searchPlaceholder = 'Search...',
  } = config;

  return (
    <div className="space-y-4">
      {/* Search Input */}
      {showSearch && (
        <Input
          placeholder={searchPlaceholder}
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="max-w-md"
          aria-label="Search"
        />
      )}

      {/* Filter Row */}
      <div className="flex flex-wrap gap-4">
        {/* Project Filter */}
        {showProjectFilter && projects && onProjectChange && (
          <Select value={selectedProjectId} onValueChange={onProjectChange}>
            <SelectTrigger className="w-[200px]" aria-label="Filter by project">
              <SelectValue placeholder="All Projects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Projects</SelectItem>
              <SelectItem value="none">No Project</SelectItem>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Rating Filter */}
        {showRatingFilter && onRatingChange && (
          <Select
            value={selectedRating?.toString() || 'all'}
            onValueChange={(value) => onRatingChange(value === 'all' ? 0 : parseInt(value))}
          >
            <SelectTrigger className="w-[200px]" aria-label="Filter by rating">
              <SelectValue placeholder="All Ratings" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Ratings</SelectItem>
              <SelectItem value="5">5 Stars</SelectItem>
              <SelectItem value="4">4+ Stars</SelectItem>
              <SelectItem value="3">3+ Stars</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Tag Filter */}
      {showTagFilter && onTagToggle && availableTags.length > 0 && (
        <div>
          <p className="text-sm text-muted-foreground mb-2">Filter by tags:</p>
          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <Badge
                  key={tag}
                  variant={isSelected ? 'default' : 'outline'}
                  className="cursor-pointer hover:bg-accent"
                  onClick={() => onTagToggle(tag)}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`Filter by tag: ${tag}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onTagToggle(tag);
                    }
                  }}
                >
                  {tag}
                  {isSelected && <X className="ml-1 h-3 w-3" />}
                </Badge>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
