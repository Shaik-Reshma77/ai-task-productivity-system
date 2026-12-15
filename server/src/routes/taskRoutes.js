import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getTasks, createTask, updateTask, deleteTask, getStats } from "../controllers/taskController.js";

const router = Router();
router.use(protect);
router.get("/", getTasks);
router.get("/stats", getStats);
router.post("/", createTask);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);
export default router;