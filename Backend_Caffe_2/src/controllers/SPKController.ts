import { Request, Response } from "express";
import prisma from "../lib/db.js";
import { calculateSAW } from "../services/sawService.js";
import { calculateWP } from "../services/wpService.js";
import { calculateTOPSIS } from "../services/topsisService.js";

declare global {
  namespace Express {
    interface Request {
      user?: { id: number };
    }
  }
}

// Helper ambil data cafe + values + criteria per tenant
const getDataByTenant = async (tenantId: number) => {
  const cafes = await prisma.cafe.findMany({
    where: { tenantId, isActive: true },
    include: {
      values: true,
    },
  });

  const criterias = await prisma.criteria.findMany({
    where: { tenantId },
  });

  return { cafes, criterias };
};

const getEffectiveWeights = async (
  userId: number,
  tenantId: number,
  criterias: { id: number }[]
) => {
  const userWeights = await prisma.userCriteriaWeight.findMany({
    where: { userId, tenantId },
  });

  if (userWeights.length > 0) {
    return userWeights.map((w) => ({ criteriaId: w.criteriaId, weight: w.weight }));
  }

  const equalShare = criterias.length > 0 ? 1 / criterias.length : 0;
  return criterias.map((c) => ({ criteriaId: c.id, weight: equalShare }));
};

// SAW
export const rankSAW = async (req: Request, res: Response) => {
  try {
    const { tenantId } = req.params;
    const userId = req.user?.id; 
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { cafes, criterias } = await getDataByTenant(Number(tenantId));

    if (cafes.length === 0 || criterias.length === 0) {
      return res.status(400).json({ message: "Data cafe atau kriteria tidak ditemukan" });
    }

    const weights = await getEffectiveWeights(userId, Number(tenantId), criterias);

    const result = calculateSAW(cafes, criterias, weights);

    res.json({
      method: "SAW",
      tenantId: Number(tenantId),
      total: result.length,
      ranking: result.map((r, i) => ({ rank: i + 1, ...r })),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menghitung SAW" });
  }
};

// WP
export const rankWP = async (req: Request, res: Response) => {
  try {
    const { tenantId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { cafes, criterias } = await getDataByTenant(Number(tenantId));

    if (cafes.length === 0 || criterias.length === 0) {
      return res.status(400).json({ message: "Data cafe atau kriteria tidak ditemukan" });
    }

    const weights = await getEffectiveWeights(userId, Number(tenantId), criterias);

    const result = calculateWP(cafes, criterias, weights);

    res.json({
      method: "WP",
      tenantId: Number(tenantId),
      total: result.length,
      ranking: result.map((r, i) => ({ rank: i + 1, ...r })),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menghitung WP" });
  }
};

// TOPSIS
export const rankTOPSIS = async (req: Request, res: Response) => {
  try {
    const { tenantId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { cafes, criterias } = await getDataByTenant(Number(tenantId));

    if (cafes.length === 0 || criterias.length === 0) {
      return res.status(400).json({ message: "Data cafe atau kriteria tidak ditemukan" });
    }

    const weights = await getEffectiveWeights(userId, Number(tenantId), criterias);

    const result = calculateTOPSIS(cafes, criterias, weights);

    res.json({
      method: "TOPSIS",
      tenantId: Number(tenantId),
      total: result.length,
      ranking: result.map((r, i) => ({ rank: i + 1, ...r })),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menghitung TOPSIS" });
  }
};

// ALL (3 metode sekaligus)
export const rankAll = async (req: Request, res: Response) => {
  try {
    const { tenantId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { cafes, criterias } = await getDataByTenant(Number(tenantId));

    if (cafes.length === 0 || criterias.length === 0) {
      return res.status(400).json({ message: "Data cafe atau kriteria tidak ditemukan" });
    }

    const weights = await getEffectiveWeights(userId, Number(tenantId), criterias);

    const saw = calculateSAW(cafes, criterias, weights);
    const wp = calculateWP(cafes, criterias, weights);
    const topsis = calculateTOPSIS(cafes, criterias, weights);

    res.json({
      tenantId: Number(tenantId),
      SAW: saw.map((r, i) => ({ rank: i + 1, ...r })),
      WP: wp.map((r, i) => ({ rank: i + 1, ...r })),
      TOPSIS: topsis.map((r, i) => ({ rank: i + 1, ...r })),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menghitung semua metode" });
  }
};