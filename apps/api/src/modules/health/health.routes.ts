import { Router } from "express";

const router = Router();

router.get("/", (_, res) => {
  res.status(200).json({
    status: "ok",
    uptime: process.uptime()
  });
});

export { router as healthRouter };
