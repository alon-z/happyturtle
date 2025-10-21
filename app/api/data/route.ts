import { NextRequest, NextResponse } from 'next/server';
import * as operations from '@/lib/db/operations';

export const dynamic = 'force-dynamic';

// GET all data
export async function GET() {
  try {
    const data = await operations.getAllData();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data' },
      { status: 500 }
    );
  }
}

// POST/PUT/DELETE operations
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, entity, data } = body;

    switch (entity) {
      case 'project':
        return handleProjectAction(action, data);
      case 'tool':
        return handleToolAction(action, data);
      case 'prompt':
        return handlePromptAction(action, data);
      case 'workflow':
        return handleWorkflowAction(action, data);
      case 'service':
        return handleServiceAction(action, data);
      case 'techStack':
        return handleTechStackAction(action, data);
      case 'template':
        return handleTemplateAction(action, data);
      default:
        return NextResponse.json(
          { error: 'Invalid entity type' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}

// Helper functions for each entity type
async function handleProjectAction(action: string, data: any) {
  switch (action) {
    case 'create':
      const created = await operations.createProject(data);
      return NextResponse.json(created);
    case 'update':
      const updated = await operations.updateProject(data);
      return NextResponse.json(updated);
    case 'delete':
      await operations.deleteProject(data.id);
      return NextResponse.json({ success: true });
    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }
}

async function handleToolAction(action: string, data: any) {
  switch (action) {
    case 'create':
      const created = await operations.createAITool(data);
      return NextResponse.json(created);
    case 'update':
      const updated = await operations.updateAITool(data);
      return NextResponse.json(updated);
    case 'delete':
      await operations.deleteAITool(data.id);
      return NextResponse.json({ success: true });
    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }
}

async function handlePromptAction(action: string, data: any) {
  switch (action) {
    case 'create':
      const created = await operations.createPrompt(data);
      return NextResponse.json(created);
    case 'update':
      const updated = await operations.updatePrompt(data);
      return NextResponse.json(updated);
    case 'delete':
      await operations.deletePrompt(data.id);
      return NextResponse.json({ success: true });
    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }
}

async function handleWorkflowAction(action: string, data: any) {
  switch (action) {
    case 'create':
      const created = await operations.createWorkflow(data);
      return NextResponse.json(created);
    case 'update':
      const updated = await operations.updateWorkflow(data);
      return NextResponse.json(updated);
    case 'delete':
      await operations.deleteWorkflow(data.id);
      return NextResponse.json({ success: true });
    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }
}

async function handleServiceAction(action: string, data: any) {
  switch (action) {
    case 'create':
      const created = await operations.createService(data);
      return NextResponse.json(created);
    case 'update':
      const updated = await operations.updateService(data);
      return NextResponse.json(updated);
    case 'delete':
      await operations.deleteService(data.id);
      return NextResponse.json({ success: true });
    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }
}

async function handleTechStackAction(action: string, data: any) {
  switch (action) {
    case 'create':
      const created = await operations.createTechStack(data);
      return NextResponse.json(created);
    case 'update':
      const updated = await operations.updateTechStack(data);
      return NextResponse.json(updated);
    case 'delete':
      await operations.deleteTechStack(data.id);
      return NextResponse.json({ success: true });
    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }
}

async function handleTemplateAction(action: string, data: any) {
  switch (action) {
    case 'create':
      const created = await operations.createTemplate(data);
      return NextResponse.json(created);
    case 'update':
      const updated = await operations.updateTemplate(data);
      return NextResponse.json(updated);
    case 'delete':
      await operations.deleteTemplate(data.id);
      return NextResponse.json({ success: true });
    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }
}
