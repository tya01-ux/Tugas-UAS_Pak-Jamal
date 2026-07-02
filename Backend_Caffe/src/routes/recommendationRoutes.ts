import { Router } from "express";
import {
  getRecommendation,
  getAllRecommendations,
  deleteRecommendation,
} from "../controllers/recommendationController.js";

const router = Router();

router.get("/", getAllRecommendations);
router.post("/", getRecommendation);
router.delete("/:id", deleteRecommendation);

export default router;