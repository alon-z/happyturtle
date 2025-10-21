import { db, schema } from './index';
import { eq, inArray } from 'drizzle-orm';
import type {
  Project,
  AITool,
  Prompt,
  PromptVersion,
  Workflow,
  WorkflowStep,
  Service,
  TechStack,
  Template,
  AppData,
} from '../types';

// ==================== Projects ====================
export async function getAllProjects(): Promise<Project[]> {
  const results = await db.select().from(schema.projects);
  return results.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function getProjectById(id: string): Promise<Project | null> {
  const results = await db.select().from(schema.projects).where(eq(schema.projects.id, id));
  if (results.length === 0) return null;
  const r = results[0];
  return {
    ...r,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

export async function createProject(project: Project): Promise<Project> {
  const now = new Date();
  await db.insert(schema.projects).values({
    id: project.id,
    name: project.name,
    description: project.description,
    archived: project.archived,
    createdAt: now,
    updatedAt: now,
  });
  return project;
}

export async function updateProject(project: Project): Promise<Project> {
  await db
    .update(schema.projects)
    .set({
      name: project.name,
      description: project.description,
      archived: project.archived,
      updatedAt: new Date(),
    })
    .where(eq(schema.projects.id, project.id));
  return project;
}

export async function deleteProject(id: string): Promise<void> {
  await db.delete(schema.projects).where(eq(schema.projects.id, id));
}

// ==================== AI Tools ====================
export async function getAllAITools(): Promise<AITool[]> {
  const results = await db.select().from(schema.aiTools);
  return results.map((r) => ({
    ...r,
    projectId: r.projectId || undefined,
    reviewNotes: r.reviewNotes || undefined,
    tags: r.tags as string[],
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function createAITool(tool: AITool): Promise<AITool> {
  const now = new Date();
  await db.insert(schema.aiTools).values({
    id: tool.id,
    projectId: tool.projectId || null,
    name: tool.name,
    notes: tool.notes,
    reviewNotes: tool.reviewNotes || null,
    tags: tool.tags,
    rating: tool.rating,
    createdAt: now,
    updatedAt: now,
  });
  return tool;
}

export async function updateAITool(tool: AITool): Promise<AITool> {
  await db
    .update(schema.aiTools)
    .set({
      projectId: tool.projectId || null,
      name: tool.name,
      notes: tool.notes,
      reviewNotes: tool.reviewNotes || null,
      tags: tool.tags,
      rating: tool.rating,
      updatedAt: new Date(),
    })
    .where(eq(schema.aiTools.id, tool.id));
  return tool;
}

export async function deleteAITool(id: string): Promise<void> {
  await db.delete(schema.aiTools).where(eq(schema.aiTools.id, id));
}

// ==================== Prompts ====================
export async function getAllPrompts(): Promise<Prompt[]> {
  const promptsData = await db.select().from(schema.prompts);
  const versionsData = await db.select().from(schema.promptVersions);

  return promptsData.map((p) => {
    const versions = versionsData
      .filter((v) => v.promptId === p.id)
      .map((v) => ({
        id: v.id,
        versionNumber: v.versionNumber,
        promptText: v.promptText,
        codeContext: v.codeContext || undefined,
        rating: v.rating,
        reviewNotes: v.reviewNotes || undefined,
        createdAt: v.createdAt.toISOString(),
      }));

    return {
      id: p.id,
      projectId: p.projectId || undefined,
      title: p.title,
      tags: p.tags as string[],
      versions,
      currentVersionId: p.currentVersionId,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    };
  });
}

export async function createPrompt(prompt: Prompt): Promise<Prompt> {
  const now = new Date();

  // Insert prompt
  await db.insert(schema.prompts).values({
    id: prompt.id,
    projectId: prompt.projectId || null,
    title: prompt.title,
    tags: prompt.tags,
    currentVersionId: prompt.currentVersionId,
    createdAt: now,
    updatedAt: now,
  });

  // Insert versions
  for (const version of prompt.versions) {
    await db.insert(schema.promptVersions).values({
      id: version.id,
      promptId: prompt.id,
      versionNumber: version.versionNumber,
      promptText: version.promptText,
      codeContext: version.codeContext || null,
      rating: version.rating,
      reviewNotes: version.reviewNotes || null,
      createdAt: new Date(version.createdAt),
    });
  }

  return prompt;
}

export async function updatePrompt(prompt: Prompt): Promise<Prompt> {
  // Update prompt
  await db
    .update(schema.prompts)
    .set({
      projectId: prompt.projectId || null,
      title: prompt.title,
      tags: prompt.tags,
      currentVersionId: prompt.currentVersionId,
      updatedAt: new Date(),
    })
    .where(eq(schema.prompts.id, prompt.id));

  // Delete existing versions
  await db.delete(schema.promptVersions).where(eq(schema.promptVersions.promptId, prompt.id));

  // Insert new versions
  for (const version of prompt.versions) {
    await db.insert(schema.promptVersions).values({
      id: version.id,
      promptId: prompt.id,
      versionNumber: version.versionNumber,
      promptText: version.promptText,
      codeContext: version.codeContext || null,
      rating: version.rating,
      reviewNotes: version.reviewNotes || null,
      createdAt: new Date(version.createdAt),
    });
  }

  return prompt;
}

export async function deletePrompt(id: string): Promise<void> {
  // Cascade delete will handle versions
  await db.delete(schema.prompts).where(eq(schema.prompts.id, id));
}

// ==================== Workflows ====================
export async function getAllWorkflows(): Promise<Workflow[]> {
  const workflowsData = await db.select().from(schema.workflows);
  const stepsData = await db.select().from(schema.workflowSteps);
  const projectsData = await db.select().from(schema.workflowProjects);

  return workflowsData.map((w) => {
    const steps = stepsData
      .filter((s) => s.workflowId === w.id)
      .map((s) => ({
        id: s.id,
        toolId: s.toolId,
        promptId: s.promptId,
        promptVersionId: s.promptVersionId || undefined,
        notes: s.notes || undefined,
        order: s.order,
      }));

    const projectIds = projectsData
      .filter((p) => p.workflowId === w.id)
      .map((p) => p.projectId);

    return {
      id: w.id,
      projectIds,
      name: w.name,
      description: w.description || undefined,
      steps,
      rating: w.rating,
      reviewNotes: w.reviewNotes || undefined,
      createdAt: w.createdAt.toISOString(),
      updatedAt: w.updatedAt.toISOString(),
    };
  });
}

export async function createWorkflow(workflow: Workflow): Promise<Workflow> {
  const now = new Date();

  // Insert workflow
  await db.insert(schema.workflows).values({
    id: workflow.id,
    name: workflow.name,
    description: workflow.description || null,
    rating: workflow.rating,
    reviewNotes: workflow.reviewNotes || null,
    createdAt: now,
    updatedAt: now,
  });

  // Insert project associations
  for (const projectId of workflow.projectIds) {
    await db.insert(schema.workflowProjects).values({
      workflowId: workflow.id,
      projectId,
    });
  }

  // Insert steps
  for (const step of workflow.steps) {
    await db.insert(schema.workflowSteps).values({
      id: step.id,
      workflowId: workflow.id,
      toolId: step.toolId,
      promptId: step.promptId,
      promptVersionId: step.promptVersionId || null,
      notes: step.notes || null,
      order: step.order,
    });
  }

  return workflow;
}

export async function updateWorkflow(workflow: Workflow): Promise<Workflow> {
  // Update workflow
  await db
    .update(schema.workflows)
    .set({
      name: workflow.name,
      description: workflow.description || null,
      rating: workflow.rating,
      reviewNotes: workflow.reviewNotes || null,
      updatedAt: new Date(),
    })
    .where(eq(schema.workflows.id, workflow.id));

  // Delete existing project associations
  await db.delete(schema.workflowProjects).where(eq(schema.workflowProjects.workflowId, workflow.id));

  // Insert new project associations
  for (const projectId of workflow.projectIds) {
    await db.insert(schema.workflowProjects).values({
      workflowId: workflow.id,
      projectId,
    });
  }

  // Delete existing steps
  await db.delete(schema.workflowSteps).where(eq(schema.workflowSteps.workflowId, workflow.id));

  // Insert new steps
  for (const step of workflow.steps) {
    await db.insert(schema.workflowSteps).values({
      id: step.id,
      workflowId: workflow.id,
      toolId: step.toolId,
      promptId: step.promptId,
      promptVersionId: step.promptVersionId || null,
      notes: step.notes || null,
      order: step.order,
    });
  }

  return workflow;
}

export async function deleteWorkflow(id: string): Promise<void> {
  // Cascade delete will handle steps and project associations
  await db.delete(schema.workflows).where(eq(schema.workflows.id, id));
}

// ==================== Services ====================
export async function getAllServices(): Promise<Service[]> {
  const results = await db.select().from(schema.services);
  return results.map((r) => ({
    ...r,
    projectId: r.projectId || undefined,
    description: r.description || undefined,
    tags: r.tags as string[],
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function createService(service: Service): Promise<Service> {
  const now = new Date();
  await db.insert(schema.services).values({
    id: service.id,
    projectId: service.projectId || null,
    name: service.name,
    description: service.description || null,
    notes: service.notes,
    tags: service.tags,
    rating: service.rating,
    createdAt: now,
    updatedAt: now,
  });
  return service;
}

export async function updateService(service: Service): Promise<Service> {
  await db
    .update(schema.services)
    .set({
      projectId: service.projectId || null,
      name: service.name,
      description: service.description || null,
      notes: service.notes,
      tags: service.tags,
      rating: service.rating,
      updatedAt: new Date(),
    })
    .where(eq(schema.services.id, service.id));
  return service;
}

export async function deleteService(id: string): Promise<void> {
  await db.delete(schema.services).where(eq(schema.services.id, id));
}

// ==================== Tech Stack ====================
export async function getAllTechStack(): Promise<TechStack[]> {
  const results = await db.select().from(schema.techStack);
  return results.map((r) => ({
    ...r,
    projectId: r.projectId || undefined,
    description: r.description || undefined,
    tags: r.tags as string[],
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function createTechStack(tech: TechStack): Promise<TechStack> {
  const now = new Date();
  await db.insert(schema.techStack).values({
    id: tech.id,
    projectId: tech.projectId || null,
    name: tech.name,
    category: tech.category,
    description: tech.description || null,
    notes: tech.notes,
    tags: tech.tags,
    rating: tech.rating,
    createdAt: now,
    updatedAt: now,
  });
  return tech;
}

export async function updateTechStack(tech: TechStack): Promise<TechStack> {
  await db
    .update(schema.techStack)
    .set({
      projectId: tech.projectId || null,
      name: tech.name,
      category: tech.category,
      description: tech.description || null,
      notes: tech.notes,
      tags: tech.tags,
      rating: tech.rating,
      updatedAt: new Date(),
    })
    .where(eq(schema.techStack.id, tech.id));
  return tech;
}

export async function deleteTechStack(id: string): Promise<void> {
  await db.delete(schema.techStack).where(eq(schema.techStack.id, id));
}

// ==================== Templates ====================
export async function getAllTemplates(): Promise<Template[]> {
  const templatesData = await db.select().from(schema.templates);
  const servicesData = await db.select().from(schema.templateServices);
  const techStackData = await db.select().from(schema.templateTechStack);
  const toolsData = await db.select().from(schema.templateTools);
  const promptsData = await db.select().from(schema.templatePrompts);
  const workflowsData = await db.select().from(schema.templateWorkflows);

  return templatesData.map((t) => ({
    id: t.id,
    name: t.name,
    description: t.description || undefined,
    serviceIds: servicesData.filter((s) => s.templateId === t.id).map((s) => s.serviceId),
    techStackIds: techStackData.filter((ts) => ts.templateId === t.id).map((ts) => ts.techStackId),
    toolIds: toolsData.filter((tl) => tl.templateId === t.id).map((tl) => tl.toolId),
    promptIds: promptsData.filter((p) => p.templateId === t.id).map((p) => p.promptId),
    workflowIds: workflowsData.filter((w) => w.templateId === t.id).map((w) => w.workflowId),
    tags: t.tags as string[],
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  }));
}

export async function createTemplate(template: Template): Promise<Template> {
  const now = new Date();

  // Insert template
  await db.insert(schema.templates).values({
    id: template.id,
    name: template.name,
    description: template.description || null,
    tags: template.tags,
    createdAt: now,
    updatedAt: now,
  });

  // Insert associations
  for (const serviceId of template.serviceIds) {
    await db.insert(schema.templateServices).values({
      templateId: template.id,
      serviceId,
    });
  }

  for (const techStackId of template.techStackIds) {
    await db.insert(schema.templateTechStack).values({
      templateId: template.id,
      techStackId,
    });
  }

  for (const toolId of template.toolIds) {
    await db.insert(schema.templateTools).values({
      templateId: template.id,
      toolId,
    });
  }

  for (const promptId of template.promptIds) {
    await db.insert(schema.templatePrompts).values({
      templateId: template.id,
      promptId,
    });
  }

  for (const workflowId of template.workflowIds) {
    await db.insert(schema.templateWorkflows).values({
      templateId: template.id,
      workflowId,
    });
  }

  return template;
}

export async function updateTemplate(template: Template): Promise<Template> {
  // Update template
  await db
    .update(schema.templates)
    .set({
      name: template.name,
      description: template.description || null,
      tags: template.tags,
      updatedAt: new Date(),
    })
    .where(eq(schema.templates.id, template.id));

  // Delete existing associations
  await db.delete(schema.templateServices).where(eq(schema.templateServices.templateId, template.id));
  await db.delete(schema.templateTechStack).where(eq(schema.templateTechStack.templateId, template.id));
  await db.delete(schema.templateTools).where(eq(schema.templateTools.templateId, template.id));
  await db.delete(schema.templatePrompts).where(eq(schema.templatePrompts.templateId, template.id));
  await db.delete(schema.templateWorkflows).where(eq(schema.templateWorkflows.templateId, template.id));

  // Insert new associations
  for (const serviceId of template.serviceIds) {
    await db.insert(schema.templateServices).values({
      templateId: template.id,
      serviceId,
    });
  }

  for (const techStackId of template.techStackIds) {
    await db.insert(schema.templateTechStack).values({
      templateId: template.id,
      techStackId,
    });
  }

  for (const toolId of template.toolIds) {
    await db.insert(schema.templateTools).values({
      templateId: template.id,
      toolId,
    });
  }

  for (const promptId of template.promptIds) {
    await db.insert(schema.templatePrompts).values({
      templateId: template.id,
      promptId,
    });
  }

  for (const workflowId of template.workflowIds) {
    await db.insert(schema.templateWorkflows).values({
      templateId: template.id,
      workflowId,
    });
  }

  return template;
}

export async function deleteTemplate(id: string): Promise<void> {
  // Cascade delete will handle associations
  await db.delete(schema.templates).where(eq(schema.templates.id, id));
}

// ==================== Get All Data ====================
export async function getAllData(): Promise<AppData> {
  const [projects, tools, prompts, workflows, services, techStack, templates] = await Promise.all([
    getAllProjects(),
    getAllAITools(),
    getAllPrompts(),
    getAllWorkflows(),
    getAllServices(),
    getAllTechStack(),
    getAllTemplates(),
  ]);

  return {
    projects,
    tools,
    prompts,
    workflows,
    services,
    techStack,
    templates,
  };
}
