import { pgTable, text, timestamp, boolean, integer, varchar, json, primaryKey } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Projects table
export const projects = pgTable('projects', {
  id: varchar('id', { length: 255 }).primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  archived: boolean('archived').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// AI Tools table
export const aiTools = pgTable('ai_tools', {
  id: varchar('id', { length: 255 }).primaryKey(),
  projectId: varchar('project_id', { length: 255 }),
  name: text('name').notNull(),
  notes: text('notes').notNull(),
  reviewNotes: text('review_notes'),
  tags: json('tags').$type<string[]>().notNull().default([]),
  rating: integer('rating').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Prompts table
export const prompts = pgTable('prompts', {
  id: varchar('id', { length: 255 }).primaryKey(),
  projectId: varchar('project_id', { length: 255 }),
  title: text('title').notNull(),
  tags: json('tags').$type<string[]>().notNull().default([]),
  currentVersionId: varchar('current_version_id', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Prompt Versions table
export const promptVersions = pgTable('prompt_versions', {
  id: varchar('id', { length: 255 }).primaryKey(),
  promptId: varchar('prompt_id', { length: 255 }).notNull().references(() => prompts.id, { onDelete: 'cascade' }),
  versionNumber: integer('version_number').notNull(),
  promptText: text('prompt_text').notNull(),
  codeContext: text('code_context'),
  rating: integer('rating').notNull(),
  reviewNotes: text('review_notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Workflows table
export const workflows = pgTable('workflows', {
  id: varchar('id', { length: 255 }).primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  rating: integer('rating').notNull(),
  reviewNotes: text('review_notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Workflow-Project associations (many-to-many)
export const workflowProjects = pgTable('workflow_projects', {
  workflowId: varchar('workflow_id', { length: 255 }).notNull().references(() => workflows.id, { onDelete: 'cascade' }),
  projectId: varchar('project_id', { length: 255 }).notNull().references(() => projects.id, { onDelete: 'cascade' }),
}, (table) => ({
  pk: primaryKey({ columns: [table.workflowId, table.projectId] }),
}));

// Workflow Steps table
export const workflowSteps = pgTable('workflow_steps', {
  id: varchar('id', { length: 255 }).primaryKey(),
  workflowId: varchar('workflow_id', { length: 255 }).notNull().references(() => workflows.id, { onDelete: 'cascade' }),
  toolId: varchar('tool_id', { length: 255 }).notNull(),
  promptId: varchar('prompt_id', { length: 255 }).notNull(),
  promptVersionId: varchar('prompt_version_id', { length: 255 }),
  notes: text('notes'),
  order: integer('order').notNull(),
});

// Services table
export const services = pgTable('services', {
  id: varchar('id', { length: 255 }).primaryKey(),
  projectId: varchar('project_id', { length: 255 }),
  name: text('name').notNull(),
  description: text('description'),
  notes: text('notes').notNull(),
  tags: json('tags').$type<string[]>().notNull().default([]),
  rating: integer('rating').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Tech Stack table
export const techStack = pgTable('tech_stack', {
  id: varchar('id', { length: 255 }).primaryKey(),
  projectId: varchar('project_id', { length: 255 }),
  name: text('name').notNull(),
  category: text('category').notNull(),
  description: text('description'),
  notes: text('notes').notNull(),
  tags: json('tags').$type<string[]>().notNull().default([]),
  rating: integer('rating').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Templates table
export const templates = pgTable('templates', {
  id: varchar('id', { length: 255 }).primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  tags: json('tags').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Template-Service associations
export const templateServices = pgTable('template_services', {
  templateId: varchar('template_id', { length: 255 }).notNull().references(() => templates.id, { onDelete: 'cascade' }),
  serviceId: varchar('service_id', { length: 255 }).notNull().references(() => services.id, { onDelete: 'cascade' }),
}, (table) => ({
  pk: primaryKey({ columns: [table.templateId, table.serviceId] }),
}));

// Template-TechStack associations
export const templateTechStack = pgTable('template_tech_stack', {
  templateId: varchar('template_id', { length: 255 }).notNull().references(() => templates.id, { onDelete: 'cascade' }),
  techStackId: varchar('tech_stack_id', { length: 255 }).notNull().references(() => techStack.id, { onDelete: 'cascade' }),
}, (table) => ({
  pk: primaryKey({ columns: [table.templateId, table.techStackId] }),
}));

// Template-Tool associations
export const templateTools = pgTable('template_tools', {
  templateId: varchar('template_id', { length: 255 }).notNull().references(() => templates.id, { onDelete: 'cascade' }),
  toolId: varchar('tool_id', { length: 255 }).notNull().references(() => aiTools.id, { onDelete: 'cascade' }),
}, (table) => ({
  pk: primaryKey({ columns: [table.templateId, table.toolId] }),
}));

// Template-Prompt associations
export const templatePrompts = pgTable('template_prompts', {
  templateId: varchar('template_id', { length: 255 }).notNull().references(() => templates.id, { onDelete: 'cascade' }),
  promptId: varchar('prompt_id', { length: 255 }).notNull().references(() => prompts.id, { onDelete: 'cascade' }),
}, (table) => ({
  pk: primaryKey({ columns: [table.templateId, table.promptId] }),
}));

// Template-Workflow associations
export const templateWorkflows = pgTable('template_workflows', {
  templateId: varchar('template_id', { length: 255 }).notNull().references(() => templates.id, { onDelete: 'cascade' }),
  workflowId: varchar('workflow_id', { length: 255 }).notNull().references(() => workflows.id, { onDelete: 'cascade' }),
}, (table) => ({
  pk: primaryKey({ columns: [table.templateId, table.workflowId] }),
}));

// Relations
export const projectsRelations = relations(projects, ({ many }) => ({
  aiTools: many(aiTools),
  prompts: many(prompts),
  workflowProjects: many(workflowProjects),
  services: many(services),
  techStack: many(techStack),
}));

export const aiToolsRelations = relations(aiTools, ({ one }) => ({
  project: one(projects, {
    fields: [aiTools.projectId],
    references: [projects.id],
  }),
}));

export const promptsRelations = relations(prompts, ({ one, many }) => ({
  project: one(projects, {
    fields: [prompts.projectId],
    references: [projects.id],
  }),
  versions: many(promptVersions),
}));

export const promptVersionsRelations = relations(promptVersions, ({ one }) => ({
  prompt: one(prompts, {
    fields: [promptVersions.promptId],
    references: [prompts.id],
  }),
}));

export const workflowsRelations = relations(workflows, ({ many }) => ({
  steps: many(workflowSteps),
  workflowProjects: many(workflowProjects),
}));

export const workflowProjectsRelations = relations(workflowProjects, ({ one }) => ({
  workflow: one(workflows, {
    fields: [workflowProjects.workflowId],
    references: [workflows.id],
  }),
  project: one(projects, {
    fields: [workflowProjects.projectId],
    references: [projects.id],
  }),
}));

export const workflowStepsRelations = relations(workflowSteps, ({ one }) => ({
  workflow: one(workflows, {
    fields: [workflowSteps.workflowId],
    references: [workflows.id],
  }),
}));

export const servicesRelations = relations(services, ({ one }) => ({
  project: one(projects, {
    fields: [services.projectId],
    references: [projects.id],
  }),
}));

export const techStackRelations = relations(techStack, ({ one }) => ({
  project: one(projects, {
    fields: [techStack.projectId],
    references: [projects.id],
  }),
}));

export const templatesRelations = relations(templates, ({ many }) => ({
  templateServices: many(templateServices),
  templateTechStack: many(templateTechStack),
  templateTools: many(templateTools),
  templatePrompts: many(templatePrompts),
  templateWorkflows: many(templateWorkflows),
}));
