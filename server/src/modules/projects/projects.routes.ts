import { Router } from "express";
import { projectsController } from "./projects.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";

export const projectsRoutes = Router();

// Apply auth middleware to all project routes
projectsRoutes.use(authMiddleware);

projectsRoutes.get("/", (req, res, next) => projectsController.list(req, res, next));
projectsRoutes.post("/", (req, res, next) => projectsController.create(req, res, next));
projectsRoutes.get("/:id", (req, res, next) => projectsController.get(req, res, next));
projectsRoutes.patch("/:id", (req, res, next) => projectsController.update(req, res, next));
projectsRoutes.delete("/:id", (req, res, next) => projectsController.delete(req, res, next));
