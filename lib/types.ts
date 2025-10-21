// Core data models for the AI Workflow Manager

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  archived: boolean;
}

export interface AITool {
  id: string;
  projectId?: string; // Optional project association
  name: string;
  notes: string; // Technical notes, model versions, API endpoints, configuration details
  reviewNotes?: string; // Personal review and experience with the tool
  tags: string[]; // Technical tags like #code-generation, #python, #debugging
  rating: number; // 1-5 star rating
  createdAt: string;
  updatedAt: string;
}

export interface PromptVersion {
  id: string;
  versionNumber: number;
  promptText: string;
  codeContext?: string;
  rating: number;
  reviewNotes?: string;
  createdAt: string;
}

export interface Prompt {
  id: string;
  projectId?: string; // Optional project association
  title: string;
  tags: string[]; // Technical tags like #python, #kubernetes, etc.
  versions: PromptVersion[]; // Version history
  currentVersionId: string; // ID of the current version
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowStep {
  id: string;
  toolId: string; // Reference to AITool
  promptId: string; // Reference to Prompt
  promptVersionId?: string; // Reference to specific PromptVersion (if pinned), otherwise uses latest
  notes?: string; // Output, results, or key insights
  order: number; // Step order in the workflow
}

export interface Workflow {
  id: string;
  projectIds: string[]; // Can be associated with multiple projects
  name: string;
  description?: string;
  steps: WorkflowStep[];
  rating: number; // 1-5 effectiveness rating
  reviewNotes?: string; // Notes about workflow effectiveness
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  projectId?: string; // Optional project association
  name: string;
  description?: string;
  notes: string; // Configuration details, API keys location, usage notes
  tags: string[]; // Tags like #auth, #database, #hosting, #payments
  rating: number; // 1-5 star rating
  createdAt: string;
  updatedAt: string;
}

export interface TechStack {
  id: string;
  projectId?: string; // Optional project association
  name: string;
  category: string; // e.g., "UI Framework", "Database", "State Management", "Testing"
  description?: string;
  notes: string; // Version info, configuration notes, best practices
  tags: string[]; // Tags like #frontend, #backend, #testing
  rating: number; // 1-5 star rating
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: string;
  name: string;
  description?: string;
  serviceIds: string[]; // References to Service
  techStackIds: string[]; // References to TechStack
  toolIds: string[]; // References to AITool
  promptIds: string[]; // References to Prompt
  workflowIds: string[]; // References to Workflow
  tags: string[]; // Tags like #saas, #finance, #ecommerce
  createdAt: string;
  updatedAt: string;
}

// Data store interface for the entire application state
export interface AppData {
  projects: Project[];
  tools: AITool[];
  prompts: Prompt[];
  workflows: Workflow[];
  services: Service[];
  techStack: TechStack[];
  templates: Template[];
}
