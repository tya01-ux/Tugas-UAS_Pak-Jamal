import { Router } from "express";
import {createCafeCriteriaValue, getAllCafeCriteriaValue, updateCafeCriteriaValue, getCafeCriteriaValueById, deleteCafeCriteriaValue} from "../controllers/cafeCriteriaValueController.js";

const router = Router();

router.post("/", createCafeCriteriaValue);
router.get("/", getAllCafeCriteriaValue);
router.get("/:id", getCafeCriteriaValueById);
router.put("/:id", updateCafeCriteriaValue);
router.delete("/:id", deleteCafeCriteriaValue);


export default router;