import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import PendingOtp from "../models/PendingOtp.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "smarttravel_galle_super_secret_2026";

const generateToken = (id) =>
  jwt.sign({ id }, JWT_SECRET, { expiresIn: "7d" });

// Helper: Send 6-Digit OTP Email via Brevo API
async function sendVerificationEmail(toEmail, userName, otpCode) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.SENDER_EMAIL || "noreply@smarttravel.lk";

  if (!apiKey) {
    console.log(`⚠️ [DEV MODE] OTP for ${toEmail}: ${otpCode}`);
    return { sentViaEmail: false, devOtp: otpCode };
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "SmartTravel Galle", email: senderEmail },
      to: [{ email: toEmail, name: userName }],
      subject: `${otpCode} is your SmartTravel Galle verification code`,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #0284c7; margin-top: 0;">✈ SmartTravel Galle</h2>
          <p>Hi <strong>${userName}</strong>,</p>
          <p>Use the 6-digit verification code below to verify your email address and complete your registration:</p>
          <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 14px; background: #f0f9ff; color: #0369a1; border-radius: 8px; margin: 18px 0;">
            ${otpCode}
          </div>
          <p style="font-size: 13px; color: #64748b;">This code expires in 10 minutes. If you did not request this, please ignore this email.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Email service failed: ${errText}`);
  }

  return { sentViaEmail: true };
}

// STEP 1: Send OTP to Email before creating User
router.post("/send-otp", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res.status(400).json({ error: "Email already registered. Please Sign In." });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const passwordHash = await bcrypt.hash(password, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await PendingOtp.findOneAndUpdate(
      { email: normalizedEmail },
      { name: name.trim(), email: normalizedEmail, passwordHash, otp, expiresAt },
      { upsert: true, new: true }
    );

    const delivery = await sendVerificationEmail(normalizedEmail, name.trim(), otp);

    res.json({
      message: delivery.sentViaEmail
        ? `Verification code sent to ${normalizedEmail}`
        : `Email API key not set yet — Demo OTP: ${delivery.devOtp}`,
      devOtp: delivery.devOtp || null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// STEP 2: Verify OTP & Create Account
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ error: "Email and 6-digit code are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const record = await PendingOtp.findOne({ email: normalizedEmail });

    if (!record) {
      return res.status(400).json({ error: "Verification expired. Please request a new code." });
    }
    if (record.expiresAt < new Date()) {
      await PendingOtp.deleteOne({ _id: record._id });
      return res.status(400).json({ error: "OTP expired. Please request a new code." });
    }
    if (record.otp !== otp.trim()) {
      return res.status(400).json({ error: "Invalid verification code. Please check your email." });
    }

    const isFirstUser = (await User.countDocuments()) === 0;
    const role =
      isFirstUser || normalizedEmail === "admin@smarttravel.lk"
        ? "admin"
        : "tourist";

    const user = await User.create({
      name: record.name,
      email: record.email,
      password: record.passwordHash,
      role,
    });

    await PendingOtp.deleteOne({ _id: record._id });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      wishlist: user.wishlist,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login User
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      wishlist: user.wishlist,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle Wishlist Destination
router.post("/wishlist/:destinationId", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const destId = req.params.destinationId;
    const index = user.wishlist.indexOf(destId);

    if (index === -1) {
      user.wishlist.push(destId);
    } else {
      user.wishlist.splice(index, 1);
    }
    await user.save();
    res.json({ wishlist: user.wishlist });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;