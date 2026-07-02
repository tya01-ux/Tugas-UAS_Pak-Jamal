import { Request, Response } from "express";
import { prisma } from "../lib/db.js";

// CREATE VALUE
export const createCafeCriteriaValue = async (
  req: Request,
  res: Response
) => {
  try {
    const { cafeId, criteriaId, value } = req.body;

    if (!cafeId || !criteriaId || value === undefined) {
      return res.status(400).json({
        message: "Cafe ID, Criteria ID, and Value are required",
      });
    }

    const cafe = await prisma.cafe.findUnique({
      where: { id: Number(cafeId) },
    });

    if (!cafe) {
      return res.status(404).json({
        message: "Cafe not found",
      });
    }

    const criteria = await prisma.criteria.findUnique({
      where: { id: Number(criteriaId) },
    });

    if (!criteria) {
      return res.status(404).json({
        message: "Criteria not found",
      });
    }

    const existingValue = await prisma.cafeCriteriaValue.findFirst({
      where: {
        cafeId: Number(cafeId),
        criteriaId: Number(criteriaId),
      },
    });

    if (existingValue) {
      return res.status(400).json({
        message: "Value for this criteria already exists in this cafe",
      });
    }

    const cafeValue = await prisma.cafeCriteriaValue.create({
      data: {
        cafeId: Number(cafeId),
        criteriaId: Number(criteriaId),
        value: Number(value),
      },
    });

    res.status(201).json({
      message: "Cafe criteria value created",
      data: cafeValue,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET ALL VALUES
export const getAllCafeCriteriaValue = async (
  _req: Request,
  res: Response
) => {
  try {
    const values = await prisma.cafeCriteriaValue.findMany({
      include: {
        cafe: true,
        criteria: true,
      },
    });

    res.status(200).json({
      message: "Success get all cafe criteria values",
      data: values,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// GET VALUE BY ID
export const getCafeCriteriaValueById = async (
  req: Request,
  res: Response
) => {
  try {
    const value = await prisma.cafeCriteriaValue.findUnique({
      where: {
        id: Number(req.params.id),
      },
      include: {
        cafe: true,
        criteria: true,
      },
    });

    if (!value) {
      return res.status(404).json({
        message: "Data not found",
      });
    }

    res.status(200).json({
      message: "Success get cafe criteria value",
      data: value,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// UPDATE VALUE
export const updateCafeCriteriaValue = async (
  req: Request,
  res: Response
) => {
  try {
    const { value } = req.body;

    const updated = await prisma.cafeCriteriaValue.update({
      where: {
        id: Number(req.params.id),
      },
      data: {
        value: Number(value),
      },
    });

    res.status(200).json({
      message: "Cafe criteria value updated",
      data: updated,
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// DELETE VALUE
export const deleteCafeCriteriaValue = async (
  req: Request,
  res: Response
) => {
  try {
    await prisma.cafeCriteriaValue.delete({
      where: {
        id: Number(req.params.id),
      },
    });

    res.status(200).json({
      message: "Cafe criteria value deleted",
    });
  } catch {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};