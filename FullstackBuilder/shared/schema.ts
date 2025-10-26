import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Generation steps enum
export enum GenerationStatus {
  PENDING = "pending",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
  ERROR = "error"
}

// Generated projects
export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  prompt: text("prompt").notNull(),
  appName: text("app_name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Generation steps tracking
export const generationSteps = pgTable("generation_steps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id).notNull(),
  stepNumber: integer("step_number").notNull(),
  stepName: text("step_name").notNull(),
  status: text("status").notNull().default(GenerationStatus.PENDING),
  message: text("message"),
  completedAt: timestamp("completed_at"),
});

// Code files generated
export const codeFiles = pgTable("code_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id).notNull(),
  filePath: text("file_path").notNull(),
  fileName: text("file_name").notNull(),
  language: text("language").notNull(),
  content: text("content").notNull(),
  fileType: text("file_type").notNull(), // backend, frontend, config
});

// Zod schemas for validation
export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
});

export const insertGenerationStepSchema = createInsertSchema(generationSteps).omit({
  id: true,
  completedAt: true,
});

export const insertCodeFileSchema = createInsertSchema(codeFiles).omit({
  id: true,
});

// TypeScript types
export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export type GenerationStep = typeof generationSteps.$inferSelect;
export type InsertGenerationStep = z.infer<typeof insertGenerationStepSchema>;

export type CodeFile = typeof codeFiles.$inferSelect;
export type InsertCodeFile = z.infer<typeof insertCodeFileSchema>;

// Frontend-only types for UI state
export interface GenerateAppRequest {
  prompt: string;
}

export interface GenerateAppResponse {
  projectId: string;
  appName: string;
  steps: GenerationStep[];
}

export interface ProjectWithDetails extends Project {
  steps: GenerationStep[];
  files: CodeFile[];
}

// Step definitions for the generation process
export const GENERATION_STEPS = [
  { number: 1, name: "Validate Prompt", description: "Analyzing your requirements" },
  { number: 2, name: "Backend Generation", description: "Creating API endpoints and server logic" },
  { number: 3, name: "Frontend Generation", description: "Building React components and UI" },
  { number: 4, name: "Routing Setup", description: "Configuring navigation and routes" },
  { number: 5, name: "Authentication Setup", description: "Implementing user authentication" },
  { number: 6, name: "Code Editor Ready", description: "Preparing code for viewing and editing" },
  { number: 7, name: "Deployment Ready", description: "Generating deployment configuration" },
];
