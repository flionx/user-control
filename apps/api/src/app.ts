import express from "express";
import cookieParser from "cookie-parser";
import { healthRouter } from "./modules/health";
import { errorHandler } from "./shared/middleware/error-handler";
import { authRouter } from "./modules/auth";
import { usersRouter } from "./modules/users";

export const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);

app.use(errorHandler);
