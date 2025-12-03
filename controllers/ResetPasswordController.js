const User = require("../models/User");
const Vendor = require("../models/Vendor");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

// Create a nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_ADDRESS, // Configure in your .env file
    pass: process.env.EMAIL_PASSWORD, // Configure in your .env file
  },
});

const generateResetToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

// Request password reset
exports.requestReset = async (req, res) => {
  try {
    const { email, role } = req.body;
    const Model = role === "vendor" ? Vendor : User;

    // Find user/vendor by email
    const entity = await Model.findOne({ email });
    if (!entity) {
      return res.status(404).json({ message: "Email not found" });
    }

    // Generate reset token and expiry
    const resetToken = generateResetToken();
    const resetTokenExpiry = Date.now() + 3600000; // 1 hour from now

    // Save reset token and expiry to user/vendor
    entity.resetToken = resetToken;
    entity.resetTokenExpiry = resetTokenExpiry;
    await entity.save();

    // Send reset email
    const resetLink = `http://localhost:3000/reset-password/${role}/${resetToken}`;
    const mailOptions = {
      from: process.env.EMAIL_ADDRESS,
      to: email,
      subject: "Password Reset Request",
      html: `
        <h1>Password Reset Request</h1>
        <p>You requested a password reset. Click the link below to reset your password:</p>
        <a href="${resetLink}">Reset Password</a>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    // For local development/debugging you can disable sending email and return the token
    // by setting DISABLE_EMAIL=true in your .env. This helps debug client-side flows.
    if (process.env.DISABLE_EMAIL === 'true') {
      return res.json({ message: "Password reset link sent (debug)", resetToken, resetLink });
    }

    res.json({ message: "Password reset link sent to your email" });
  } catch (error) {
    console.error("Reset request error:", error);
    res.status(500).json({ message: "Error processing reset request" });
  }
};

// Reset password with token
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword, role } = req.body;
    const Model = role === "vendor" ? Vendor : User;

    // Find user/vendor by reset token and check expiry
    const entity = await Model.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: Date.now() },
    });

    if (!entity) {
      return res.status(400).json({ message: "Invalid or expired reset token" });
    }

    // Update password and clear reset token fields
    entity.password = newPassword;
    entity.resetToken = undefined;
    entity.resetTokenExpiry = undefined;
    await entity.save();

    res.json({ message: "Password successfully reset" });
  } catch (error) {
    console.error("Password reset error:", error);
    res.status(500).json({ message: "Error resetting password" });
  }
};