import { createClient } from "../../../utils/supabase/server";
import { sendOTP } from "../../../lib/sms";
import { NextResponse } from "next/server";
import crypto from "crypto";

// Generate secure OTP
function generateSecureOTP() {
  const min = 100000;
  const max = 999999;
  const range = max - min + 1;
  const randomBytes = crypto.randomBytes(4);
  const randomNumber = randomBytes.readUInt32BE(0);
  return (min + (randomNumber % range)).toString();
}

export async function POST(request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "unknown";

    let body;
    try {
      body = await request.json();
    } catch (e) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 },
      );
    }

    const { phoneNumber } = body;

    const phoneRegex = /^09[0-9]{9}$/;
    if (!phoneNumber || !phoneRegex.test(phoneNumber)) {
      return NextResponse.json(
        { error: "شماره موبایل معتبر نیست" },
        { status: 400 },
      );
    }

    const otpCode = generateSecureOTP();
    const supabase = await createClient();

    // Clean up old OTPs for this phone
    await supabase.from("otp_codes").delete().eq("phone", phoneNumber);

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    const { error: insertError } = await supabase.from("otp_codes").insert({
      phone: phoneNumber,
      code: otpCode,
      expires_at: expiresAt.toISOString(),
      used: false,
      created_at: new Date().toISOString(),
      ip_address: ip,
      attempts: 0,
    });

    if (insertError) {
      return NextResponse.json(
        { error: "خطا در ذخیره کد تأیید" },
        { status: 500 },
      );
    }

    const smsResult = await sendOTP(phoneNumber, otpCode);

    if (!smsResult.success) {
      return NextResponse.json(
        { error: smsResult.error || "خطا در ارسال کد تأیید" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "کد تأیید ارسال شد",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "خطا در ارسال کد تأیید" },
      { status: 500 },
    );
  }
}
