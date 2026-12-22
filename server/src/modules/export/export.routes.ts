import { Router } from "express";
import { ExportController } from "./export.controller.js";

export const exportRoutes = Router();
const controller = new ExportController();

exportRoutes.post("/:endpointId", controller.exportEndpoint);
