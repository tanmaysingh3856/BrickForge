import { Router } from "express";
import { GenerationController } from "./generation.controller.js";

export const generationRoutes = Router();
const controller = new GenerationController();

generationRoutes.post("/generate", controller.generate);
generationRoutes.post("/regenerate/:brickId", controller.regenerate);
