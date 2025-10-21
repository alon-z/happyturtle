# HappyTurtle

### **Product Requirements Document: AI Workflow Manager for Developers**

**1. Introduction & Vision**

The AI Workflow Manager is a personal knowledge base for developers to document, reproduce, and optimize their use of AI in the software development lifecycle. The vision is to provide a structured "AI playbook" where developers can save effective prompts, track tool performance, and log entire development workflows—from debugging to deployment scripting. It is a tool for reflection and knowledge management, designed to make AI-driven development more systematic and reproducible, not to automate tasks.

**2. Target Audience**

- **Software Developers & Engineers:** Using AI for code generation, refactoring, debugging, and writing unit tests.
- **DevOps & SREs:** Leveraging AI for writing IaC (Infrastructure as Code), generating CI/CD pipeline configurations, and analyzing system logs.
- **Data Scientists & ML Engineers:** Using AI to assist with data cleaning scripts, model prototyping, and generating boilerplate code.
- **Security Engineers:** Using AI to analyze code for vulnerabilities, generate security policies, and interpret scan results.

**3. User Problems & Goals**

| Problem                                                                                                                                                                       | Goal (User Story)                                                                                                                                                        |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A brilliant prompt that generated a complex algorithm or fixed a subtle bug is lost forever in a chat history.                                                                | "As a developer, I want to save and tag my code-related prompts so I can instantly find my solution to a problem I've solved before."                                    |
| It’s hard to remember the exact sequence of prompts and tools used to complete a complex task, like containerizing a legacy application.                                      | "As a developer, I want to document the step-by-step workflow for a task like 'API Security Audit' so I can consistently apply the same process to other microservices." |
| It's unclear which AI model or prompt structure is most effective for a specific language (e.g., Python vs. Rust) or task (e.g., generating Regex vs. writing documentation). | "As a developer, I want to rate my prompts based on code quality and correctness to learn which patterns work best for generating Go unit tests."                        |
| AI-generated code snippets, tool configurations, and project-specific instructions are scattered across different notes and files.                                            | "As a developer, I want a single, project-based view of all AI assets I used, making my work organized and easily reproducible for myself or my team."                   |

**4. Core Features & Requirements**

**4.1. Projects**

- **Functionality:** Projects serve as isolated containers for specific development tasks or epics.
- **Requirements:**
  - Users can create, name, and describe a new Project (e.g., "API Refactor - Q4," "User Auth Service Migration," "CI Pipeline Security Hardening").
  - The Project dashboard displays all associated Tools, Prompts, and Workflows for that specific task.
  - Users can directly assign Tools to Projects from the project details view, making it easy to document which tools are core to a project.
  - The Project dashboard shows both directly assigned tools and tools used in workflows, with visual distinction.
  - Users can archive completed Projects to keep their workspace clean.

**4.2. AI Tool Library**

- **Functionality:** A personal, annotated catalog of AI tools used in development.
- **Requirements:**
  - Users can add Tools by name (e.g., "GitHub Copilot," "Amazon CodeWhisperer," "ChatGPT-4 API").
  - Users can add technical notes, such as model versions (e.g., `gpt-4-turbo`), API endpoints, or specific configuration details.
  - Users can add technical tags for categorization (e.g., `#code-generation`, `#python`, `#debugging`, `#refactoring`).
  - Tag input features intelligent autocomplete, suggesting existing tags to maintain consistency and prevent duplicates.
  - Users can optionally assign Tools to specific Projects for better organization.
  - Users can assign a star rating (1-5) to each Tool based on its performance for coding tasks.
  - The Tool Library includes comprehensive filtering by tag, project assignment, rating level, and search query.

**4.3. Prompt Repository**

- **Functionality:** A version-controlled repository for reusable, code-centric prompts.
- **Requirements:**
  - Users can save a new Prompt with a title, the prompt text, and an optional code block for context.
  - Users must be able to add technical tags for filtering (e.g., `#python`, `#kubernetes`, `#sql-optimization`, `#regex`, `#dockerfile`).
  - Tag input features intelligent autocomplete, suggesting existing tags from the repository to prevent fragmentation (e.g., avoiding `python`, `Python`, `py` variations).
  - Users can rate each Prompt's output quality (1-5) and add review notes (e.g., "Works well for simple CRUD, but fails on complex joins.").
  - Each Prompt displays usage information, showing which Workflows reference it and their parent Projects, enabling users to assess impact before editing or deprecating prompts.
  - The repository includes advanced filtering by tag, project association, rating level, and full-text search.

**4.4. Workflows**

- **Functionality:** A sequential log that maps out a development or debugging process.
- **Requirements:**
  - Within a Project, users can create a Workflow to document a series of actions (e.g., "Debug Production Bug #T-1337").
  - Users build a Workflow by adding ordered steps. Each step connects a **Tool** from their library with a **Prompt** from their repository.
  - Steps can be reordered using up/down controls to refine the process documentation.
  - Users can add notes to each step to record the output, results, or key insights (e.g., "This prompt identified the off-by-one error in the loop.").
  - Users can rate the overall effectiveness of a Workflow (1-5 stars) to identify successful processes worth replicating.
  - Users can add review notes to Workflows (e.g., "This debugging workflow successfully resolved 3/3 similar issues"), providing context on when and how to apply the workflow.
  - Workflow cards display ratings prominently, making it easy to identify proven, high-quality processes at a glance.

**4.5. Enhanced User Experience Features**

- **Tag Autocomplete System:**
  - Intelligent tag suggestions appear as users type, displaying up to 5 matching existing tags.
  - Keyboard navigation support (↑↓ arrows to navigate, Enter to select, Escape to dismiss).
  - Prevents tag fragmentation by encouraging reuse of existing tags.
  - Works consistently across both Tools and Prompts.

- **Relationship Visibility:**
  - Prompts display which Workflows reference them, showing workflow names and parent projects.
  - Project views distinguish between directly assigned tools and tools used indirectly through workflows.
  - Visual indicators (dashed borders, muted text) differentiate relationship types.

- **Comprehensive Filtering:**
  - Multi-dimensional filtering on Tools and Prompts pages (tag, project, rating, search).
  - "Clear Filters" button for quick reset.
  - Real-time search across multiple fields (name, description, tags).

**5. Success Metrics**

- **Adoption & Engagement:**
  - Average number of code-related Prompts saved per developer per week.
  - Average number of Workflows created per Project.
  - High usage of technical tags for prompt and tool organization.
  - Workflow rating usage indicating active reflection on process effectiveness.
- **Retention:**
  - Weekly active users who return to reference or add new content.
  - Percentage of developers who create more than three distinct Projects, indicating integration into their development habits.
  - Tag reuse rate (measuring autocomplete effectiveness in maintaining consistent taxonomy).
- **Quality Indicators:**
  - Average workflow rating (target: 3.5+/5.0) indicating documented processes are effective.
  - Prompt reuse in multiple workflows, showing creation of valuable, reusable AI assets.
