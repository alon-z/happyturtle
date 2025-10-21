// Local storage utilities for data persistence
import { AppData, Project, AITool, Prompt, Workflow, PromptVersion, WorkflowStep, Service, TechStack, Template } from './types';
import { isValidPrompt, estimateDataSize, isApproachingQuota, LOCALSTORAGE_QUOTA_LIMIT, safeMax } from './utils';
import { generateId, getCurrentTimestamp, createEntityBase, updateEntityTimestamp } from './utils/entity';

const STORAGE_KEY = 'happyturtle_app_data';

// Default empty data structure
const defaultData: AppData = {
  projects: [],
  tools: [],
  prompts: [],
  workflows: [],
  services: [],
  techStack: [],
  templates: [],
};

// Type for old prompt structure (before versioning)
interface OldPrompt {
  id: string;
  projectId?: string;
  title: string;
  promptText: string;
  codeContext?: string;
  tags: string[];
  rating: number;
  reviewNotes?: string;
  createdAt: string;
  updatedAt: string;
}

// Type for old workflow structure (before multi-project support)
interface OldWorkflow {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  steps: WorkflowStep[];
  rating: number;
  reviewNotes?: string;
  createdAt: string;
  updatedAt: string;
}

// Migrate old prompt format to new versioned format
function migratePrompts(data: AppData): AppData {
  if (!data.prompts) return data;

  const migratedPrompts = data.prompts.map((prompt: Prompt | OldPrompt) => {
    // Check if prompt already has versioning structure using type guard
    if (isValidPrompt(prompt)) {
      return prompt;
    }

    // Old format - migrate to new versioned format
    const oldPrompt = prompt as OldPrompt;
    const now = getCurrentTimestamp();
    const versionId = generateId();

    const initialVersion: PromptVersion = {
      id: versionId,
      versionNumber: 1,
      promptText: oldPrompt.promptText || '',
      codeContext: oldPrompt.codeContext,
      rating: oldPrompt.rating || 3,
      reviewNotes: oldPrompt.reviewNotes,
      createdAt: oldPrompt.createdAt || now,
    };

    return {
      id: oldPrompt.id,
      projectId: oldPrompt.projectId,
      title: oldPrompt.title,
      tags: oldPrompt.tags || [],
      versions: [initialVersion],
      currentVersionId: versionId,
      createdAt: oldPrompt.createdAt || now,
      updatedAt: oldPrompt.updatedAt || now,
    } as Prompt;
  });

  return {
    ...data,
    prompts: migratedPrompts,
  };
}

// Migrate old workflow format to new multi-project format
function migrateWorkflows(data: AppData): AppData {
  if (!data.workflows) return data;

  const migratedWorkflows = data.workflows.map((workflow: Workflow | OldWorkflow) => {
    // Check if workflow already has projectIds array
    if ('projectIds' in workflow) {
      return workflow as Workflow;
    }

    // Old format - migrate to new multi-project format
    const oldWorkflow = workflow as OldWorkflow;
    return {
      ...oldWorkflow,
      projectIds: oldWorkflow.projectId ? [oldWorkflow.projectId] : [],
    } as Workflow;
  });

  return {
    ...data,
    workflows: migratedWorkflows,
  };
}

// Ensure new arrays exist (services, techStack, templates)
function ensureNewArrays(data: AppData): AppData {
  return {
    ...data,
    services: data.services || [],
    techStack: data.techStack || [],
    templates: data.templates || [],
  };
}

// Load data from localStorage
export function loadData(): AppData {
  if (typeof window === 'undefined') {
    return defaultData;
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return defaultData;
    }

    let data = JSON.parse(stored);

    // Run migrations
    data = migratePrompts(data);
    data = migrateWorkflows(data);
    data = ensureNewArrays(data);

    // Save migrated data back to localStorage
    if (stored !== JSON.stringify(data)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    return data;
  } catch (error) {
    console.error('Error loading data from localStorage:', error);
    return defaultData;
  }
}

