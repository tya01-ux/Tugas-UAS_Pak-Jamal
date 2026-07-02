import { Request, Response } from "express";
import { prisma } from "../lib/db.js";

// CREATE / SET SATU BOBOT (single criteria)
export const createUserCriteriaWeight = async (req: Request, res: Response) => {
  try {
    const { userId, tenantId, criteriaId, weight } = req.body;

    if (!userId || !tenantId || !criteriaId || weight === undefined) {
      return res.status(400).json({
        message: "userId, tenantId, criteriaId, and weight are required",
      });
    }

    const criteria = await prisma.criteria.findUnique({
      where: { id: Number(criteriaId) },
    });

    if (!criteria) {
      return res.status(404).json({ message: "Criteria not found" });
    }

    if (criteria.tenantId !== Number(tenantId)) {
      return res.status(400).json({
        message: "Criteria does not belong to this tenant",
      });
    }

    const existing = await prisma.userCriteriaWeight.findUnique({
      where: {
        userId_tenantId_criteriaId: {
          userId: Number(userId),
          tenantId: Number(tenantId),
          criteriaId: Number(criteriaId),
        },
      },
    });

    if (existing) {
      return res.status(400).json({
        message: "Weight for this criteria already exists. Use update instead.",
      });
    }

    const userWeight = await prisma.userCriteriaWeight.create({
      data: {
        userId: Number(userId),
        tenantId: Number(tenantId),
        criteriaId: Number(criteriaId),
        weight: Number(weight),
      },
      include: { criteria: true },
    });

    res.status(201).json({
      message: "User criteria weight created",
      data: userWeight,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// BULK SET / UPSERT BOBOT — paling penting, dipakai dari form "atur preferensi"
// Body: { userId, tenantId, weights: [{ criteriaId, weight }, ...] }
export const setUserCriteriaWeights = async (req: Request, res: Response) => {
  try {
    const { userId, tenantId, weights } = req.body;

    if (!userId || !tenantId || !Array.isArray(weights) || weights.length === 0) {
      return res.status(400).json({
        message: "userId, tenantId, and a non-empty weights array are required",
      });
    }

    // Validasi semua criteria milik tenant yang sama
    const criteriaIds = weights.map((w: any) => Number(w.criteriaId));
    const criterias = await prisma.criteria.findMany({
      where: {
        id: { in: criteriaIds },
        tenantId: Number(tenantId),
      },
    });

    if (criterias.length !== criteriaIds.length) {
      return res.status(400).json({
        message: "Some criteria are invalid or do not belong to this tenant",
      });
    }

    // Validasi total bobot harus mendekati 1 (toleransi pembulatan)
    const totalWeight = weights.reduce(
      (sum: number, w: any) => sum + Number(w.weight),
      0
    );

    if (Math.abs(totalWeight - 1) > 0.01) {
      return res.status(400).json({
        message: `Total bobot harus berjumlah 1.0 (saat ini: ${totalWeight.toFixed(2)})`,
      });
    }

    // Upsert tiap kriteria
    const results = await Promise.all(
      weights.map((w: any) =>
        prisma.userCriteriaWeight.upsert({
          where: {
            userId_tenantId_criteriaId: {
              userId: Number(userId),
              tenantId: Number(tenantId),
              criteriaId: Number(w.criteriaId),
            },
          },
          update: {
            weight: Number(w.weight),
          },
          create: {
            userId: Number(userId),
            tenantId: Number(tenantId),
            criteriaId: Number(w.criteriaId),
            weight: Number(w.weight),
          },
          include: { criteria: true },
        })
      )
    );

    // Catat ke activity log
    await prisma.activityLog.create({
      data: {
        userId: Number(userId),
        action: "SET_CRITERIA_WEIGHT",
        entityType: "Tenant",
        entityId: Number(tenantId),
        description: `Mengatur preferensi bobot kriteria untuk tenant #${tenantId}`,
      },
    });

    res.status(200).json({
      message: "User criteria weights saved",
      data: results,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET ALL (admin)
export const getAllUserCriteriaWeights = async (req: Request, res: Response) => {
  try {
    const { userId, tenantId } = req.query;

    const where: any = {};
    if (userId) where.userId = Number(userId);
    if (tenantId) where.tenantId = Number(tenantId);

    const weights = await prisma.userCriteriaWeight.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        tenant: { select: { id: true, name: true } },
        criteria: true,
      },
      orderBy: { criteriaId: "asc" },
    });

    res.status(200).json({
      message: "Success get all user criteria weights",
      data: weights,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET BOBOT MILIK SATU USER UNTUK SATU TENANT
// (dipakai buat load form preferensi & buat hitung SPK)
export const getUserCriteriaWeightsByUserAndTenant = async (
  req: Request,
  res: Response
) => {
  try {
    const { userId, tenantId } = req.params;

    const weights = await prisma.userCriteriaWeight.findMany({
      where: {
        userId: Number(userId),
        tenantId: Number(tenantId),
      },
      include: { criteria: true },
      orderBy: { criteriaId: "asc" },
    });

    res.status(200).json({
      message: "Success get user criteria weights",
      data: weights,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET SATU BOBOT BY ID
export const getUserCriteriaWeightById = async (
  req: Request,
  res: Response
) => {
  try {
    const weight = await prisma.userCriteriaWeight.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        user: { select: { id: true, name: true, email: true } },
        tenant: { select: { id: true, name: true } },
        criteria: true,
      },
    });

    if (!weight) {
      return res.status(404).json({ message: "Weight not found" });
    }

    res.status(200).json({
      message: "Success get user criteria weight",
      data: weight,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// UPDATE SATU BOBOT
export const updateUserCriteriaWeight = async (
  req: Request,
  res: Response
) => {
  try {
    const { weight } = req.body;

    if (weight === undefined) {
      return res.status(400).json({ message: "weight is required" });
    }

    const updated = await prisma.userCriteriaWeight.update({
      where: { id: Number(req.params.id) },
      data: { weight: Number(weight) },
      include: { criteria: true },
    });

    res.status(200).json({
      message: "User criteria weight updated",
      data: updated,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// DELETE SATU BOBOT
export const deleteUserCriteriaWeight = async (
  req: Request,
  res: Response
) => {
  try {
    await prisma.userCriteriaWeight.delete({
      where: { id: Number(req.params.id) },
    });

    res.status(200).json({
      message: "User criteria weight deleted",
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// RESET KE BOBOT DEFAULT (hapus semua preferensi user untuk tenant tertentu,
// jadi sistem fallback ke Criteria.weight bawaan admin)
export const resetUserCriteriaWeights = async (req: Request, res: Response) => {
  try {
    const { userId, tenantId } = req.params;

    await prisma.userCriteriaWeight.deleteMany({
      where: {
        userId: Number(userId),
        tenantId: Number(tenantId),
      },
    });

    res.status(200).json({
      message: "User criteria weights reset to default",
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};