import { Router } from "express";
import { rankSAW, rankWP, rankTOPSIS, rankAll } from "../controllers/SPKController.js";

const router = Router();

router.get("/saw/:tenantId", rankSAW);
router.get("/wp/:tenantId", rankWP);
router.get("/topsis/:tenantId", rankTOPSIS);
router.get("/all/:tenantId", rankAll);

export default router;