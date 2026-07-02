import { Router } from "express";
import {getAllCafe,createCafe,getCafeById,deleteCafe, updateCafe,} from "../controllers/cafeController.js";

const router = Router();

router.get("/", getAllCafe);
router.post("/", createCafe);
router.put("/:id", updateCafe);
router.get("/:id", getCafeById);
router.delete("/:id", deleteCafe);

export default router;