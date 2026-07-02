import { Response, NextFunction } from "express";
import { CustomRequest } from "./authMiddleware.js";

export const checkAdmin = (
  req: CustomRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }

  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "Access denied. Admin only",
    });
  }

  next();
};