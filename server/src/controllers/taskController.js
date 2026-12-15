import Task from "../models/Task.js";

export async function getTasks(req, res, next) {
  try {
    const { search = "", status, priority, sort = "newest" } = req.query;
    const filter = { user: req.user._id };
    if (status && status !== "All") filter.status = status;
    if (priority && priority !== "All") filter.priority = priority;
    if (search) filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } }
    ];
    const sortOption = sort === "deadline" ? { deadline: 1 } : sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };
    const tasks = await Task.find(filter).sort(sortOption);
    res.json(tasks);
  } catch (error) { next(error); }
}

export async function createTask(req, res, next) {
  try {
    const { title, description, category, priority, status, deadline, steps } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ message: "Task title is required." });
    const task = await Task.create({
      user: req.user._id, title, description, category, priority, status,
      deadline: deadline || null, steps: Array.isArray(steps) ? steps : []
    });
    res.status(201).json(task);
  } catch (error) { next(error); }
}

export async function updateTask(req, res, next) {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json(task);
  } catch (error) { next(error); }
}

export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json({ message: "Task deleted successfully." });
  } catch (error) { next(error); }
}

export async function getStats(req, res, next) {
  try {
    const tasks = await Task.find({ user: req.user._id });
    res.json({
      total: tasks.length,
      completed: tasks.filter(t => t.status === "Completed").length,
      inProgress: tasks.filter(t => t.status === "In Progress").length,
      pending: tasks.filter(t => t.status === "Pending").length
    });
  } catch (error) { next(error); }
}