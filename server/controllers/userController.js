// controllers/userController.js
import ErrorHandler from "../middlewares/error.js";
import { catchAsyncError } from "../middlewares/catchAsyncError.js";
import { User } from "../models/userModel.js";
import { sendEmail } from "../utils/sendEmail.js";
import twilio from "twilio";
import { sendToken } from "../utils/sendToken.js";
import crypto from "crypto";

// support multiple env var names for TWILIO creds (flexible)
const TWILIO_SID = process.env.TWILIO_SID || process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH =
  process.env.TWILIO_AUTH_TOKEN || process.env.TWILIO_AUTH || process.env.TWILIO_AUTH_TOKEN;
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER || process.env.TWILIO_PHONE;

// ensure we have credentials (if you plan to use Twilio)
let client = null;
if (TWILIO_SID && TWILIO_AUTH) {
  client = twilio(TWILIO_SID, TWILIO_AUTH);
} else {
  // Not throwing here so that email-only workflows still work in dev
  console.warn(
    "Twilio credentials not set (TWILIO_SID / TWILIO_AUTH_TOKEN). Phone verification will fail until configured."
  );
}

// reusable phone validator: accepts international numbers starting with + and 10-15 digits
function validatePhoneNumberGeneric(phone) {
  if (!phone || typeof phone !== "string") return false;
  // + followed by 10 to 15 digits (covers most international formats)
  const phoneRegex = /^\+\d{10,15}$/;
  return phoneRegex.test(phone);
}

/**
 * Register controller
 * Accepts: { name, email, phone, password, verificationMethod }
 * verificationMethod: "email" | "phone" | "call"
 */
export const register = catchAsyncError(async (req, res, next) => {
  try {
    const { name, email, phone, password, verificationMethod } = req.body;

    if (!name || !email || !phone || !password || !verificationMethod) {
      return next(new ErrorHandler("All fields are required.", 400));
    }

    // validate phone
    if (!validatePhoneNumberGeneric(phone)) {
      return next(new ErrorHandler("Invalid phone number. Use +<countrycode><number> format.", 400));
    }

    // check if verified account already exists with same email or phone
    const existingUser = await User.findOne({
      $or: [{ email, accountVerified: true }, { phone, accountVerified: true }],
    });

    if (existingUser) {
      return next(new ErrorHandler("Phone or Email is already used.", 400));
    }

    // check registration attempts (unverified entries)
    const registerationAttemptsByUser = await User.find({
      $or: [{ phone, accountVerified: false }, { email, accountVerified: false }],
    });

    if (registerationAttemptsByUser.length > 3) {
      return next(
        new ErrorHandler(
          "You have exceeded the maximum number of attempts (3). Please try again after an hour.",
          400
        )
      );
    }

    const userData = { name, email, phone, password };
    const user = await User.create(userData);

    // generate verification code on user model (assuming method exists)
    const verificationCode = await user.generateVerificationCode();
    await user.save();

    // send code (SMS or email or call) — will send response accordingly
    await sendVerificationCode(verificationMethod, verificationCode, name, email, phone, res, user);
  } catch (error) {
    next(error);
  }
});

/**
 * Send verification code helper
 * Supports:
 *  - verificationMethod === "email"  => send email
 *  - verificationMethod === "phone"  => send SMS (recommended)
 *  - verificationMethod === "call"   => make a voice call (old behavior)
 */
async function sendVerificationCode(
  verificationMethod,
  verificationCode,
  name,
  email,
  phone,
  res,
  user = null
) {
  try {
    if (verificationMethod === "email") {
      const message = generateEmailTemplate(verificationCode);
      await sendEmail({ email, subject: "Your Verification Code", message });
      return res.status(200).json({
        success: true,
        method: "email",
        message: `Verification email successfully sent to ${name}`,
      });
    }

    // For phone/call, ensure Twilio is configured
    if (!client) {
      return res.status(500).json({
        success: false,
        message:
          "SMS/Call verification is not configured on server. TWILIO_SID and TWILIO_AUTH_TOKEN must be set.",
      });
    }

    if (verificationMethod === "phone") {
      // SMS flow
      const msg = `Your verification code is ${verificationCode}`;
      const sent = await client.messages.create({
        body: msg,
        from: TWILIO_PHONE_NUMBER,
        to: phone,
      });

      // Optionally log message SID
      console.log("Twilio SMS sent. SID:", sent.sid);

      return res.status(200).json({
        success: true,
        method: "sms",
        message: `OTP sent via SMS.`,
      });
    } else if (verificationMethod === "call") {
      // Voice call flow (speak the code)
      const verificationCodeWithSpace = verificationCode.toString().split("").join(" ");
      const twiml = `<Response><Say>Your verification code is ${verificationCodeWithSpace}. Repeat, your verification code is ${verificationCodeWithSpace}.</Say></Response>`;

      const call = await client.calls.create({
        twiml,
        from: TWILIO_PHONE_NUMBER,
        to: phone,
      });

      console.log("Twilio call initiated. SID:", call.sid);

      return res.status(200).json({
        success: true,
        method: "call",
        message: `OTP call initiated.`,
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid verification method. Must be 'email', 'phone' (sms) or 'call'.",
      });
    }
  } catch (error) {
    // log useful info for debugging
    console.error("sendVerificationCode error:", error);
    // If Twilio error object has .code or .message include it
    const errMsg = error.message || "Verification code failed to send.";
    return res.status(500).json({
      success: false,
      message: errMsg,
    });
  }
}

