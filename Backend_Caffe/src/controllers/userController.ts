import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

// GET
export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      include: { tenant: true },
      orderBy: { createdAt: "desc" },
    });

    const safeUsers = users.map(({ password, ...rest }) => rest);

    res.json(safeUsers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data user" });
  }
};

// GET ID
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
      include: { tenant: true },
    });

    if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data user" });
  }
};

// POST 
export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone, role, tenantId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Nama, email, dan password wajib diisi" });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "Email sudah digunakan" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone: phone || null,
        role: role || "USER",
        tenantId: tenantId ? Number(tenantId) : null,
      },
      include: { tenant: true },
    });

    const { password: _pw, ...safeUser } = user;
    res.status(201).json(safeUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal membuat user" });
  }
};

// PUT 
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, email, phone, role, tenantId } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { id: Number(id) } });
    if (!existingUser) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    if (email && email !== existingUser.email) {
      const emailTaken = await prisma.user.findUnique({ where: { email } });
      if (emailTaken) {
        return res.status(400).json({ message: "Email sudah digunakan user lain" });
      }
    }

    const user = await prisma.user.update({
      where: { id: Number(id) },
      data: {
        name,
        email,
        phone: phone || null,
        role,
        tenantId: tenantId ? Number(tenantId) : null,
      },
      include: { tenant: true },
    });

    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal memperbarui user" });
  }
};


// DELETE 
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const existingUser = await prisma.user.findUnique({ where: { id: Number(id) } });
    if (!existingUser) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    await prisma.user.delete({ where: { id: Number(id) } });

    res.json({ message: "User berhasil dihapus" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menghapus user" });
  }
};