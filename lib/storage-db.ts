// Database storage utilities using API and Drizzle ORM
import { AppData, Project, AITool, Prompt, Workflow, Service, TechStack, Template } from './types';
import { generateId, getCurrentTimestamp, createEntityBase, updateEntityTimestamp } from './utils/entity';

// API base URL
const API_BASE = '/api/data';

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

// Load data from database via API
export async function loadData(): Promise<AppData> {
  if (typeof window === 'undefined') {
    return defaultData;
  }

  try {
    const response = await fetch(API_BASE, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`Failed to load data: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error loading data from database:', error);
    // Return default data instead of throwing to allow app to function
    return defaultData;
  }
}

// Save individual entity via API
async function saveEntity(entity: string, action: string, data: any): Promise<any> {
  if (typeof window === 'undefined') {
    return data;
  }

  try {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ entity, action, data }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Failed to ${action} ${entity}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error saving ${entity}:`, error);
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

export async function saveProject(project: Project, isNew: boolean = false): Promise<Project> {
  return saveEntity('project', isNew ? 'create' : 'update', project);
}

export async function deleteProject(id: string): Promise<void> {
  await saveEntity('project', 'delete', { id });
}

// AI Tools
export function createAITool(data: Omit<AITool, 'id' | 'createdAt' | 'updatedAt'>): AITool {
  return createEntityBase(data);
}

export function updateAITool(tool: AITool): AITool {
  return updateEntityTimestamp(tool);
}

export async function saveAITool(tool: AITool, isNew: boolean = false): Promise<AITool> {
  return saveEntity('tool', isNew ? 'create' : 'update', tool);
}

export async function deleteAITool(id: string): Promise<void> {
  await saveEntity('tool', 'delete', { id });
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

  const initialVersion = {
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

export async function savePrompt(prompt: Prompt, isNew: boolean = false): Promise<Prompt> {
  return saveEntity('prompt', isNew ? 'create' : 'update', prompt);
}

export async function deletePrompt(id: string): Promise<void> {
  await saveEntity('prompt', 'delete', { id });
}

// Workflows
export function createWorkflow(data: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'>): Workflow {
  return createEntityBase(data);
}

export function updateWorkflow(workflow: Workflow): Workflow {
  return updateEntityTimestamp(workflow);
}

export async function saveWorkflow(workflow: Workflow, isNew: boolean = false): Promise<Workflow> {
  return saveEntity('workflow', isNew ? 'create' : 'update', workflow);
}

export async function deleteWorkflow(id: string): Promise<void> {
  await saveEntity('workflow', 'delete', { id });
}

// Services
export function createService(data: Omit<Service, 'id' | 'createdAt' | 'updatedAt'>): Service {
  return createEntityBase(data);
}

export function updateService(service: Service): Service {
  return updateEntityTimestamp(service);
}

export async function saveService(service: Service, isNew: boolean = false): Promise<Service> {
  return saveEntity('service', isNew ? 'create' : 'update', service);
}

export async function deleteService(id: string): Promise<void> {
  await saveEntity('service', 'delete', { id });
}

// Tech Stack
export function createTechStack(data: Omit<TechStack, 'id' | 'createdAt' | 'updatedAt'>): TechStack {
  return createEntityBase(data);
}

export function updateTechStack(techStack: TechStack): TechStack {
  return updateEntityTimestamp(techStack);
}

export async function saveTechStack(techStack: TechStack, isNew: boolean = false): Promise<TechStack> {
  return saveEntity('techStack', isNew ? 'create' : 'update', techStack);
}

export async function deleteTechStack(id: string): Promise<void> {
  await saveEntity('techStack', 'delete', { id });
}

// Templates
export function createTemplate(data: Omit<Template, 'id' | 'createdAt' | 'updatedAt'>): Template {
  return createEntityBase(data);
}

export function updateTemplate(template: Template): Template {
  return updateEntityTimestamp(template);
}

export async function saveTemplate(template: Template, isNew: boolean = false): Promise<Template> {
  return saveEntity('template', isNew ? 'create' : 'update', template);
}

export async function deleteTemplate(id: string): Promise<void> {
  await saveEntity('template', 'delete', { id });
}
