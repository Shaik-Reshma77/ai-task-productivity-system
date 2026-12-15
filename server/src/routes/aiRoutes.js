import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { generatePlan } from "../controllers/aiController.js";

const router = Router();
router.post("/generate-plan", protect, generatePlan);
export default router;