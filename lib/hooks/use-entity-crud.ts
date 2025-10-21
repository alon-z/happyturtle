'use client';

import { useState } from 'react';

export interface EntityCRUDState<T> {
  isCreateDialogOpen: boolean;
  editingEntity: T | null;
  deletingEntity: T | null;
}

export interface EntityCRUDActions<T> {
  openCreateDialog: () => void;
  openEditDialog: (entity: T) => void;
  openDeleteDialog: (entity: T) => void;
  closeDialogs: () => void;
  handleDelete: (deleteFn: (id: string) => void, successMessage: string) => void;
}

export function useEntityCRUD<T extends { id: string; name?: string; title?: string }>(): [
  EntityCRUDState<T>,
  EntityCRUDActions<T>
] {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingEntity, setEditingEntity] = useState<T | null>(null);
  const [deletingEntity, setDeletingEntity] = useState<T | null>(null);

  const openCreateDialog = () => {
    setIsCreateDialogOpen(true);
  };

  const openEditDialog = (entity: T) => {
    setEditingEntity(entity);
  };

  const openDeleteDialog = (entity: T) => {
    setDeletingEntity(entity);
  };

  const closeDialogs = () => {
    setIsCreateDialogOpen(false);
    setEditingEntity(null);
    setDeletingEntity(null);
  };

  const handleDelete = (deleteFn: (id: string) => void, successMessage: string) => {
    if (deletingEntity) {
      deleteFn(deletingEntity.id);
      // Import toast dynamically to avoid issues
      import('sonner').then(({ toast }) => {
        toast.success(successMessage);
      });
      setDeletingEntity(null);
    }
  };

  return [
    {
      isCreateDialogOpen,
      editingEntity,
      deletingEntity,
    },
    {
      openCreateDialog,
      openEditDialog,
      openDeleteDialog,
      closeDialogs,
      handleDelete,
    },
  ];
}
