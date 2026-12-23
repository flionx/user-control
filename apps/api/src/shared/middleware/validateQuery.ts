import type z from "zod";
import type { Request, Response, NextFunction } from "express";
import { ValidationError } from "../errors/index.js";

export function validateQuery(schema: z.ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return next(
        new ValidationError(
          "Validation failed",
          result.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
        )
      );
    }
    res.locals.query = result.data;
    next();
  };
}
