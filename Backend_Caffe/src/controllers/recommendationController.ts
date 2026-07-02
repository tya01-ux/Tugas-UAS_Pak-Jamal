import { Request, Response } from "express";
import { prisma } from "../lib/db.js";
import { calculateSAW } from "../services/sawService.js";
import { calculateWP } from "../services/wpService.js";
import { calculateTOPSIS } from "../services/topsisService.js";

// POST /recommendations — hitung & simpan
export const getRecommendation = async (req: Request, res: Response) => {
  try {
    const { userId, method, tenantId } = req.body;

    if (!userId || !method || !tenantId) {
      return res.status(400).json({
        message: "userId, method, dan tenantId wajib diisi",
      });
    }

    const cafes = await prisma.cafe.findMany({
      where: { tenantId: Number(tenantId) },
      include: {
        tenant: true,
        values: {
          include: {
            criteria: true,
          },
        },
      },
    });

    if (cafes.length === 0) {
      return res.status(400).json({
        message: "Tidak ada cafe pada tenant ini",
      });
    }

    const criterias = await prisma.criteria.findMany({
      where: { tenantId: Number(tenantId) },
    });

    if (criterias.length === 0) {
      return res.status(400).json({
        message: "Tidak ada kriteria pada tenant ini",
      });
    }

    let result;

    if (method === "SAW") {
      result = calculateSAW(cafes, criterias);
    } else if (method === "WP") {
      result = calculateWP(cafes, criterias);
    } else if (method === "TOPSIS") {
      result = calculateTOPSIS(cafes, criterias);
    } else {
      return res.status(400).json({
        message: "Metode tidak valid. Gunakan SAW, WP, atau TOPSIS",
      });
    }

    if (!result || result.length === 0) {
      return res.status(500).json({
        message: "Hasil perhitungan kosong",
      });
    }

    const saved = await prisma.recommendation.create({
      data: {
        userId: Number(userId),
        totalScore: result[0]?.score ?? 0,
        method,
        result,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    res.status(200).json({
      message: "Rekomendasi berhasil dihitung",
      method,
      recommendationId: saved.id,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error,
    });
  }
};

// GET /recommendations — ambil semua riwayat
export const getAllRecommendations = async (req: Request, res: Response) => {
  try {
    const recommendations = await prisma.recommendation.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    res.status(200).json(recommendations);
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error,
    });
  }
};

// DELETE /recommendations/:id — hapus riwayat
export const deleteRecommendation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const existing = await prisma.recommendation.findUnique({
      where: { id: Number(id) },
    });

    if (!existing) {
      return res.status(404).json({
        message: "Riwayat rekomendasi tidak ditemukan",
      });
    }

    await prisma.recommendation.delete({
      where: { id: Number(id) },
    });

    res.status(200).json({
      message: "Riwayat rekomendasi berhasil dihapus",
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error,
    });
  }
};