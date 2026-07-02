import { Router } from "express";
import {getAllCriteria, createCriteria, getCriteriaById, updateCriteria, deleteCriteria} from "../controllers/criteriaController.js";

const router = Router();

router.get("/", getAllCriteria);
router.post("/", createCriteria);
router.get("/:id", getCriteriaById);
router.put("/:id", updateCriteria);
router.delete("/:id", deleteCriteria);

export default router;