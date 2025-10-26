// OpenAI integration for AI code generation
// Reference: javascript_openai blueprint
import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface GeneratedCode {
  backend: GeneratedFile[];
  frontend: GeneratedFile[];
  config: GeneratedFile[];
  routes: string[];
  authType: string;
}

export interface GeneratedFile {
  filePath: string;
  fileName: string;
  language: string;
  content: string;
  fileType: "backend" | "frontend" | "config";
}

export async function generateFullStackApp(prompt: string): Promise<GeneratedCode> {
  try {
    // Step 1: Analyze the prompt and extract requirements
    const analysisResponse = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an expert full-stack developer. Analyze the user's prompt and extract:
- App name and purpose
- Required backend features and API endpoints
- Frontend pages and components needed
- Authentication requirements
- Database models
- Routing structure

Respond with JSON in this format:
{
  "appName": string,
  "features": string[],
  "endpoints": string[],
  "pages": string[],
  "authType": "firebase" | "none",
  "models": string[]
}`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 2048,
    });

    const analysis = JSON.parse(analysisResponse.choices[0].message.content || "{}");

    // Step 2: Generate backend code
    const backendResponse = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `Generate Express.js backend code for a Node.js application. Create:
1. server.js - Main server file with Express setup
2. routes.js - API routes for all endpoints: ${analysis.endpoints?.join(", ") || "CRUD operations"}
3. models.js - Data models for: ${analysis.models?.join(", ") || "basic entities"}

Use modern ES6+ syntax. Include error handling and validation.
Respond with JSON: { "files": [{ "fileName": string, "content": string }] }`
        },
        {
          role: "user",
          content: `Create backend for: ${prompt}`
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 4096,
    });

    const backendData = JSON.parse(backendResponse.choices[0].message.content || "{}");

    // Step 3: Generate frontend code
    const frontendResponse = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `Generate React + Next.js frontend code. Create:
1. App.tsx - Main app component with routing
2. HomePage.tsx - Landing page
${analysis.pages?.map((p: string, i: number) => `${i + 3}. ${p}.tsx - Page component`).join("\n") || ""}

Use React hooks, TailwindCSS for styling, and axios for API calls.
Respond with JSON: { "files": [{ "fileName": string, "content": string }] }`
        },
        {
          role: "user",
          content: `Create frontend for: ${prompt}`
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 4096,
    });

    const frontendData = JSON.parse(frontendResponse.choices[0].message.content || "{}");

    // Step 4: Generate config files
    const configFiles: GeneratedFile[] = [
      {
        fileName: "package.json",
        filePath: "package.json",
        language: "json",
        fileType: "config",
        content: JSON.stringify({
          name: analysis.appName?.toLowerCase().replace(/\s+/g, "-") || "generated-app",
          version: "1.0.0",
          scripts: {
            dev: "node server.js",
            start: "node server.js"
          },
          dependencies: {
            express: "^4.18.2",
            cors: "^2.8.5",
            "body-parser": "^1.20.2",
            react: "^18.2.0",
            "react-dom": "^18.2.0",
            axios: "^1.6.0"
          }
        }, null, 2)
      },
      {
        fileName: "vercel.json",
        filePath: "vercel.json",
        language: "json",
        fileType: "config",
        content: JSON.stringify({
          version: 2,
          builds: [
            { src: "server.js", use: "@vercel/node" }
          ],
          routes: [
            { src: "/api/(.*)", dest: "/server.js" },
            { src: "/(.*)", dest: "/index.html" }
          ]
        }, null, 2)
      }
    ];

    // Format the response
    const backend: GeneratedFile[] = (backendData.files || []).map((f: any) => ({
      fileName: f.fileName,
      filePath: `backend/${f.fileName}`,
      language: "javascript",
      fileType: "backend" as const,
      content: f.content
    }));

    const frontend: GeneratedFile[] = (frontendData.files || []).map((f: any) => ({
      fileName: f.fileName,
      filePath: `frontend/${f.fileName}`,
      language: f.fileName.endsWith(".tsx") ? "typescript" : "javascript",
      fileType: "frontend" as const,
      content: f.content
    }));

    return {
      backend,
      frontend,
      config: configFiles,
      routes: analysis.endpoints || [],
      authType: analysis.authType || "none"
    };

  } catch (error) {
    console.error("OpenAI generation error:", error);
    throw new Error("Failed to generate code: " + (error as Error).message);
  }
}
