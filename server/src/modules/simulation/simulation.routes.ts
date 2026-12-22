import { Router } from "express";
import { SimulationController } from "./simulation.controller.js";

const router = Router();
const controller = new SimulationController();

router.post("/run", controller.run);
router.post("/enqueue", controller.enqueue);
router.get("/job/:id", controller.getJob);
router.get("/history/:endpointId", controller.getHistory);

export const simulationRoutes = router;
