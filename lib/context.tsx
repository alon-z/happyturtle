"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useRef,
} from "react";
import {
  AppData,
  Project,
  AITool,
  Prompt,
  Workflow,
  Service,
  TechStack,
  Template,
} from "./types";
import {
  loadData,
  createProject,
  updateProject as updateProjectHelper,
  saveProject,
  deleteProject as deleteProjectDB,
  createAITool,
  updateAITool as updateAIToolHelper,
  saveAITool,
  deleteAITool as deleteAIToolDB,
  createPrompt,
  updatePrompt as updatePromptHelper,
  savePrompt,
  deletePrompt as deletePromptDB,
  createWorkflow,
  updateWorkflow as updateWorkflowHelper,
  saveWorkflow,
  deleteWorkflow as deleteWorkflowDB,
  createService,
  updateService as updateServiceHelper,
  saveService,
  deleteService as deleteServiceDB,
  createTechStack,
  updateTechStack as updateTechStackHelper,
  saveTechStack,
  deleteTechStack as deleteTechStackDB,
  createTemplate,
  updateTemplate as updateTemplateHelper,
  saveTemplate,
  deleteTemplate as deleteTemplateDB,
} from "./storage-db";
import { toast } from "sonner";

interface AppContextType {
  data: AppData;
  isLoading: boolean;

  // Project operations
  addProject: (
    project: Omit<Project, "id" | "createdAt" | "updatedAt" | "archived">,
  ) => void;
  updateProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  archiveProject: (id: string) => void;
  unarchiveProject: (id: string) => void;

  // AI Tool operations
  addTool: (tool: Omit<AITool, "id" | "createdAt" | "updatedAt">) => void;
  updateTool: (tool: AITool) => void;
  deleteTool: (id: string) => void;

  // Prompt operations
  addPrompt: (prompt: {
    projectId?: string;
    title: string;
    tags: string[];
    promptText: string;
    codeContext?: string;
    rating: number;
    reviewNotes?: string;
  }) => void;
  updatePrompt: (prompt: Prompt) => void;
  deletePrompt: (id: string) => void;
  revertPromptToVersion: (promptId: string, versionId: string) => void;

  // Workflow operations
  addWorkflow: (
    workflow: Omit<Workflow, "id" | "createdAt" | "updatedAt">,
  ) => void;
  updateWorkflow: (workflow: Workflow) => void;
  deleteWorkflow: (id: string) => void;

  // Service operations
  addService: (
    service: Omit<Service, "id" | "createdAt" | "updatedAt">,
  ) => void;
  updateService: (service: Service) => void;
  deleteService: (id: string) => void;

  // Tech Stack operations
  addTechStack: (
    techStack: Omit<TechStack, "id" | "createdAt" | "updatedAt">,
  ) => void;
  updateTechStack: (techStack: TechStack) => void;
  deleteTechStack: (id: string) => void;

  // Template operations
  addTemplate: (
    template: Omit<Template, "id" | "createdAt" | "updatedAt">,
  ) => void;
  updateTemplate: (template: Template) => void;
  deleteTemplate: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Ref to track if this is the initial load
  const isInitialLoad = useRef(true);

  // Load data on mount
  useEffect(() => {
    async function loadInitialData() {
      try {
        const loadedData = await loadData();
        setData(loadedData);
      } catch (error) {
        console.error("Error loading data:", error);
        toast.error("Failed to load data from database");
        // Initialize with empty data if loading fails
        setData({
          projects: [],
          tools: [],
          prompts: [],
          workflows: [],
          services: [],
          techStack: [],
          templates: [],
        });
      } finally {
        setIsLoading(false);
      }
    }

    loadInitialData();
  }, []);

