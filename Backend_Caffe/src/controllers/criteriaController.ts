import { Request, Response } from "express";
import { prisma } from "../lib/db.js";

// GET ALL CRITERIA
export const getAllCriteria = async (_req: Request, res: Response) => {
  try {
    const criteria = await prisma.criteria.findMany({
      include: {
        tenant: true,
      },
    });

    res.status(200).json({
      message: "Success get all criteria",
      data: criteria,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// CREATE CRITERIA
export const createCriteria = async (req: Request, res: Response) => {
  try {
    const { tenantId, code, name, type, weight, description } = req.body;

    if (!tenantId || !code || !name || !type || weight === undefined) {
      return res.status(400).json({
        message: "Tenant, code, name, type, and weight are required",
      });
    }

    const existingCriteria = await prisma.criteria.findFirst({
      where: {
        tenantId: Number(tenantId),
        code,
      },
    });

    if (existingCriteria) {
      return res.status(400).json({
        message: "Criteria code already exists in this tenant",
      });
    }

    const criteria = await prisma.criteria.create({
      data: {
        tenantId: Number(tenantId),
        code,
        name,
        type,
        weight: Number(weight),
        description,
      },
    });

    res.status(201).json({
      message: "Criteria created",
      data: criteria,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET CRITERIA BY ID
export const getCriteriaById = async (req: Request, res: Response) => {
  try {
    const criteria = await prisma.criteria.findUnique({
      where: {
        id: Number(req.params.id),
      },
      include: {
        tenant: true,
      },
    });

    if (!criteria) {
      return res.status(404).json({
        message: "Criteria not found",
      });
    }

    res.status(200).json({
      message: "Success get criteria",
      data: criteria,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// UPDATE CRITERIA
export const updateCriteria = async (req: Request, res: Response) => {
  try {
    const { tenantId, code, name, type, weight, description } = req.body;

    const criteria = await prisma.criteria.update({
      where: {
        id: Number(req.params.id),
      },
      data: {
        tenantId: Number(tenantId),
        code,
        name,
        type,
        weight: Number(weight),
        description,
      },
    });

    res.status(200).json({
      message: "Criteria updated",
      data: criteria,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// DELETE CRITERIA
export const deleteCriteria = async (req: Request, res: Response) => {
  try {
    await prisma.criteria.delete({
      where: {
        id: Number(req.params.id),
      },
    });

    res.status(200).json({
      message: "Criteria deleted",
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};