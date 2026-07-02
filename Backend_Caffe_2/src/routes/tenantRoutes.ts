import { Router } from "express";
import {getTenants, createTenant, deleteTenant, getTenantById, updateTenant} from "../controllers/tenantController.js";

const router = Router();

router.get("/", getTenants);
router.get("/:id", getTenantById);
router.post("/", createTenant);
router.put("/:id", updateTenant);
router.delete("/:id", deleteTenant);

export default router;