import { Request, Response } from "express";
import { prisma } from "../lib/db.js";

// CREATE LOG (manual — biasanya dipanggil internal dari controller lain)
export const createActivityLog = async (req: Request, res: Response) => {
  try {
    const { userId, action, entityType, entityId, description } = req.body;

    if (!userId || !action || !entityType || !description) {
      return res.status(400).json({
        message: "userId, action, entityType, and description are required",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: Number(userId) },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const log = await prisma.activityLog.create({
      data: {
        userId: Number(userId),
        action,
        entityType,
        entityId: entityId !== undefined ? Number(entityId) : null,
        description,
      },
    });

    res.status(201).json({
      message: "Activity log created",
      data: log,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET ALL LOGS (admin) — support pagination & filter sederhana
export const getAllActivityLogs = async (req: Request, res: Response) => {
  try {
    const { userId, action, entityType, limit, page } = req.query;

    const where: any = {};
    if (userId) where.userId = Number(userId);
    if (action) where.action = String(action);
    if (entityType) where.entityType = String(entityType);

    const take = limit ? Number(limit) : 50;
    const currentPage = page ? Number(page) : 1;
    const skip = (currentPage - 1) * take;

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
        take,
        skip,
      }),
      prisma.activityLog.count({ where }),
    ]);

    res.status(200).json({
      message: "Success get all activity logs",
      data: logs,
      meta: {
        total,
        page: currentPage,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET LOGS BY USER
export const getActivityLogsByUser = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { limit } = req.query;

    const logs = await prisma.activityLog.findMany({
      where: { userId: Number(userId) },
      orderBy: { createdAt: "desc" },
      take: limit ? Number(limit) : 20,
    });

    res.status(200).json({
      message: "Success get user activity logs",
      data: logs,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET LOG BY ID
export const getActivityLogById = async (req: Request, res: Response) => {
  try {
    const log = await prisma.activityLog.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!log) {
      return res.status(404).json({ message: "Activity log not found" });
    }

    res.status(200).json({
      message: "Success get activity log",
      data: log,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// DELETE LOG (admin cleanup)
export const deleteActivityLog = async (req: Request, res: Response) => {
  try {
    await prisma.activityLog.delete({
      where: { id: Number(req.params.id) },
    });

    res.status(200).json({
      message: "Activity log deleted",
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};