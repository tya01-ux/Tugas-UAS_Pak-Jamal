import { Request, Response } from "express";
import { prisma } from "../lib/db.js";
import { logActivity } from "../lib/activityLogger.js";


// GET /favorites?userId=1
export const getFavorites = async (req: Request, res: Response) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ message: "userId wajib diisi" });

    const favorites = await prisma.favorite.findMany({
      where: { userId: Number(userId) },
      include: { cafe: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(favorites);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data favorit" });
  }
};

// POST /favorites  body: { userId, cafeId }
export const addFavorite = async (req: Request, res: Response) => {
  try {
    const { userId, cafeId } = req.body;

    if (!userId || !cafeId) {
      return res.status(400).json({ message: "userId dan cafeId wajib diisi" });
    }

    const existing = await prisma.favorite.findUnique({
      where: { userId_cafeId: { userId, cafeId } },
    });
    if (existing) {
      return res.status(400).json({ message: "Cafe ini sudah ada di favorit" });
    }

    const favorite = await prisma.favorite.create({
      data: { userId, cafeId },
      include: { cafe: true },
    });

    await logActivity(userId, "ADD_FAVORITE", "Cafe", `Menambahkan ${favorite.cafe.name} ke favorit`, cafeId);

    res.status(201).json(favorite);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menambah favorit" });
  }
};

// DELETE /favorites  body: { userId, cafeId }
export const removeFavorite = async (req: Request, res: Response) => {
  try {
    const { userId, cafeId } = req.body;

    if (!userId || !cafeId) {
      return res.status(400).json({ message: "userId dan cafeId wajib diisi" });
    }

    const favorite = await prisma.favorite.findUnique({
      where: { userId_cafeId: { userId, cafeId } },
      include: { cafe: true },
    });

    if (!favorite) {
      return res.status(404).json({ message: "Favorit tidak ditemukan" });
    }

    await prisma.favorite.delete({
      where: { userId_cafeId: { userId, cafeId } },
    });

    await logActivity(userId, "REMOVE_FAVORITE", "Cafe", `Menghapus ${favorite.cafe.name} dari favorit`, cafeId);

    res.json({ message: "Favorit berhasil dihapus" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menghapus favorit" });
  }
};