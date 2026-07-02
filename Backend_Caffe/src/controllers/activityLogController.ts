import { Request, Response } from "express";
import { prisma } from "../lib/db.js";

// GET /activity-logs?userId=1&limit=10
export const getActivityLogs = async (req: Request, res: Response) => {
  try {
    const { userId, limit } = req.query;
    const where = userId ? { userId: Number(userId) } : {};

    const logs = await prisma.activityLog.findMany({
      where,
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: limit ? Number(limit) : 20,
    });

    res.json(logs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil riwayat aktivitas" });
  }
};