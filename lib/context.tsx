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
  saveData,
  createProject,
  updateProject as updateProjectHelper,
  createAITool,
  updateAITool as updateAIToolHelper,
  createPrompt,
  updatePrompt as updatePromptHelper,
  createWorkflow,
  updateWorkflow as updateWorkflowHelper,
  createService,
  updateService as updateServiceHelper,
  createTechStack,
  updateTechStack as updateTechStackHelper,
  createTemplate,
  updateTemplate as updateTemplateHelper,
} from "./storage";
import { debounce } from "./utils";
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
    try {
      const loadedData = loadData();
      setData(loadedData);
    } catch (error) {
      console.error("Error loading data:", error);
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
  }, []);

  // Debounced save function with error handling
  useEffect(() => {
    // Skip save on initial load
    if (!data || isLoading || isInitialLoad.current) {
      if (data && !isLoading) {
        isInitialLoad.current = false;
      }
      return;
    }

    // Create debounced save with 500ms delay
    const { debouncedFn, cleanup } = debounce((dataToSave: AppData) => {
      try {
        saveData(dataToSave);
      } catch (error) {
        console.error("Failed to save data:", error);
        if (error instanceof Error) {
          toast.error(`Failed to save: ${error.message}`);
        } else {
          toast.error("Failed to save data to localStorage");
        }
      }
    }, 500);

    // Call debounced save
    debouncedFn(data);

    // Cleanup on unmount or before next effect
    return cleanup;
  }, [data, isLoading]);

  // Project operations
  const addProject = (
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
  };

  const updateProject = (project: Project) => {
    const updatedProject = updateProjectHelper(project);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === project.id ? updatedProject : p,
        ),
      };
    });
  };

  const deleteProject = (id: string) => {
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
  };

  const archiveProject = (id: string) => {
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
  };

  const unarchiveProject = (id: string) => {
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
  };

  // AI Tool operations
  const addTool = (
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
  };

  const updateTool = (tool: AITool) => {
    const updatedTool = updateAIToolHelper(tool);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tools: prev.tools.map((t) => (t.id === tool.id ? updatedTool : t)),
      };
    });
  };

  const deleteTool = (id: string) => {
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

    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tools: prev.tools.filter((t) => t.id !== id),
      };
    });
  };

  // Prompt operations
  const addPrompt = (promptData: {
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
  };

  const updatePrompt = (prompt: Prompt) => {
    const updatedPrompt = updatePromptHelper(prompt);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        prompts: prev.prompts.map((p) =>
          p.id === prompt.id ? updatedPrompt : p,
        ),
      };
    });
  };

  const deletePrompt = (id: string) => {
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

    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        prompts: prev.prompts.filter((p) => p.id !== id),
      };
    });
  };

  const revertPromptToVersion = (promptId: string, versionId: string) => {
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
  };

  // Workflow operations
  const addWorkflow = (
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
  };

  const updateWorkflow = (workflow: Workflow) => {
    const updatedWorkflow = updateWorkflowHelper(workflow);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        workflows: prev.workflows.map((w) =>
          w.id === workflow.id ? updatedWorkflow : w,
        ),
      };
    });
  };

  const deleteWorkflow = (id: string) => {
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        workflows: prev.workflows.filter((w) => w.id !== id),
      };
    });
  };

  // Service operations
  const addService = (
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
  };

  const updateService = (service: Service) => {
    const updatedService = updateServiceHelper(service);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        services: prev.services.map((s) =>
          s.id === service.id ? updatedService : s,
        ),
      };
    });
  };

  const deleteService = (id: string) => {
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

    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        services: prev.services.filter((s) => s.id !== id),
      };
    });
  };

  // Tech Stack operations
  const addTechStack = (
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
  };

  const updateTechStack = (techStack: TechStack) => {
    const updatedTechStack = updateTechStackHelper(techStack);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        techStack: prev.techStack.map((t) =>
          t.id === techStack.id ? updatedTechStack : t,
        ),
      };
    });
  };

  const deleteTechStack = (id: string) => {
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

    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        techStack: prev.techStack.filter((t) => t.id !== id),
      };
    });
  };

  // Template operations
  const addTemplate = (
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
  };

  const updateTemplate = (template: Template) => {
    const updatedTemplate = updateTemplateHelper(template);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        templates: prev.templates.map((t) =>
          t.id === template.id ? updatedTemplate : t,
        ),
      };
    });
  };

  const deleteTemplate = (id: string) => {
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        templates: prev.templates.filter((t) => t.id !== id),
      };
    });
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
