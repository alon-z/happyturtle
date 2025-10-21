# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HappyTurtle is an AI Workflow Manager for developers - a personal knowledge base to document, reproduce, and optimize AI usage in software development. Built with Next.js 15, React 19, TypeScript, Drizzle ORM, and PostgreSQL.

## Development Commands

```bash
# Install dependencies
npm install

# Run development server with Turbopack
npm run dev

# Build for production with Turbopack
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Database commands
npm run db:generate   # Generate migration files from schema
npm run db:push       # Push schema to database (quick setup)
npm run db:studio     # Open Drizzle Studio (database browser)
```

## Architecture Overview

### Core Data Flow
The application uses a React Context-based state management system with PostgreSQL persistence:

1. **Context Provider** (`lib/context.tsx`): Global state management with optimistic updates and error handling
2. **Storage Layer** (`lib/storage-db.ts`): Handles database operations via API calls
3. **API Routes** (`app/api/data/route.ts`): RESTful endpoints for all CRUD operations
4. **Database Operations** (`lib/db/operations.ts`): Drizzle ORM query functions
5. **Database Schema** (`lib/db/schema.ts`): PostgreSQL schema definitions using Drizzle ORM
6. **Type System** (`lib/types.ts`): Defines all data models and interfaces

**Legacy:** The old localStorage-based storage layer (`lib/storage.ts`) is kept for reference but no longer used.

### Key Data Models

- **Project**: Container for organizing related AI work
- **AITool**: Catalog of AI tools with ratings and technical notes
- **Prompt**: Version-controlled repository of reusable prompts
- **Workflow**: Sequential steps mapping tools to prompts within projects
- **Service**: Third-party services configuration (auth, database, hosting)
- **TechStack**: Technology stack documentation
- **Template**: Predefined combinations of services, tech stack, tools, prompts, and workflows

### Application Routes

```
/                    # Main projects page (redirects here by default)
/projects/[id]       # Individual project details
/tools              # AI tools library
/prompts            # Prompt repository
/workflows          # Workflow management
/services           # Services configuration
/tech-stack         # Technology stack documentation
/templates          # Project templates
```

### Component Structure

- **Layout Components**: `app/layout.tsx`, `components/main-layout.tsx`, `components/navigation.tsx`
- **Dialog Components**: Each entity has a dedicated dialog component (e.g., `project-dialog.tsx`, `tool-dialog.tsx`)
- **Feature Components**: Entity-specific components like `prompt-version-history.tsx`, `tag-input.tsx`
- **UI Components**: Shadcn/ui components in `components/ui/`

## Key Implementation Details

### State Management Pattern
All CRUD operations follow an optimistic update pattern:
1. Components call async context methods (e.g., `addProject`, `updateTool`)
2. Context immediately updates local state (optimistic update)
3. Context makes API call to persist changes to database
4. On error, context reverts to previous state and shows error toast
5. UI automatically re-renders with updated data

### Database Architecture
The PostgreSQL database uses Drizzle ORM with the following structure:
- **Core tables**: projects, ai_tools, prompts, prompt_versions, workflows, workflow_steps, services, tech_stack, templates
- **Association tables**: workflow_projects (many-to-many), template_* (many-to-many relationships)
- **Schema migrations**: Managed by Drizzle Kit in the `/drizzle` directory
- **Connection**: Direct PostgreSQL connection to Supabase (not using REST API)

### Tag System
Implements intelligent autocomplete across Tools and Prompts to maintain consistent taxonomy and prevent tag fragmentation. Tags are used for filtering and organization.

### Relationship Model
- Projects can contain multiple Workflows, Prompts, and Tools
- Workflows can belong to multiple Projects (many-to-many)
- Prompts maintain version history with ability to revert
- Templates bundle multiple entities for quick project setup

## UI Framework

Uses Shadcn/ui components with Radix UI primitives:
- Form handling with `react-hook-form` and `zod` validation
- Toast notifications via `sonner`
- Dialog/modal system using Radix UI Dialog
- Consistent styling with Tailwind CSS and `class-variance-authority`

## Important Notes

### Review Files
The `/reviews` folder contains project reviews and should NOT be modified unless specifically requested. These are read-only reference documents.

### Environment Variables
The application requires a `DATABASE_URL` environment variable in `.env.local` for database connectivity. See `DATABASE_SETUP.md` for complete setup instructions.

### ID Generation
Uses timestamp + random string pattern: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

### Rating System
All major entities (Tools, Prompts, Workflows) use a 1-5 star rating system for quality tracking.

### API Error Handling
All database operations include error handling with toast notifications. Failed operations are automatically reverted using optimistic update rollback.