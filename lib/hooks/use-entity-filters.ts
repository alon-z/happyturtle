'use client';

import { useState, useMemo } from 'react';

export interface FilterConfig {
  searchFields: string[];
  supportsTags?: boolean;
  supportsProject?: boolean;
  supportsRating?: boolean;
}

export interface FilterState {
  searchQuery: string;
  selectedTag: string;
  selectedProject: string;
  ratingFilter: string;
}

export interface FilterActions {
  setSearchQuery: (query: string) => void;
  setSelectedTag: (tag: string) => void;
  setSelectedProject: (project: string) => void;
  setRatingFilter: (rating: string) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
}

export function useEntityFilters<T>(
  entities: T[],
  config: FilterConfig
): [T[], FilterState & FilterActions] {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');

  const filteredEntities = useMemo(() => {
    return entities.filter(entity => {
      const entityRecord = entity as Record<string, unknown>;

      // Search filter
      const matchesSearch = searchQuery === '' ||
        config.searchFields.some(field => {
          const value = entityRecord[field];
          if (typeof value === 'string') {
            return value.toLowerCase().includes(searchQuery.toLowerCase());
          }
          if (Array.isArray(value)) {
            return value.some(v =>
              typeof v === 'string' && v.toLowerCase().includes(searchQuery.toLowerCase())
            );
          }
          return false;
        });

      // Tag filter
      const tags = entityRecord.tags;
      const matchesTag = !config.supportsTags ||
        selectedTag === 'all' ||
        (Array.isArray(tags) && tags.includes(selectedTag));

      // Project filter
      const projectId = entityRecord.projectId;
      const matchesProject = !config.supportsProject ||
        selectedProject === 'all' ||
        (selectedProject === 'unassigned' ? !projectId : projectId === selectedProject);

      // Rating filter
      const rating = entityRecord.rating;
      const matchesRating = !config.supportsRating ||
        ratingFilter === 'all' ||
        (typeof rating === 'number' && rating >= parseInt(ratingFilter));

      return matchesSearch && matchesTag && matchesProject && matchesRating;
    });
  }, [entities, searchQuery, selectedTag, selectedProject, ratingFilter, config]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTag('all');
    setSelectedProject('all');
    setRatingFilter('all');
  };

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedTag !== 'all' ||
    selectedProject !== 'all' ||
    ratingFilter !== 'all';

  return [
    filteredEntities,
    {
      searchQuery,
      selectedTag,
      selectedProject,
      ratingFilter,
      setSearchQuery,
      setSelectedTag,
      setSelectedProject,
      setRatingFilter,
      clearFilters,
      hasActiveFilters,
    },
  ];
}
