# HappyTurtle

An AI Workflow Manager for developers - a personal knowledge base to document, reproduce, and optimize AI usage in software development.

Built with Next.js 15, React 19, TypeScript, Drizzle ORM, and PostgreSQL.

## Features

- 📁 **Project Management**: Organize your AI workflows by project
- 🤖 **AI Tools Catalog**: Document and rate AI tools you use
- 💬 **Prompt Repository**: Version-controlled prompts with ratings
- 🔄 **Workflow Builder**: Create reproducible AI workflows
- ⚙️ **Services & Tech Stack**: Document your infrastructure
- 📋 **Templates**: Reusable project templates

## Database Setup

HappyTurtle now uses PostgreSQL with Drizzle ORM instead of localStorage. This provides:
- Better scalability and performance
- Proper relational data structure
- Version-controlled schema migrations
- Multi-user support (future)

### Quick Setup

1. Create a Supabase account and project at [supabase.com](https://supabase.com)
2. Copy your PostgreSQL connection string
3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   # Edit .env.local and add your DATABASE_URL
   ```
4. Run database migrations:
   ```bash
   npm run db:push
   ```

For detailed setup instructions, see [DATABASE_SETUP.md](DATABASE_SETUP.md).

## Getting Started

First, install dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Available Scripts

### Development
- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production with Turbopack
- `npm start` - Start production server
- `npm run lint` - Run ESLint

### Database
- `npm run db:generate` - Generate migration files from schema
- `npm run db:migrate` - Run migrations
- `npm run db:push` - Push schema directly to database (quick setup)
- `npm run db:studio` - Open Drizzle Studio (database browser)

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS 4, Shadcn/ui
- **Database**: PostgreSQL (Supabase), Drizzle ORM
- **State Management**: React Context API
- **Forms**: React Hook Form, Zod
- **UI Components**: Radix UI primitives

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
