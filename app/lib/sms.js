// Using Kavenegar REST API directly
const API_KEY = process.env.KAVENEGAR_API_KEY;
const SENDER_NUMBER = process.env.KAVENEGAR_SENDER_NUMBER;
const BASE_URL = "https://api.kavenegar.com/v1";

export async function sendOTP(phoneNumber, otpCode) {
  const shouldSendRealSMS = process.env.NODE_ENV === "production";

  if (process.env.NODE_ENV === "development" && !shouldSendRealSMS) {
    return { success: true, mock: true, otp: otpCode };
  }

  if (!API_KEY || !SENDER_NUMBER) {
    return {
      success: false,
      error: "SMS service not configured",
      otp: otpCode,
    };
  }

  try {
    const formattedPhone = phoneNumber.replace(/^\+98/, "").replace(/\D/g, "");

    if (!formattedPhone || formattedPhone.length < 10) {
      throw new Error("Invalid phone number format");
    }

    const url = `${BASE_URL}/${API_KEY}/sms/send.json`;
    const params = new URLSearchParams({
      receptor: formattedPhone,
      sender: SENDER_NUMBER,
      message: `کد تأیید شما: ${otpCode}`,
    });

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const data = await response.json();

    if (response.ok && data.return && data.return.status === 200) {
      return { success: true, data: data };
    } else {
      throw new Error(data.return?.message || "SMS sending failed");
    }
  } catch (error) {
    return {
      success: false,
      error: error.message,
      otp: otpCode,
      mock: true,
    };
  }
}

export async function sendWelcomeSMS(phoneNumber, name = "کاربر") {
  if (process.env.NODE_ENV === "development") {
    return { success: true, mock: true };
  }

  if (!API_KEY || !SENDER_NUMBER) {
    return { success: false, error: "SMS service not configured" };
  }

  try {
    const formattedPhone = phoneNumber.replace(/^\+98/, "").replace(/\D/g, "");

    const url = `${BASE_URL}/${API_KEY}/sms/send.json`;
    const params = new URLSearchParams({
      receptor: formattedPhone,
      sender: SENDER_NUMBER,
      message: `${name} عزیز، به آولیس خوش آمدید!`,
    });

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const data = await response.json();

    if (response.ok && data.return && data.return.status === 200) {
      return { success: true, data: data };
    } else {
      throw new Error(data.return?.message || "Welcome SMS failed");
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
}
