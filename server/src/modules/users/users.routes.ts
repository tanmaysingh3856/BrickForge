import { Router } from "express";
import { UsersController } from "./users.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";

export const usersRoutes = Router();
const controller = new UsersController();

// All user routes require authentication
usersRoutes.use(authMiddleware);

usersRoutes.get("/me", controller.getProfile.bind(controller));
usersRoutes.patch("/me/email", controller.updateEmail.bind(controller));
usersRoutes.patch("/me/password", controller.changePassword.bind(controller));
usersRoutes.patch("/me/profile", controller.updateProfile.bind(controller));
usersRoutes.delete("/me", controller.deleteAccount.bind(controller));
