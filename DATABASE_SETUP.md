# Database Setup Guide

This guide will help you set up PostgreSQL with Drizzle ORM for HappyTurtle.

## Prerequisites

- A Supabase account (free tier works)
- Node.js 20+ installed
- npm/yarn/pnpm package manager

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in:
   - Project name: `happyturtle` (or your preferred name)
   - Database password: Choose a strong password and save it
   - Region: Select closest to you
4. Wait for the project to be created (takes ~2 minutes)

## Step 2: Get Your Database Connection String

1. In your Supabase project dashboard, go to "Project Settings" (gear icon)
2. Navigate to "Database" in the left sidebar
3. Scroll to "Connection string" section
4. Select "URI" tab
5. Copy the connection string (it looks like: `postgresql://postgres:[YOUR-PASSWORD]@db.xxx.supabase.co:5432/postgres`)
6. Replace `[YOUR-PASSWORD]` with the password you created in Step 1

**Note:** We're using the direct PostgreSQL connection, NOT the Supabase REST API.

## Step 3: Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` and add your database connection string:
   ```env
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.xxx.supabase.co:5432/postgres
   NODE_ENV=development
   ```

3. Save the file

**Important:** Never commit `.env.local` to version control. It's already in `.gitignore`.

## Step 4: Generate and Run Migrations

1. Generate the migration files:
   ```bash
   npm run db:generate
   ```

   This creates SQL migration files in the `drizzle/` directory based on your schema.

2. Push the schema to your database:
   ```bash
   npm run db:push
   ```

   This applies all migrations to your Supabase PostgreSQL database.

## Step 5: Verify Database Setup

You can verify your database setup in two ways:

### Option 1: Using Drizzle Studio (Recommended)
```bash
npm run db:studio
```

This opens a web-based database browser at `https://local.drizzle.studio` where you can view your tables and data.

### Option 2: Using Supabase Dashboard

1. Go to your Supabase project
2. Click "Table Editor" in the left sidebar
3. You should see all the tables created:
   - `projects`
   - `ai_tools`
   - `prompts`
   - `prompt_versions`
   - `workflows`
   - `workflow_projects`
   - `workflow_steps`
   - `services`
   - `tech_stack`
   - `templates`
   - And template association tables

## Step 6: Start the Application

```bash
npm run dev
```

The application will now use PostgreSQL instead of localStorage!

## Database Schema Overview

The database schema includes:

### Core Tables
- **projects**: Project information
- **ai_tools**: AI tools catalog with ratings
- **prompts**: Prompt repository with version history
  - **prompt_versions**: Version history for prompts
- **workflows**: Workflow definitions
  - **workflow_steps**: Individual steps in workflows
  - **workflow_projects**: Many-to-many relationship between workflows and projects
- **services**: Third-party services configuration
- **tech_stack**: Technology stack documentation
- **templates**: Project templates

### Association Tables
- **template_services**: Links templates to services
- **template_tech_stack**: Links templates to tech stack items
- **template_tools**: Links templates to AI tools
- **template_prompts**: Links templates to prompts
- **template_workflows**: Links templates to workflows

## Troubleshooting

### Connection Issues

If you get a connection error:

1. Verify your `DATABASE_URL` is correct
2. Ensure your Supabase project is running
3. Check that you replaced `[YOUR-PASSWORD]` with your actual password
4. Make sure there are no extra spaces in the connection string

### Migration Issues

If migrations fail:

1. Check that your database user has proper permissions
2. Try running `npm run db:push` which doesn't require pre-generated migrations
3. Check the Supabase logs in your dashboard under "Database" → "Logs"

### SSL/TLS Errors

If you get SSL errors in production:

- The database client is configured to handle SSL automatically
- In development, SSL is disabled for localhost
- In production, SSL is enabled with `rejectUnauthorized: false` for Supabase compatibility

## Data Migration from localStorage

If you have existing data in localStorage that you want to migrate:

1. Export your data from the browser's localStorage (key: `happyturtle_app_data`)
2. Create a migration script to import the data
3. Run it against your PostgreSQL database

A migration script template will be provided in a future update.

## Backup and Restore

### Creating Backups

Supabase automatically backs up your database. You can also:

1. Use Supabase's built-in backup feature (Project Settings → Database → Backups)
2. Use `pg_dump` for manual backups:
   ```bash
   pg_dump "postgresql://postgres:YOUR_PASSWORD@db.xxx.supabase.co:5432/postgres" > backup.sql
   ```

### Restoring from Backup

```bash
psql "postgresql://postgres:YOUR_PASSWORD@db.xxx.supabase.co:5432/postgres" < backup.sql
```

## Production Deployment

When deploying to production:

1. Set the `DATABASE_URL` environment variable in your hosting platform
2. Set `NODE_ENV=production`
3. Ensure migrations are run as part of your deployment process
4. Consider using Supabase's connection pooling for better performance

## Additional Resources

- [Drizzle ORM Documentation](https://orm.drizzle.team/docs/overview)
- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
