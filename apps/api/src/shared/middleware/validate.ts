import type { z } from "zod";
import type { Request, Response, NextFunction } from "express";
import { ValidationError } from "../errors";

export function validate(schema: z.ZodType) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(
        new ValidationError(
          "Validation failed",
          result.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
        )
      );
    }
    req.body = result.data;
    next();
  };
}
