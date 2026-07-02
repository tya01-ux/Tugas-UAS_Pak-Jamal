import { Request, Response } from "express";
import { prisma } from "../lib/db.js";

// CREATE FAVORITE (toggle-friendly: cek dulu biar gak duplikat)
export const createFavorite = async (req: Request, res: Response) => {
  try {
    const { userId, cafeId } = req.body;

    if (!userId || !cafeId) {
      return res.status(400).json({
        message: "User ID and Cafe ID are required",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: Number(userId) },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const cafe = await prisma.cafe.findUnique({
      where: { id: Number(cafeId) },
    });

    if (!cafe) {
      return res.status(404).json({ message: "Cafe not found" });
    }

    const existing = await prisma.favorite.findUnique({
      where: {
        userId_cafeId: {
          userId: Number(userId),
          cafeId: Number(cafeId),
        },
      },
    });

    if (existing) {
      return res.status(400).json({
        message: "Cafe already in favorites",
      });
    }

    const favorite = await prisma.favorite.create({
      data: {
        userId: Number(userId),
        cafeId: Number(cafeId),
      },
      include: {
        cafe: true,
      },
    });

    // Catat ke activity log
    await prisma.activityLog.create({
      data: {
        userId: Number(userId),
        action: "ADD_FAVORITE",
        entityType: "Cafe",
        entityId: Number(cafeId),
        description: `Menambahkan ${cafe.name} ke favorit`,
      },
    });

    res.status(201).json({
      message: "Cafe added to favorites",
      data: favorite,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET ALL FAVORITES (admin/global)
export const getAllFavorites = async (_req: Request, res: Response) => {
  try {
    const favorites = await prisma.favorite.findMany({
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        cafe: true,
      },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      message: "Success get all favorites",
      data: favorites,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET FAVORITES BY USER
export const getFavoritesByUser = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const favorites = await prisma.favorite.findMany({
      where: { userId: Number(userId) },
      include: {
        cafe: {
          include: {
            tenant: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      message: "Success get user favorites",
      data: favorites,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET FAVORITE BY ID
export const getFavoriteById = async (req: Request, res: Response) => {
  try {
    const favorite = await prisma.favorite.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        user: { select: { id: true, name: true, email: true } },
        cafe: true,
      },
    });

    if (!favorite) {
      return res.status(404).json({ message: "Favorite not found" });
    }

    res.status(200).json({
      message: "Success get favorite",
      data: favorite,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// DELETE FAVORITE (by id)
export const deleteFavorite = async (req: Request, res: Response) => {
  try {
    const favorite = await prisma.favorite.findUnique({
      where: { id: Number(req.params.id) },
      include: { cafe: true },
    });

    if (!favorite) {
      return res.status(404).json({ message: "Favorite not found" });
    }

    await prisma.favorite.delete({
      where: { id: Number(req.params.id) },
    });

    await prisma.activityLog.create({
      data: {
        userId: favorite.userId,
        action: "REMOVE_FAVORITE",
        entityType: "Cafe",
        entityId: favorite.cafeId,
        description: `Menghapus ${favorite.cafe.name} dari favorit`,
      },
    });

    res.status(200).json({
      message: "Favorite removed",
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// DELETE FAVORITE (by userId + cafeId — buat tombol toggle "unfavorite" di UI)
export const deleteFavoriteByUserAndCafe = async (req: Request, res: Response) => {
  try {
    const { userId, cafeId } = req.body;

    if (!userId || !cafeId) {
      return res.status(400).json({
        message: "User ID and Cafe ID are required",
      });
    }

    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_cafeId: {
          userId: Number(userId),
          cafeId: Number(cafeId),
        },
      },
      include: { cafe: true },
    });

    if (!favorite) {
      return res.status(404).json({ message: "Favorite not found" });
    }

    await prisma.favorite.delete({
      where: { id: favorite.id },
    });

    await prisma.activityLog.create({
      data: {
        userId: Number(userId),
        action: "REMOVE_FAVORITE",
        entityType: "Cafe",
        entityId: Number(cafeId),
        description: `Menghapus ${favorite.cafe.name} dari favorit`,
      },
    });

    res.status(200).json({
      message: "Favorite removed",
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};