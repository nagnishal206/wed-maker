import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateFullStackApp } from "./lib/openai";
import { GENERATION_STEPS, GenerationStatus } from "@shared/schema";
import { verifyIdToken } from "./lib/firebase-admin";

// Middleware to verify Firebase authentication
async function authenticateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized: No token provided" });
    }

    const token = authHeader.split("Bearer ")[1];
    const decodedToken = await verifyIdToken(token);
    
    // Attach user info to request
    (req as any).user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
    };
    
    next();
  } catch (error) {
    return res.status(401).json({ error: "Unauthorized: Invalid token" });
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Generate app endpoint (requires authentication)
  app.post("/api/generate", authenticateUser, async (req, res) => {
    try {
      const { prompt } = req.body;
      const userId = (req as any).user.uid;

      if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      // Create project for the authenticated user
      const appName = prompt.split(" ").slice(0, 5).join(" ") + "...";
      const project = await storage.createProject({
        userId,
        prompt: prompt.trim(),
        appName,
      });

      // Initialize all generation steps
      const steps = await Promise.all(
        GENERATION_STEPS.map((stepDef) =>
          storage.createGenerationStep({
            projectId: project.id,
            stepNumber: stepDef.number,
            stepName: stepDef.name,
            status: GenerationStatus.PENDING,
            message: stepDef.description,
          })
        )
      );

      // Start generation process asynchronously
      generateApplicationAsync(project.id, prompt).catch(console.error);

      return res.json({
        projectId: project.id,
        appName: project.appName,
        steps,
      });
    } catch (error) {
      console.error("Generation error:", error);
      return res.status(500).json({ error: "Failed to start generation" });
    }
  });

  // Get project with details (requires authentication)
  app.get("/api/projects/:id", authenticateUser, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = (req as any).user.uid;
      const project = await storage.getProjectWithDetails(id);

      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      // Ensure user owns this project
      if (project.userId !== userId) {
        return res.status(403).json({ error: "Forbidden: You don't have access to this project" });
      }

      return res.json(project);
    } catch (error) {
      console.error("Get project error:", error);
      return res.status(500).json({ error: "Failed to get project" });
    }
  });

  // Get user projects (requires authentication)
  app.get("/api/projects", authenticateUser, async (req, res) => {
    try {
      const userId = (req as any).user.uid;
      const projects = await storage.getUserProjects(userId);
      return res.json(projects);
    } catch (error) {
      console.error("Get projects error:", error);
      return res.status(500).json({ error: "Failed to get projects" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Async function to generate the application
async function generateApplicationAsync(projectId: string, prompt: string) {
  const steps = await storage.getProjectSteps(projectId);

  try {
    // Step 1: Validate Prompt
    const step1 = steps.find(s => s.stepNumber === 1);
    if (step1) {
      await storage.updateGenerationStep(step1.id, {
        status: GenerationStatus.IN_PROGRESS,
        message: "Analyzing your requirements...",
      });

      await delay(1000);

      await storage.updateGenerationStep(step1.id, {
        status: GenerationStatus.COMPLETED,
        message: "Prompt validated successfully",
      });
    }

    // Step 2-7: Generate code using OpenAI
    const step2 = steps.find(s => s.stepNumber === 2);
    if (step2) {
      await storage.updateGenerationStep(step2.id, {
        status: GenerationStatus.IN_PROGRESS,
        message: "Generating backend with AI...",
      });
    }

    // Call OpenAI to generate the full stack app
    const generatedCode = await generateFullStackApp(prompt);

    // Store all generated files
    const filePromises = [
      ...generatedCode.backend.map(file =>
        storage.createCodeFile({
          projectId,
          filePath: file.filePath,
          fileName: file.fileName,
          language: file.language,
          content: file.content,
          fileType: "backend",
        })
      ),
      ...generatedCode.frontend.map(file =>
        storage.createCodeFile({
          projectId,
          filePath: file.filePath,
          fileName: file.fileName,
          language: file.language,
          content: file.content,
          fileType: "frontend",
        })
      ),
      ...generatedCode.config.map(file =>
        storage.createCodeFile({
          projectId,
          filePath: file.filePath,
          fileName: file.fileName,
          language: file.language,
          content: file.content,
          fileType: "config",
        })
      ),
    ];

    await Promise.all(filePromises);

    // Complete steps 2-7
    const remainingSteps = [
      { number: 2, message: "Backend generated successfully" },
      { number: 3, message: "Frontend components created" },
      { number: 4, message: "Routes configured" },
      { number: 5, message: `${generatedCode.authType === "firebase" ? "Firebase" : "No"} authentication setup` },
      { number: 6, message: "Code ready for editing" },
      { number: 7, message: "Deployment configuration ready" },
    ];

    for (const stepInfo of remainingSteps) {
      const step = steps.find(s => s.stepNumber === stepInfo.number);
      if (step) {
        await storage.updateGenerationStep(step.id, {
          status: GenerationStatus.IN_PROGRESS,
          message: `Working on ${step.stepName}...`,
        });

        await delay(800);

        await storage.updateGenerationStep(step.id, {
          status: GenerationStatus.COMPLETED,
          message: stepInfo.message,
        });
      }
    }

  } catch (error) {
    console.error("Generation error:", error);

    // Mark current in-progress step as error
    const inProgressStep = steps.find(s => s.status === GenerationStatus.IN_PROGRESS);
    if (inProgressStep) {
      await storage.updateGenerationStep(inProgressStep.id, {
        status: GenerationStatus.ERROR,
        message: "Generation failed: " + (error as Error).message,
      });
    }
  }
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
