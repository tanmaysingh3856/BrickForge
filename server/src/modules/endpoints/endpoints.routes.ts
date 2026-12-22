import { Router } from "express";
import { EndpointsController } from "./endpoints.controller.js";

export const endpointsRoutes = Router();
const controller = new EndpointsController();

endpointsRoutes.get("/", controller.list);
endpointsRoutes.get("/:id", controller.getById);
endpointsRoutes.post("/", controller.create);
endpointsRoutes.patch("/:id", controller.update);
endpointsRoutes.delete("/:id", controller.delete);
endpointsRoutes.post("/:id/duplicate", controller.duplicate);
