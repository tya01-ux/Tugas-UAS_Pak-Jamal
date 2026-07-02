import { Router } from "express";
import {
  createUserCriteriaWeight,
  setUserCriteriaWeights,
  getAllUserCriteriaWeights,
  getUserCriteriaWeightsByUserAndTenant,
  getUserCriteriaWeightById,
  updateUserCriteriaWeight,
  deleteUserCriteriaWeight,
  resetUserCriteriaWeights,
} from "../controllers/Usercriteriaweightcontroller.js";

const router = Router();

// Bulk set/upsert — dipakai dari form "Atur Preferensi Bobot"
router.post("/bulk", setUserCriteriaWeights);

router.post("/", createUserCriteriaWeight);
router.get("/", getAllUserCriteriaWeights);
router.get("/:id", getUserCriteriaWeightById);
router.put("/:id", updateUserCriteriaWeight);
router.delete("/:id", deleteUserCriteriaWeight);

// Ambil semua bobot milik 1 user untuk 1 tenant (buat load form & hitung SPK)
router.get("/user/:userId/tenant/:tenantId", getUserCriteriaWeightsByUserAndTenant);

// Reset preferensi user ke default (hapus semua weight custom)
router.delete("/user/:userId/tenant/:tenantId/reset", resetUserCriteriaWeights);

export default router;