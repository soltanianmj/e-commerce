import { createClient } from "../../../utils/supabase/server";
import { sendWelcomeSMS } from "../../../lib/sms";
import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    const body = await request.json();
    const { phoneNumber, otpCode } = body;

    if (!phoneNumber || !otpCode) {
      return NextResponse.json({ error: "اطلاعات ناقص است" }, { status: 400 });
    }

    const supabase = await createClient();

    // 1. Find unused OTP
    const { data: otpData, error: otpError } = await supabase
      .from("otp_codes")
      .select("*")
      .eq("phone", phoneNumber)
      .eq("used", false)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (otpError || !otpData) {
      return NextResponse.json(
        { error: "کد تأیید نامعتبر است. لطفاً دوباره کد دریافت کنید" },
        { status: 400 },
      );
    }

    // 2. Check OTP expiration
    const expiresAt = new Date(otpData.expires_at);
    if (expiresAt < new Date()) {
      await supabase
        .from("otp_codes")
        .update({ used: true })
        .eq("id", otpData.id);

      return NextResponse.json(
        { error: "کد تأیید منقضی شده است. لطفاً دوباره کد دریافت کنید" },
        { status: 400 },
      );
    }

    // 3. Check attempts
    const maxAttempts = 5;
    const currentAttempts = otpData.attempts || 0;

    // 4. Verify code
    if (otpData.code !== otpCode) {
      const newAttempts = currentAttempts + 1;

      await supabase
        .from("otp_codes")
        .update({
          attempts: newAttempts,
        })
        .eq("id", otpData.id);

      await supabase.from("auth_logs").insert({
        phone: phoneNumber,
        action: "verify_otp_failed",
        ip_address: ip,
        user_agent: userAgent,
        created_at: new Date().toISOString(),
      });

      if (newAttempts >= maxAttempts) {
        await supabase
          .from("otp_codes")
          .update({
            used: true,
          })
          .eq("id", otpData.id);

        return NextResponse.json(
          {
            error:
              "تعداد تلاش بیش از حد مجاز (۵ بار). لطفاً دوباره کد دریافت کنید",
          },
          { status: 400 },
        );
      }

      const remainingAttempts = maxAttempts - newAttempts;
      return NextResponse.json(
        { error: `کد تأیید نامعتبر است. ${remainingAttempts} تلاش باقی مانده` },
        { status: 400 },
      );
    }

    // 5. Code is correct!
    await supabase
      .from("otp_codes")
      .update({
        used: true,
        attempts: currentAttempts + 1,
      })
      .eq("id", otpData.id);

    // 6. Check if user exists
    let { data: user, error: userError } = await supabase
      .from("users")
      .select("*")
      .eq("phone", phoneNumber)
      .single();

    let isNewUser = false;

    if (userError || !user) {
      isNewUser = true;

      const { data: newUser, error: createError } = await supabase
        .from("users")
        .insert({
          phone: phoneNumber,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          last_login_ip: ip,
          last_login_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (createError) {
        return NextResponse.json(
          { error: "خطا در ایجاد کاربر" },
          { status: 500 },
        );
      }

      user = newUser;
      await sendWelcomeSMS(phoneNumber);
    } else {
      await supabase
        .from("users")
        .update({
          last_login_ip: ip,
          last_login_at: new Date().toISOString(),
        })
        .eq("id", user.id);
    }

    // 7. Log successful login
    await supabase.from("auth_logs").insert({
      user_id: user.id,
      phone: user.phone,
      action: "login_success",
      ip_address: ip,
      user_agent: userAgent,
      created_at: new Date().toISOString(),
    });

    // 8. Create session token
    const sessionToken = generateSessionToken(user.id);

    // Set session to 6 hours
    const sessionDurationHours = 6;
    const expiresSessionAt = new Date(
      Date.now() + sessionDurationHours * 60 * 60 * 1000,
    );

    // Delete any existing sessions for this user
    await supabase.from("sessions").delete().eq("user_id", user.id);

    // Insert new session
    await supabase.from("sessions").insert({
      user_id: user.id,
      token: sessionToken,
      ip_address: ip,
      user_agent: userAgent,
      created_at: new Date().toISOString(),
      expires_at: expiresSessionAt.toISOString(),
    });

    const sessionUser = {
      id: user.id,
      phone: user.phone,
      isNewUser: isNewUser,
    };

    const response = NextResponse.json({
      success: true,
      message: "ورود موفق",
      user: sessionUser,
    });

    const isProduction = process.env.NODE_ENV === "production";

    // Set cookie with 6 hours expiration
    response.cookies.set("session_token", sessionToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      maxAge: sessionDurationHours * 60 * 60,
      path: "/",
      expires: expiresSessionAt,
    });

    return response;
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json({ error: "خطا در تأیید کد" }, { status: 500 });
  }
}

function generateSessionToken(userId) {
  const timestamp = Date.now().toString();
  const random = crypto.randomBytes(16).toString("hex");
  const data = `${userId}:${timestamp}:${random}`;
  return crypto.createHash("sha256").update(data).digest("hex");
}
