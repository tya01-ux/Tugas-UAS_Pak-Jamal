import { prisma } from "./db.js";

export async function logActivity(
  userId: number,
  action: string,
  entityType: string,
  description: string,
  entityId?: number
) {
  try {
    await prisma.activityLog.create({
      data: { userId, action, entityType, entityId: entityId ?? null, description },
    });
  } catch (err) {
    // Jangan sampai logging gagal bikin request utama gagal juga
    console.error("[logActivity ERROR]", err);
  }
}