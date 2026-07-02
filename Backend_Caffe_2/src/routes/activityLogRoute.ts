import { Router } from "express";
import {
  createActivityLog,
  getAllActivityLogs,
  getActivityLogsByUser,
  getActivityLogById,
  deleteActivityLog,
} from "../controllers/activityLogController.js";

const router = Router();

router.post("/", createActivityLog);
router.get("/", getAllActivityLogs);
router.get("/user/:userId", getActivityLogsByUser);
router.get("/:id", getActivityLogById);
router.delete("/:id", deleteActivityLog);

export default router;