  // Project operations
  const addProject = async (
    projectData: Omit<Project, "id" | "createdAt" | "updatedAt" | "archived">,
  ) => {
    const newProject = createProject(projectData);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        projects: [...prev.projects, newProject],
      };
    });

    try {
      await saveProject(newProject, true);
    } catch (error) {
      console.error("Failed to save project:", error);
      toast.error("Failed to save project to database");
      // Revert optimistic update
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          projects: prev.projects.filter((p) => p.id !== newProject.id),
        };
      });
    }
  };

  const updateProject = async (project: Project) => {
    const updatedProject = updateProjectHelper(project);
    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === project.id ? updatedProject : p,
        ),
      };
    });

    try {
      await saveProject(updatedProject, false);
    } catch (error) {
      console.error("Failed to update project:", error);
      toast.error("Failed to update project in database");
      // Revert to old data
      if (oldData) setData(oldData);
    }
  };

  const deleteProject = async (id: string) => {
    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
        // Remove project from all workflows' projectIds arrays, delete workflows with no projects
        workflows: prev.workflows
          .map((w) => ({
            ...w,
            projectIds: w.projectIds.filter((pId) => pId !== id),
          }))
          .filter((w) => w.projectIds.length > 0), // Remove workflows with no projects
        // Unlink prompts and tools
        prompts: prev.prompts.map((p) =>
          p.projectId === id ? { ...p, projectId: undefined } : p,
        ),
        tools: prev.tools.map((t) =>
          t.projectId === id ? { ...t, projectId: undefined } : t,
        ),
      };
    });

    try {
      await deleteProjectDB(id);
    } catch (error) {
      console.error("Failed to delete project:", error);
      toast.error("Failed to delete project from database");
      // Revert to old data
      if (oldData) setData(oldData);
    }
  };

  const archiveProject = async (id: string) => {
    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === id
            ? { ...p, archived: true, updatedAt: new Date().toISOString() }
            : p,
        ),
      };
    });

    try {
      const project = data?.projects.find((p) => p.id === id);
      if (project) {
        await saveProject({ ...project, archived: true, updatedAt: new Date().toISOString() }, false);
      }
    } catch (error) {
      console.error("Failed to archive project:", error);
      toast.error("Failed to archive project");
      if (oldData) setData(oldData);
    }
  };

  const unarchiveProject = async (id: string) => {
    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === id
            ? { ...p, archived: false, updatedAt: new Date().toISOString() }
            : p,
        ),
      };
    });

    try {
      const project = data?.projects.find((p) => p.id === id);
      if (project) {
        await saveProject({ ...project, archived: false, updatedAt: new Date().toISOString() }, false);
      }
    } catch (error) {
      console.error("Failed to unarchive project:", error);
      toast.error("Failed to unarchive project");
      if (oldData) setData(oldData);
    }
  };

  // AI Tool operations
  const addTool = async (
    toolData: Omit<AITool, "id" | "createdAt" | "updatedAt">,
  ) => {
    const newTool = createAITool(toolData);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tools: [...prev.tools, newTool],
      };
    });

    try {
      await saveAITool(newTool, true);
    } catch (error) {
      console.error("Failed to save tool:", error);
      toast.error("Failed to save tool to database");
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          tools: prev.tools.filter((t) => t.id !== newTool.id),
        };
      });
    }
  };

  const updateTool = async (tool: AITool) => {
    const updatedTool = updateAIToolHelper(tool);
    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tools: prev.tools.map((t) => (t.id === tool.id ? updatedTool : t)),
      };
    });

    try {
      await saveAITool(updatedTool, false);
    } catch (error) {
      console.error("Failed to update tool:", error);
      toast.error("Failed to update tool in database");
      if (oldData) setData(oldData);
    }
  };

  const deleteTool = async (id: string) => {
    // Check if tool is used in any workflows
    const workflowsUsingTool =
      data?.workflows.filter((w) => w.steps.some((s) => s.toolId === id)) || [];

    if (workflowsUsingTool.length > 0) {
      const workflowNames = workflowsUsingTool.map((w) => w.name).join(", ");
      toast.error(
        `Cannot delete tool: Used in ${workflowsUsingTool.length} workflow(s): ${workflowNames}`,
      );
      return;
    }

    // Check if tool is referenced in any templates
    const templatesUsingTool =
      data?.templates.filter((t) => t.toolIds.includes(id)) || [];

    if (templatesUsingTool.length > 0) {
      const templateNames = templatesUsingTool.map((t) => t.name).join(", ");
      toast.error(
        `Cannot delete tool: Used in ${templatesUsingTool.length} template(s): ${templateNames}`,
      );
      return;
    }

    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tools: prev.tools.filter((t) => t.id !== id),
      };
    });

    try {
      await deleteAIToolDB(id);
    } catch (error) {
      console.error("Failed to delete tool:", error);
      toast.error("Failed to delete tool from database");
      if (oldData) setData(oldData);
    }
  };

  // Prompt operations
  const addPrompt = async (promptData: {
    projectId?: string;
    title: string;
    tags: string[];
    promptText: string;
    codeContext?: string;
    rating: number;
    reviewNotes?: string;
  }) => {
    const newPrompt = createPrompt(promptData);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        prompts: [...prev.prompts, newPrompt],
      };
    });

    try {
      await savePrompt(newPrompt, true);
    } catch (error) {
      console.error("Failed to save prompt:", error);
      toast.error("Failed to save prompt to database");
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          prompts: prev.prompts.filter((p) => p.id !== newPrompt.id),
        };
      });
    }
  };

  const updatePrompt = async (prompt: Prompt) => {
    const updatedPrompt = updatePromptHelper(prompt);
    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        prompts: prev.prompts.map((p) =>
          p.id === prompt.id ? updatedPrompt : p,
        ),
      };
    });

    try {
      await savePrompt(updatedPrompt, false);
    } catch (error) {
      console.error("Failed to update prompt:", error);
      toast.error("Failed to update prompt in database");
      if (oldData) setData(oldData);
    }
  };

  const deletePrompt = async (id: string) => {
    // Check if prompt is used in any workflows
    const workflowsUsingPrompt =
      data?.workflows.filter((w) => w.steps.some((s) => s.promptId === id)) ||
      [];

    if (workflowsUsingPrompt.length > 0) {
      const workflowNames = workflowsUsingPrompt.map((w) => w.name).join(", ");
      toast.error(
        `Cannot delete prompt: Used in ${workflowsUsingPrompt.length} workflow(s): ${workflowNames}`,
      );
      return;
    }

    // Check if prompt is referenced in any templates
    const templatesUsingPrompt =
      data?.templates.filter((t) => t.promptIds.includes(id)) || [];

    if (templatesUsingPrompt.length > 0) {
      const templateNames = templatesUsingPrompt.map((t) => t.name).join(", ");
      toast.error(
        `Cannot delete prompt: Used in ${templatesUsingPrompt.length} template(s): ${templateNames}`,
      );
      return;
    }

    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        prompts: prev.prompts.filter((p) => p.id !== id),
      };
    });

    try {
      await deletePromptDB(id);
    } catch (error) {
      console.error("Failed to delete prompt:", error);
      toast.error("Failed to delete prompt from database");
      if (oldData) setData(oldData);
    }
  };

  const revertPromptToVersion = async (promptId: string, versionId: string) => {
    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        prompts: prev.prompts.map((p) => {
          if (p.id === promptId) {
            return {
              ...p,
              currentVersionId: versionId,
              updatedAt: new Date().toISOString(),
            };
          }
          return p;
        }),
      };
    });

    try {
      const prompt = data?.prompts.find((p) => p.id === promptId);
      if (prompt) {
        await savePrompt({ ...prompt, currentVersionId: versionId, updatedAt: new Date().toISOString() }, false);
      }
    } catch (error) {
      console.error("Failed to revert prompt:", error);
      toast.error("Failed to revert prompt version");
      if (oldData) setData(oldData);
    }
  };

  // Workflow operations
  const addWorkflow = async (
    workflowData: Omit<Workflow, "id" | "createdAt" | "updatedAt">,
  ) => {
    const newWorkflow = createWorkflow(workflowData);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        workflows: [...prev.workflows, newWorkflow],
      };
    });

    try {
      await saveWorkflow(newWorkflow, true);
    } catch (error) {
      console.error("Failed to save workflow:", error);
      toast.error("Failed to save workflow to database");
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          workflows: prev.workflows.filter((w) => w.id !== newWorkflow.id),
        };
      });
    }
  };

  const updateWorkflow = async (workflow: Workflow) => {
    const updatedWorkflow = updateWorkflowHelper(workflow);
    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        workflows: prev.workflows.map((w) =>
          w.id === workflow.id ? updatedWorkflow : w,
        ),
      };
    });

    try {
      await saveWorkflow(updatedWorkflow, false);
    } catch (error) {
      console.error("Failed to update workflow:", error);
      toast.error("Failed to update workflow in database");
      if (oldData) setData(oldData);
    }
  };

  const deleteWorkflow = async (id: string) => {
    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        workflows: prev.workflows.filter((w) => w.id !== id),
      };
    });

    try {
      await deleteWorkflowDB(id);
    } catch (error) {
      console.error("Failed to delete workflow:", error);
      toast.error("Failed to delete workflow from database");
      if (oldData) setData(oldData);
    }
  };

  // Service operations
  const addService = async (
    serviceData: Omit<Service, "id" | "createdAt" | "updatedAt">,
  ) => {
    const newService = createService(serviceData);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        services: [...prev.services, newService],
      };
    });

    try {
      await saveService(newService, true);
    } catch (error) {
      console.error("Failed to save service:", error);
      toast.error("Failed to save service to database");
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          services: prev.services.filter((s) => s.id !== newService.id),
        };
      });
    }
  };

  const updateService = async (service: Service) => {
    const updatedService = updateServiceHelper(service);
    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        services: prev.services.map((s) =>
          s.id === service.id ? updatedService : s,
        ),
      };
    });

    try {
      await saveService(updatedService, false);
    } catch (error) {
      console.error("Failed to update service:", error);
      toast.error("Failed to update service in database");
      if (oldData) setData(oldData);
    }
  };

  const deleteService = async (id: string) => {
    // Check if service is referenced in any templates
    const templatesUsingService =
      data?.templates.filter((t) => t.serviceIds.includes(id)) || [];

    if (templatesUsingService.length > 0) {
      const templateNames = templatesUsingService.map((t) => t.name).join(", ");
      toast.error(
        `Cannot delete service: Used in ${templatesUsingService.length} template(s): ${templateNames}`,
      );
      return;
    }

    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        services: prev.services.filter((s) => s.id !== id),
      };
    });

    try {
      await deleteServiceDB(id);
    } catch (error) {
      console.error("Failed to delete service:", error);
      toast.error("Failed to delete service from database");
      if (oldData) setData(oldData);
    }
  };

  // Tech Stack operations
  const addTechStack = async (
    techStackData: Omit<TechStack, "id" | "createdAt" | "updatedAt">,
  ) => {
    const newTechStack = createTechStack(techStackData);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        techStack: [...prev.techStack, newTechStack],
      };
    });

    try {
      await saveTechStack(newTechStack, true);
    } catch (error) {
      console.error("Failed to save tech stack:", error);
      toast.error("Failed to save tech stack to database");
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          techStack: prev.techStack.filter((t) => t.id !== newTechStack.id),
        };
      });
    }
  };

  const updateTechStack = async (techStack: TechStack) => {
    const updatedTechStack = updateTechStackHelper(techStack);
    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        techStack: prev.techStack.map((t) =>
          t.id === techStack.id ? updatedTechStack : t,
        ),
      };
    });

    try {
      await saveTechStack(updatedTechStack, false);
    } catch (error) {
      console.error("Failed to update tech stack:", error);
      toast.error("Failed to update tech stack in database");
      if (oldData) setData(oldData);
    }
  };

  const deleteTechStack = async (id: string) => {
    // Check if tech stack is referenced in any templates
    const templatesUsingTechStack =
      data?.templates.filter((t) => t.techStackIds.includes(id)) || [];

    if (templatesUsingTechStack.length > 0) {
      const templateNames = templatesUsingTechStack
        .map((t) => t.name)
        .join(", ");
      toast.error(
        `Cannot delete tech stack: Used in ${templatesUsingTechStack.length} template(s): ${templateNames}`,
      );
      return;
    }

    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        techStack: prev.techStack.filter((t) => t.id !== id),
      };
    });

    try {
      await deleteTechStackDB(id);
    } catch (error) {
      console.error("Failed to delete tech stack:", error);
      toast.error("Failed to delete tech stack from database");
      if (oldData) setData(oldData);
    }
  };

  // Template operations
  const addTemplate = async (
    templateData: Omit<Template, "id" | "createdAt" | "updatedAt">,
  ) => {
    const newTemplate = createTemplate(templateData);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        templates: [...prev.templates, newTemplate],
      };
    });

    try {
      await saveTemplate(newTemplate, true);
    } catch (error) {
      console.error("Failed to save template:", error);
      toast.error("Failed to save template to database");
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          templates: prev.templates.filter((t) => t.id !== newTemplate.id),
        };
      });
    }
  };

  const updateTemplate = async (template: Template) => {
    const updatedTemplate = updateTemplateHelper(template);
    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        templates: prev.templates.map((t) =>
          t.id === template.id ? updatedTemplate : t,
        ),
      };
    });

    try {
      await saveTemplate(updatedTemplate, false);
    } catch (error) {
      console.error("Failed to update template:", error);
      toast.error("Failed to update template in database");
      if (oldData) setData(oldData);
    }
  };

  const deleteTemplate = async (id: string) => {
    const oldData = data;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        templates: prev.templates.filter((t) => t.id !== id),
      };
    });

    try {
      await deleteTemplateDB(id);
    } catch (error) {
      console.error("Failed to delete template:", error);
      toast.error("Failed to delete template from database");
      if (oldData) setData(oldData);
    }
  };

  // Don't render context until data is loaded
  if (!data) {
    return null;
  }

  const value: AppContextType = {
    data,
    isLoading,
    addProject,
    updateProject,
    deleteProject,
    archiveProject,
    unarchiveProject,
    addTool,
    updateTool,
    deleteTool,
    addPrompt,
    updatePrompt,
    deletePrompt,
    revertPromptToVersion,
    addWorkflow,
    updateWorkflow,
    deleteWorkflow,
    addService,
    updateService,
    deleteService,
    addTechStack,
    updateTechStack,
    deleteTechStack,
    addTemplate,
    updateTemplate,
    deleteTemplate,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
