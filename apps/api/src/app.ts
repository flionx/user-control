import express from "express";
import cookieParser from "cookie-parser";
import { healthRouter } from "./modules/health";

export const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/health", healthRouter);
