import { Router } from "express";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { usersRoutes } from "./modules/users/users.routes.js";
import { endpointsRoutes } from "./modules/endpoints/endpoints.routes.js";
import { bricksRoutes } from "./modules/bricks/bricks.routes.js";
import { generationRoutes } from "./modules/generation/generation.routes.js";
import { simulationRoutes } from "./modules/simulation/simulation.routes.js";
import { exportRoutes } from "./modules/export/export.routes.js";
import { projectsRoutes } from "./modules/projects/projects.routes.js";
import { authMiddleware } from "./middleware/auth.middleware.js";
import { requireOwnership } from "./middleware/ownership.middleware.js";

export const router = Router();

router.use("/auth", authRoutes);
router.use(authMiddleware);
router.use("/users", usersRoutes);
router.use("/endpoints", requireOwnership("endpoints"), endpointsRoutes);
router.use("/bricks", requireOwnership("bricks"), bricksRoutes);
router.use("/generation", requireOwnership("generation"), generationRoutes);
router.use("/simulation", requireOwnership("simulation"), simulationRoutes);
router.use("/export", requireOwnership("export"), exportRoutes);
router.use("/projects", projectsRoutes);
