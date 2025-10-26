# AI Full-Stack Builder MVP

## Overview

An AI-powered web platform that generates complete full-stack applications from natural language prompts. Users authenticate via Firebase, describe their desired application, and receive generated code including backend APIs (Node.js + Express), frontend components (React + Next.js), authentication setup, and deployment configuration. The platform provides a Monaco-based code editor for reviewing generated files and tracks the 7-step generation process in real-time.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React 18 with TypeScript and Vite build system

**Routing:** Client-side routing using `wouter` (lightweight React Router alternative)
- Landing page (`/`) - Unauthenticated entry point with prompt input
- Workspace page (`/workspace?project={id}`) - Authenticated workspace showing generation progress and code editor

**State Management:**
- TanStack Query (React Query) for server state and API caching
- React Context for authentication state (`AuthProvider`)
- URL query parameters for project identification

**UI Framework:** Shadcn UI component library with Radix UI primitives
- Design system follows "New York" style variant
- TailwindCSS for styling with custom color scheme supporting light/dark modes
- Typography: Inter for interface text, JetBrains Mono for code display

**Key Components:**
- `PromptInput` - Textarea for user prompt with example suggestions
- `ProgressPanel` - Real-time display of 7-step generation process with status indicators
- `CodeEditor` - Monaco Editor integration with tabbed view (Backend/Frontend/Config)

**Design Philosophy:** Clean developer tool aesthetic inspired by Linear, GitHub, VS Code, and Vercel

### Backend Architecture

**Framework:** Express.js server with TypeScript

**API Endpoints:**
- `POST /api/generate` - Authenticated endpoint that accepts user prompt and initiates generation
  - Creates project record
  - Initializes generation steps
  - Calls OpenAI GPT-5 for code generation
  - Returns project ID for workspace navigation

**Generation Process (7 Steps):**
1. Validate and analyze prompt
2. Generate backend API (Node.js + Express)
3. Generate frontend components (React + Next.js)
4. Setup routing structure
5. Configure authentication (Firebase Auth)
6. Integrate code editor
7. Prepare deployment configuration (Vercel)

**Data Storage:**
- In-memory storage implementation (`MemStorage`) for MVP
- Drizzle ORM schema defined for PostgreSQL migration path
- Database models: Users, Projects, GenerationSteps, CodeFiles

**OpenAI Integration:**
- Uses GPT-5 model for code generation
- Multi-step prompt strategy: analyze requirements → generate backend → generate frontend → create configs
- Structured JSON responses for parsing generated code files

### Authentication & Authorization

**Provider:** Firebase Authentication with Google Sign-In

**Client-side:**
- Firebase JavaScript SDK for authentication flow
- `signInWithGoogle()` - Google OAuth popup
- `onAuthStateChanged()` - Real-time auth state monitoring
- Auth context provides user state globally

**Server-side:**
- JWT token verification via `Authorization: Bearer {token}` header
- Middleware `authenticateUser()` protects generation endpoint
- Development mode uses simplified token decoding (production would use Firebase Admin SDK)

**Authorization Model:**
- Users can only generate projects for themselves
- Project access controlled by `userId` field

### External Dependencies

**AI Service:**
- OpenAI API (GPT-5 model) - Code generation engine
- Requires `OPENAI_API_KEY` environment variable

**Authentication:**
- Firebase Authentication - Google OAuth provider
- Required environment variables:
  - `VITE_FIREBASE_PROJECT_ID`
  - `VITE_FIREBASE_APP_ID`
  - `VITE_FIREBASE_API_KEY`

**Database:**
- Drizzle ORM configured for PostgreSQL
- Connection via `DATABASE_URL` environment variable
- Currently using in-memory storage; schema prepared for migration

**Code Editor:**
- Monaco Editor (`@monaco-editor/react`) - VS Code's editor engine
- Syntax highlighting for JavaScript, TypeScript, HTML, CSS

**UI Libraries:**
- Radix UI - Accessible component primitives
- TailwindCSS - Utility-first styling
- Shadcn UI - Pre-styled component library

**Deployment Target:**
- Vercel - Frontend and serverless functions hosting
- Generated projects include `vercel.json` configuration

**Development Tools:**
- Vite - Build tool and dev server
- TSX - TypeScript execution for server
- ESBuild - Production bundling