// Save data to localStorage with quota checking
export function saveData(data: AppData): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const dataSize = estimateDataSize(data);

    // Check if approaching quota (3.5MB warning threshold)
    if (isApproachingQuota(dataSize)) {
      console.warn(`localStorage usage is high: ${(dataSize / (1024 * 1024)).toFixed(2)}MB`);
      // Note: Toast notification should be handled by the context layer
      // to avoid circular dependencies with UI components
    }

    // Check if exceeding quota (4MB conservative limit)
    if (dataSize > LOCALSTORAGE_QUOTA_LIMIT) {
      const errorMsg = `Data size (${(dataSize / (1024 * 1024)).toFixed(2)}MB) exceeds localStorage limit. Please reduce data or export/archive old projects.`;
      console.error(errorMsg);
      // Re-throw to let context layer handle user notification
      throw new Error(errorMsg);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving data to localStorage:', error);
    // Re-throw to prevent state corruption - context layer should handle this
    throw error;
  }
}

// Re-export generateId for backward compatibility
export { generateId } from './utils/entity';

// Helper functions for CRUD operations

// Projects
export function createProject(data: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'archived'>): Project {
  return createEntityBase(data, { archived: false }) as Project;
}

export function updateProject(project: Project): Project {
  return updateEntityTimestamp(project);
}

// AI Tools
export function createAITool(data: Omit<AITool, 'id' | 'createdAt' | 'updatedAt'>): AITool {
  return createEntityBase(data);
}

export function updateAITool(tool: AITool): AITool {
  return updateEntityTimestamp(tool);
}

// Prompts
export function createPrompt(data: {
  projectId?: string;
  title: string;
  tags: string[];
  promptText: string;
  codeContext?: string;
  rating: number;
  reviewNotes?: string;
}): Prompt {
  const now = getCurrentTimestamp();
  const versionId = generateId();

  const initialVersion: PromptVersion = {
    id: versionId,
    versionNumber: 1,
    promptText: data.promptText,
    codeContext: data.codeContext,
    rating: data.rating,
    reviewNotes: data.reviewNotes,
    createdAt: now,
  };

  return createEntityBase({
    projectId: data.projectId,
    title: data.title,
    tags: data.tags,
    versions: [initialVersion],
    currentVersionId: versionId,
  });
}

export function updatePrompt(prompt: Prompt): Prompt {
  return updateEntityTimestamp(prompt);
}

// Create a new version of a prompt
export function createPromptVersion(
  prompt: Prompt,
  data: {
    promptText: string;
    codeContext?: string;
    rating: number;
    reviewNotes?: string;
  }
): Prompt {
  // Use safeMax to handle empty arrays and invalid version numbers
  const versionNumbers = prompt.versions.map(v => v.versionNumber);
  const newVersionNumber = safeMax(versionNumbers, 0) + 1;
  const now = getCurrentTimestamp();
  const newVersionId = generateId();

  const newVersion: PromptVersion = {
    id: newVersionId,
    versionNumber: newVersionNumber,
    promptText: data.promptText,
    codeContext: data.codeContext,
    rating: data.rating,
    reviewNotes: data.reviewNotes,
    createdAt: now,
  };

  return updateEntityTimestamp({
    ...prompt,
    versions: [...prompt.versions, newVersion],
    currentVersionId: newVersionId,
  });
}

// Workflows
export function createWorkflow(data: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'>): Workflow {
  return createEntityBase(data);
}

export function updateWorkflow(workflow: Workflow): Workflow {
  return updateEntityTimestamp(workflow);
}

// Services
export function createService(data: Omit<Service, 'id' | 'createdAt' | 'updatedAt'>): Service {
  return createEntityBase(data);
}

export function updateService(service: Service): Service {
  return updateEntityTimestamp(service);
}

// Tech Stack
export function createTechStack(data: Omit<TechStack, 'id' | 'createdAt' | 'updatedAt'>): TechStack {
  return createEntityBase(data);
}

export function updateTechStack(techStack: TechStack): TechStack {
  return updateEntityTimestamp(techStack);
}

// Templates
export function createTemplate(data: Omit<Template, 'id' | 'createdAt' | 'updatedAt'>): Template {
  return createEntityBase(data);
}

export function updateTemplate(template: Template): Template {
  return updateEntityTimestamp(template);
}
