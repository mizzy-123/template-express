import { Router } from "express";
import rateLimit from "express-rate-limit";
import { UserController } from "../controller/user.controller";

export const publicRouter = Router();

publicRouter.post("/login", UserController.login);
publicRouter.post("/register", UserController.register);
// Refresh token
publicRouter.post("/refresh-token", UserController.refreshToken);
