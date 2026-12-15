import { Router } from "express";
import { body } from "express-validator";
import { register, login, currentUser, forgotPassword, resetPassword } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.post("/register", [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("email").isEmail().withMessage("Enter a valid email."),
  body("password").isLength({ min: 6 }).withMessage("Password must contain at least 6 characters.")
], register);
router.post("/login", login);
router.post("/forgot-password", [body("email").isEmail().withMessage("Enter a valid email.")], forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/me", protect, currentUser);
export default router;
