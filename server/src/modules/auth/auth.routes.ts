import { Router } from "express";
import { AuthController } from "./auth.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";

export const authRoutes = Router();
const controller = new AuthController();

authRoutes.post("/register", controller.register.bind(controller));
authRoutes.post("/login", controller.login.bind(controller));
authRoutes.get("/me", authMiddleware, controller.me.bind(controller));
authRoutes.post("/refresh", controller.refresh.bind(controller));
