# AI Full-Stack Builder MVP

An AI-powered platform that generates complete full-stack applications from simple text prompts using GPT-5.

## Features

- 🤖 **AI Code Generation**: Uses GPT-5 to generate backend APIs, frontend components, and configuration files
- 🔥 **Firebase Authentication**: Google Sign-In for user authentication
- 📝 **Monaco Editor**: Professional code editor with syntax highlighting
- 📊 **Real-time Progress**: 7-step generation process with live updates
- 🎨 **Modern UI**: Beautiful, responsive interface built with React, TailwindCSS, and Shadcn UI
- 🚀 **Deployment Ready**: Generates Vercel configuration for one-click deployment

## Quick Start

1. **Environment Variables Required**:
   - `OPENAI_API_KEY` - OpenAI API key for GPT-5 code generation
   - `VITE_FIREBASE_PROJECT_ID` - Firebase project ID
   - `VITE_FIREBASE_APP_ID` - Firebase app ID
   - `VITE_FIREBASE_API_KEY` - Firebase API key

2. **Run the application**:
   ```bash
   npm run dev
   ```

3. **Access the app**: Open the provided URL and sign in with Google

## How It Works

1. **Sign In**: Authenticate with your Google account via Firebase
2. **Enter Prompt**: Describe the application you want to build
3. **AI Generation**: GPT-5 analyzes your prompt and generates:
   - Backend API endpoints (Node.js + Express)
   - Frontend components (React + Next.js)
   - Configuration files (package.json, vercel.json)
4. **Review Code**: View generated code in Monaco Editor
5. **Deploy**: Export or deploy to Vercel

## Example Prompts

- "Create a social media web app with login, user profiles, posts, likes, and comments"
- "Build a task management app with boards, lists, and drag-and-drop"
- "Create an e-commerce platform with products, cart, and checkout"

## Tech Stack

### Frontend
- React 18 + TypeScript
- TailwindCSS for styling
- Shadcn UI components
- Monaco Editor for code display
- TanStack Query for data fetching
- Wouter for routing
- Firebase for authentication

### Backend
- Node.js + Express
- OpenAI GPT-5 for code generation
- In-memory storage (production would use PostgreSQL)
- JWT token authentication

## Security Notes

**⚠️ Important for Production**: 

This MVP uses a simplified authentication approach for demonstration purposes. The backend decodes Firebase JWT tokens but does not fully verify the cryptographic signature due to the lack of Firebase Admin service account credentials in the development environment.

**For Production Deployment**:
1. Set up Firebase Admin SDK with proper service account credentials
2. Replace `server/lib/firebase-admin.ts` with full Firebase Admin initialization:
   ```typescript
   import admin from 'firebase-admin';
   
   admin.initializeApp({
     credential: admin.credential.cert(serviceAccount),
   });
   
   export const auth = admin.auth();
   ```
3. Use `admin.auth().verifyIdToken()` for full signature verification
4. Implement rate limiting and additional security measures
5. Use a persistent database (PostgreSQL) instead of in-memory storage

## Architecture

```
├── client/               # Frontend application
│   ├── src/
│   │   ├── pages/       # Landing & Workspace pages
│   │   ├── components/  # Reusable UI components
│   │   ├── hooks/       # React hooks (auth, etc.)
│   │   └── lib/         # Utilities (Firebase, QueryClient)
├── server/              # Backend API
│   ├── routes.ts        # API endpoints
│   ├── storage.ts       # Data storage interface
│   └── lib/
│       ├── openai.ts    # GPT-5 integration
│       └── firebase-admin.ts  # Auth verification
├── shared/              # Shared types and schemas
│   └── schema.ts        # TypeScript types & Zod schemas
```

## MVP Limitations

- In-memory storage (data lost on restart)
- Simplified auth verification (see Security Notes)
- Mock deployment (generates config but doesn't deploy)
- Single user session support

## Future Enhancements

- [ ] Real Vercel deployment integration
- [ ] Database persistence (PostgreSQL)
- [ ] Full Firebase Admin SDK integration
- [ ] Project history and management
- [ ] Live code editing capabilities
- [ ] Template library with pre-built patterns
- [ ] Export as ZIP functionality
- [ ] Multi-user project collaboration

## License

MIT

---

Built with ❤️ using AI
