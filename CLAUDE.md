# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HappyTurtle is an AI Workflow Manager for developers - a personal knowledge base to document, reproduce, and optimize AI usage in software development. Built with Next.js 15, React 19, TypeScript, and Tailwind CSS.

## Development Commands

```bash
# Install dependencies (using Bun package manager)
bun install

# Run development server with Turbopack
bun dev

# Build for production with Turbopack
bun build

# Start production server
bun start

# Run linting
bun lint
```

## Architecture Overview

### Core Data Flow
The application uses a React Context-based state management system with localStorage persistence:

1. **Context Provider** (`lib/context.tsx`): Global state management wrapping the entire application
2. **Storage Layer** (`lib/storage.ts`): Handles localStorage operations with automatic data migration
3. **Type System** (`lib/types.ts`): Defines all data models and interfaces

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
All CRUD operations follow a consistent pattern through the context provider:
1. Components call context methods (e.g., `addProject`, `updateTool`)
2. Context updates local state and triggers localStorage save
3. UI automatically re-renders with updated data

### Data Migrations
The storage layer includes automatic migrations for:
- Converting old prompt format to versioned format
- Migrating single-project workflows to multi-project support
- Ensuring new data arrays exist (services, techStack, templates)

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

### LocalStorage Key
Data is persisted under the key `happyturtle_app_data` in browser localStorage.

### ID Generation
Uses timestamp + random string pattern: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

### Rating System
All major entities (Tools, Prompts, Workflows) use a 1-5 star rating system for quality tracking.