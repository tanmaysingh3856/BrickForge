import { Router } from "express";
import { BricksController } from "./bricks.controller.js";

export const bricksRoutes = Router();
const controller = new BricksController();

bricksRoutes.get("/", controller.list);
bricksRoutes.post("/", controller.create);
bricksRoutes.patch("/:id", controller.update);
bricksRoutes.delete("/:id", controller.delete);
bricksRoutes.put("/reorder", controller.reorder);
bricksRoutes.post("/:id/generate", controller.generate);
bricksRoutes.post("/:id/test", controller.test);
bricksRoutes.post("/validate/:endpointId", controller.validateChain);
bricksRoutes.get("/:id/versions", controller.getCodeVersions);
bricksRoutes.post("/compare-versions", controller.compareVersions);