function generateEmailTemplate(verificationCode) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background-color: #f9f9f9;">
      <h2 style="color: #4CAF50; text-align: center;">Verification Code</h2>
      <p style="font-size: 16px; color: #333;">Dear User,</p>
      <p style="font-size: 16px; color: #333;">Your verification code is:</p>
      <div style="text-align: center; margin: 20px 0;">
        <span style="display: inline-block; font-size: 24px; font-weight: bold; color: #4CAF50; padding: 10px 20px; border: 1px solid #4CAF50; border-radius: 5px; background-color: #e8f5e9;">
          ${verificationCode}
        </span>
      </div>
      <p style="font-size: 16px; color: #333;">Please use this code to verify your account. The code will expire in 10 minutes.</p>
      <p style="font-size: 16px; color: #333;">If you did not request this, please ignore this email.</p>
      <footer style="margin-top: 20px; text-align: center; font-size: 14px; color: #999;">
        <p>Thank you,<br>Your Company Team</p>
        <p style="font-size: 12px; color: #aaa;">This is an automated message. Please do not reply to this email.</p>
      </footer>
    </div>
  `;
}

/**
 * verifyOTP controller
 * Accepts: { email, otp, phone }
 */
export const verifyOTP = catchAsyncError(async (req, res, next) => {
  const { email, otp, phone } = req.body;

  if (!phone || !validatePhoneNumberGeneric(phone)) {
    return next(new ErrorHandler("Invalid phone number.", 400));
  }
  if (!otp) {
    return next(new ErrorHandler("OTP is required.", 400));
  }

  try {
    const userAllEntries = await User.find({
      $or: [{ email, accountVerified: false }, { phone, accountVerified: false }],
    }).sort({ createdAt: -1 });

    if (!userAllEntries || userAllEntries.length === 0) {
      return next(new ErrorHandler("User not found.", 404));
    }

    // pick the latest unverified entry
    const user = userAllEntries[0];

    // OTP compare (ensure numeric comparison)
    const otpNumber = Number(otp);
    if (Number.isNaN(otpNumber) || user.verificationCode !== otpNumber) {
      return next(new ErrorHandler("Invalid OTP.", 400));
    }

    const currentTime = Date.now();
    const verificationCodeExpire = new Date(user.verificationCodeExpire).getTime();

    if (currentTime > verificationCodeExpire) {
      return next(new ErrorHandler("OTP Expired.", 400));
    }

    user.accountVerified = true;
    user.verificationCode = null;
    user.verificationCodeExpire = null;
    await user.save({ validateModifiedOnly: true });

    // send JWT token cookie / response
    sendToken(user, 200, "Account Verified.", res);
  } catch (error) {
    console.error("verifyOTP error:", error);
    return next(new ErrorHandler("Internal Server Error.", 500));
  }
});

export const login = catchAsyncError(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return next(new ErrorHandler("Email and password are required.", 400));
  }
  const user = await User.findOne({ email, accountVerified: true }).select("+password");
  if (!user) {
    return next(new ErrorHandler("Invalid email or password.", 400));
  }
  const isPasswordMatched = await user.comparePassword(password);
  if (!isPasswordMatched) {
    return next(new ErrorHandler("Invalid email or password.", 400));
  }
  sendToken(user, 200, "User logged in successfully.", res);
});

export const logout = catchAsyncError(async (req, res, next) => {
  res
    .status(200)
    .cookie("token", "", {
      expires: new Date(Date.now()),
      httpOnly: true,
    })
    .json({
      success: true,
      message: "Logged out successfully.",
    });
});

export const getUser = catchAsyncError(async (req, res, next) => {
  const user = req.user;
  res.status(200).json({
    success: true,
    user,
  });
});

export const forgotPassword = catchAsyncError(async (req, res, next) => {
  const user = await User.findOne({
    email: req.body.email,
    accountVerified: true,
  });
  if (!user) {
    return next(new ErrorHandler("User not found.", 404));
  }
  const resetToken = user.generateResetPasswordToken();
  await user.save({ validateBeforeSave: false });
  const resetPasswordUrl = `${process.env.FRONTEND_URL}/password/reset/${resetToken}`;

  const message = `Your Reset Password Token is:- \n\n ${resetPasswordUrl} \n\n If you have not requested this email then please ignore it.`;

  try {
    await sendEmail({
      email: user.email,
      subject: "MERN AUTHENTICATION APP RESET PASSWORD",
      message,
    });
    res.status(200).json({
      success: true,
      message: `Email sent to ${user.email} successfully.`,
    });
  } catch (error) {
    console.error("forgotPassword sendEmail error:", error);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    return next(
      new ErrorHandler(
        error.message ? error.message : "Cannot send reset password token.",
        500
      )
    );
  }
});

export const resetPassword = catchAsyncError(async (req, res, next) => {
  const { token } = req.params;
  const resetPasswordToken = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });
  if (!user) {
    return next(new ErrorHandler("Reset password token is invalid or has been expired.", 400));
  }

  if (req.body.password !== req.body.confirmPassword) {
    return next(new ErrorHandler("Password & confirm password do not match.", 400));
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendToken(user, 200, "Reset Password Successfully.", res);
});
