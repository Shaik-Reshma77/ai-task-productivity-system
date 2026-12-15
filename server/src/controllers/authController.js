import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { validationResult } from "express-validator";
import User from "../models/User.js";

const createToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

export async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const { name, email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) return res.status(409).json({ message: "Email is already registered." });
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email: normalizedEmail, password: hashedPassword });
    res.status(201).json({ token: createToken(user._id), user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || "").toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password || "", user.password))) return res.status(401).json({ message: "Incorrect email or password." });
    res.json({ token: createToken(user._id), user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) { next(error); }
}

export async function forgotPassword(req, res, next) {
  try {
    const email = String(req.body.email || "").toLowerCase().trim();
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      return res.status(503).json({ message: "Password reset email is not configured yet. Add SMTP settings to server/.env, then try again." });
    }
    const user = await User.findOne({ email });
    // Always use the same success response so callers cannot discover registered email addresses.
    const responseMessage = "If an account exists for that email, a password reset link will be sent.";
    if (!user) return res.json({ message: responseMessage });

    const rawToken = crypto.randomBytes(32).toString("hex");
    user.passwordResetToken = crypto.createHash("sha256").update(rawToken).digest("hex");
    user.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, "");
    const resetUrl = `${clientUrl}/?token=${rawToken}&email=${encodeURIComponent(user.email)}`;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || "false") === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: user.email,
      subject: "Reset your TaskFlow AI password",
      text: `We received a request to reset your TaskFlow AI password. This link expires in 15 minutes: ${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:28px;color:#252943"><h2 style="color:#7161d5">TaskFlow AI</h2><h3>Password reset requested</h3><p>Click below to choose a new password. This secure link expires in 15 minutes.</p><p><a href="${resetUrl}" style="display:inline-block;background:#7564df;color:white;text-decoration:none;padding:12px 18px;border-radius:8px">Reset my password</a></p><p style="font-size:12px;color:#777">If you did not request this, you can safely ignore this email.</p></div>`
    });
    res.json({ message: responseMessage });
  } catch (error) { next(error); }
}

export async function resetPassword(req, res, next) {
  try {
    const { email, token, password } = req.body;
    if (!email || !token || !password || password.length < 6) return res.status(400).json({ message: "A valid reset link and a password of at least 6 characters are required." });
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      email: String(email).toLowerCase().trim(),
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() }
    });
    if (!user) return res.status(400).json({ message: "This password reset link is invalid or has expired. Request a new one." });
    user.password = await bcrypt.hash(password, 10);
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    await user.save();
    res.json({ message: "Password updated successfully. You can now sign in." });
  } catch (error) { next(error); }
}

export function currentUser(req, res) { res.json({ user: req.user }); }
