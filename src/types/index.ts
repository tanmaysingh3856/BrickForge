// ============================================
// BrickForge – Shared Frontend Types
// ============================================

// ---- Brick Types ----

export enum BrickType {
  DB = "db",
  AUTH = "auth",
  SERVICE = "service",
  LOGIC = "logic",
  NOTIFICATION = "notification",
}

export interface BrickSchema {
  type: string;
  properties: Record<string, unknown>;
  required?: string[];
}

export interface Brick {
  id: string;
  endpointId: string;
  type: BrickType;
  orderIndex: number;
  intent: string;
  inputSchema: BrickSchema;
  outputSchema: BrickSchema;
  aiPrompt: string;
  generatedCode: string | null;
  isLocked: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---- Endpoint Types ----

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface Endpoint {
  id: string;
  projectId: string;
  method: HttpMethod;
  route: string;
  version: number;
  bricks: Brick[];
  createdAt: string;
  updatedAt: string;
}

// ---- Project Types ----

export interface Project {
  id: string;
  userId: string;
  name: string;
  description?: string;
  endpoints: Endpoint[];
  createdAt: string;
  updatedAt: string;
}

// ---- User Types ----

export type Plan = "free" | "pro" | "enterprise";

export interface User {
  id: string;
  email: string;
  plan: Plan;
  createdAt: string;
}

// ---- Simulation Types ----

export interface SimulationRequest {
  endpointId: string;
  requestPayload: Record<string, unknown>;
}

export interface SimulationLog {
  brickId: string;
  brickType: BrickType;
  status: "success" | "error" | "skipped";
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  durationMs: number;
  error?: string;
}

export interface SimulationResult {
  id: string;
  endpointId: string;
  requestPayload: Record<string, unknown>;
  responsePayload: Record<string, unknown>;
  logs: SimulationLog[];
  success: boolean;
  totalDurationMs: number;
}

// ---- Execution Context ----

export interface ExecutionContext {
  request: Record<string, unknown>;
  response: Record<string, unknown>;
  state: Record<string, unknown>;
  logs: SimulationLog[];
  errors: string[];
}

// ---- Export Types ----

export enum ExportTarget {
  EXPRESS = "express",
  FASTAPI = "fastapi",
  NESTJS = "nestjs",
}

export interface ExportOptions {
  target: ExportTarget;
  includeOpenAPI: boolean;
  includeTests: boolean;
}
