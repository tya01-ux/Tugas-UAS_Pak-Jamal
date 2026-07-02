import { Request, Response } from "express";
import { prisma } from "../lib/db.js";
import { logActivity } from "../lib/activityLogger.js";

// GET ALL CAFE
export const getAllCafe = async (_req: Request, res: Response) => {
  try {
    const cafes = await prisma.cafe.findMany({
      include: {
        tenant: true,
        values: {
          include: {
            criteria: true,
          },
        },
      },
    });

    res.status(200).json({
      message: "Success get all cafe",
      data: cafes,
    });
  } catch (error) {
    console.error("[getAllCafe ERROR]", error);
    res.status(500).json({
      message: "Internal server error",
      error: String(error),
    });
  }
};

// CREATE CAFE
export const createCafe = async (req: Request, res: Response) => {
  try {
    const { tenantId, name, image, lokasi, address, description, userId } = req.body;

    if (!tenantId || !name || !address) {
      return res.status(400).json({
        message: "Tenant, name and address are required",
      });
    }

    const cafe = await prisma.cafe.create({
      data: {
        tenantId: Number(tenantId),
        name,
        image,
        lokasi,
        address,
        description,
      },
    });

    // ⬇️ TAMBAHAN LOG
    if (userId) {
      await logActivity(
        Number(userId),
        "CREATE_CAFE",
        "Cafe",
        `Menambahkan cafe baru: ${cafe.name}`,
        cafe.id
      );
    }

    res.status(201).json({
      message: "Cafe created",
      data: cafe,
    });
  } catch (error) {
    console.error("[createCafe ERROR]", error);
    res.status(500).json({
      message: "Internal server error",
      error: String(error),
    });
  }
};

// UPDATE CAFE
export const updateCafe = async (req: Request, res: Response) => {
  try {
    const { tenantId, name, image, lokasi, address, description, userId } = req.body;

    const cafe = await prisma.cafe.update({
      where: {
        id: Number(req.params.id),
      },
      data: {
        tenantId: Number(tenantId),
        name,
        image,
        lokasi,
        address,
        description,
      },
    });

    // TAMBAHAN LOG
    if (userId) {
      await logActivity(
        Number(userId),
        "UPDATE_CAFE",
        "Cafe",
        `Memperbarui data cafe: ${cafe.name}`,
        cafe.id
      );
    }

    res.status(200).json({
      message: "Cafe updated",
      data: cafe,
    });
  } catch (error) {
    console.error("[updateCafe ERROR]", error);
    res.status(500).json({
      message: "Internal server error",
      error: String(error),
    });
  }
};

// GET CAFE BY ID
export const getCafeById = async (req: Request, res: Response) => {
  try {
    const cafe = await prisma.cafe.findUnique({
      where: {
        id: Number(req.params.id),
      },
      include: {
        tenant: true,
        values: {
          include: {
            criteria: true,
          },
        },
      },
    });

    if (!cafe) {
      return res.status(404).json({
        message: "Cafe not found",
      });
    }

    res.status(200).json({
      message: "Success get cafe",
      data: cafe,
    });
  } catch (error) {
    console.error("[getCafeById ERROR]", error);
    res.status(500).json({
      message: "Internal server error",
      error: String(error),
    });
  }
};

// DELETE CAFE
export const deleteCafe = async (req: Request, res: Response) => {
  try {
    // Ambil dulu datanya sebelum dihapus, biar nama cafe-nya masih ada buat ditulis di log
    const cafe = await prisma.cafe.findUnique({
      where: { id: Number(req.params.id) },
    });

    if (!cafe) {
      return res.status(404).json({ message: "Cafe not found" });
    }

    await prisma.cafe.delete({
      where: {
        id: Number(req.params.id),
      },
    });

    // ⬇️ TAMBAHAN LOG
    const userId = req.body.userId || req.query.userId;
    if (userId) {
      await logActivity(
        Number(userId),
        "DELETE_CAFE",
        "Cafe",
        `Menghapus cafe: ${cafe.name}`,
        cafe.id
      );
    }

    res.status(200).json({
      message: "Cafe deleted",
    });
  } catch (error) {
    console.error("[deleteCafe ERROR]", error);
    res.status(500).json({
      message: "Internal server error",
      error: String(error),
    });
  }
};