import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();


// GET ALL USERS
export const getUsers = async (_req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        tenants: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const safeUsers = users.map(({ password, ...rest }) => rest);

    res.status(200).json({
      message: "Berhasil mengambil data user",
      data: safeUsers,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil data user",
    });
  }
};


// GET USER BY ID
export const getUserById = async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: Number(req.params.id),
      },
      include: {
        tenants: true,
        favorites: true,
        activityLogs: true,
        userWeights: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User tidak ditemukan",
      });
    }

    const { password, ...safeUser } = user;

    res.status(200).json({
      message: "Berhasil mengambil data user",
      data: safeUser,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil data user",
    });
  }
};


// CREATE USER
export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Nama, email, dan password wajib diisi",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email sudah digunakan",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone: phone || null,
        role: role || "USER",
      },
    });

    const { password: _pw, ...safeUser } = user;

    res.status(201).json({
      message: "User berhasil dibuat",
      data: safeUser,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal membuat user",
    });
  }
};


// UPDATE USER
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, email, phone, role } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: {
        id: Number(id),
      },
    });

    if (!existingUser) {
      return res.status(404).json({
        message: "User tidak ditemukan",
      });
    }

    if (email && email !== existingUser.email) {
      const emailTaken = await prisma.user.findUnique({
        where: {
          email,
        },
      });

      if (emailTaken) {
        return res.status(400).json({
          message: "Email sudah digunakan user lain",
        });
      }
    }

    const user = await prisma.user.update({
      where: {
        id: Number(id),
      },
      data: {
        name,
        email,
        phone: phone || null,
        role,
      },
    });

    const { password, ...safeUser } = user;

    res.status(200).json({
      message: "User berhasil diperbarui",
      data: safeUser,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal memperbarui user",
    });
  }
};


// DELETE USER
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: Number(req.params.id),
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User tidak ditemukan",
      });
    }

    await prisma.user.delete({
      where: {
        id: Number(req.params.id),
      },
    });

    res.status(200).json({
      message: "User berhasil dihapus",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menghapus user",
    });
  }
};