import { Request, Response } from "express";
import prisma from "../lib/db.js";

// Get 
export const getTenants = async (req: Request, res: Response) => {
  try {
    const tenants = await prisma.tenant.findMany({
      include: {
        cafes: true,
        user: true,      
        criteria: true,
      },
    });

    res.json(tenants);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil tenant" });
  }
};

// Create
export const createTenant = async (req: Request, res: Response) => {
  try {
    const { userId, name, address } = req.body;

    const tenant = await prisma.tenant.create({
      data: { userId, name, address },  
    });

    res.status(201).json(tenant);
  } catch (error) {
    res.status(500).json({ message: "Gagal membuat tenant" });
  }
};

// By id
export const getTenantById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const tenant = await prisma.tenant.findUnique({
      where: { id: Number(id) },
      include: {
        cafes: true,
        user: true,     
        criteria: true,
      },
    });

    if (!tenant) {
      return res.status(404).json({
        message: "Tenant tidak ditemukan",
      });
    }

    res.json(tenant);
  } catch (error) {
    res.status(500).json({
      message: "Gagal mengambil detail tenant",
    });
  }
};

// Update
export const updateTenant = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, address } = req.body; 

    const tenant = await prisma.tenant.update({
      where: { id: Number(id) },
      data: { name, address },
    });

    res.json({
      message: "Tenant berhasil diupdate",
      data: tenant,
    });
  } catch (error) {
    res.status(500).json({
      message: "Gagal update tenant",
    });
  }
};

// Delete
export const deleteTenant = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.tenant.delete({
      where: { id: Number(id) },
    });

    res.json({ message: "Tenant berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ message: "Gagal menghapus tenant" });
  }
};