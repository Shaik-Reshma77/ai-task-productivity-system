import { createTaskPlan } from "../services/mockAiService.js";

export function generatePlan(req, res) {
  const { title } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ message: "Enter a task title first." });
  res.json({ ...createTaskPlan(title), provider: "Local mock AI service" });
}