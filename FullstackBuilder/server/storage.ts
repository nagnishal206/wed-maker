import { randomUUID } from "crypto";
import {
  type User,
  type InsertUser,
  type Project,
  type InsertProject,
  type GenerationStep,
  type InsertGenerationStep,
  type CodeFile,
  type InsertCodeFile,
  type ProjectWithDetails,
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Project operations
  getProject(id: string): Promise<Project | undefined>;
  getProjectWithDetails(id: string): Promise<ProjectWithDetails | undefined>;
  getUserProjects(userId: string): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;

  // Generation step operations
  getProjectSteps(projectId: string): Promise<GenerationStep[]>;
  createGenerationStep(step: InsertGenerationStep): Promise<GenerationStep>;
  updateGenerationStep(id: string, updates: Partial<GenerationStep>): Promise<GenerationStep>;

  // Code file operations
  getProjectFiles(projectId: string): Promise<CodeFile[]>;
  createCodeFile(file: InsertCodeFile): Promise<CodeFile>;
  getCodeFile(id: string): Promise<CodeFile | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private projects: Map<string, Project>;
  private generationSteps: Map<string, GenerationStep>;
  private codeFiles: Map<string, CodeFile>;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
    this.generationSteps = new Map();
    this.codeFiles = new Map();
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Project operations
  async getProject(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async getProjectWithDetails(id: string): Promise<ProjectWithDetails | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;

    const steps = await this.getProjectSteps(id);
    const files = await this.getProjectFiles(id);

    return {
      ...project,
      steps,
      files,
    };
  }

  async getUserProjects(userId: string): Promise<Project[]> {
    return Array.from(this.projects.values()).filter(
      (project) => project.userId === userId,
    );
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = randomUUID();
    const project: Project = {
      ...insertProject,
      id,
      createdAt: new Date(),
    };
    this.projects.set(id, project);
    return project;
  }

  // Generation step operations
  async getProjectSteps(projectId: string): Promise<GenerationStep[]> {
    return Array.from(this.generationSteps.values())
      .filter((step) => step.projectId === projectId)
      .sort((a, b) => a.stepNumber - b.stepNumber);
  }

  async createGenerationStep(insertStep: InsertGenerationStep): Promise<GenerationStep> {
    const id = randomUUID();
    const step: GenerationStep = {
      ...insertStep,
      id,
      completedAt: null,
    };
    this.generationSteps.set(id, step);
    return step;
  }

  async updateGenerationStep(id: string, updates: Partial<GenerationStep>): Promise<GenerationStep> {
    const step = this.generationSteps.get(id);
    if (!step) {
      throw new Error(`Generation step ${id} not found`);
    }

    const updatedStep: GenerationStep = {
      ...step,
      ...updates,
      completedAt: updates.status === "completed" ? new Date() : step.completedAt,
    };

    this.generationSteps.set(id, updatedStep);
    return updatedStep;
  }

  // Code file operations
  async getProjectFiles(projectId: string): Promise<CodeFile[]> {
    return Array.from(this.codeFiles.values())
      .filter((file) => file.projectId === projectId)
      .sort((a, b) => a.filePath.localeCompare(b.filePath));
  }

  async createCodeFile(insertFile: InsertCodeFile): Promise<CodeFile> {
    const id = randomUUID();
    const file: CodeFile = {
      ...insertFile,
      id,
    };
    this.codeFiles.set(id, file);
    return file;
  }

  async getCodeFile(id: string): Promise<CodeFile | undefined> {
    return this.codeFiles.get(id);
  }
}

export const storage = new MemStorage();
