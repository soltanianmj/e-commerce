// app/api/payment/verify/route.js
import { NextResponse } from "next/server";
import { createClient } from "../../../utils/supabase/server";
import Zibal from "zibal";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const trackId = searchParams.get("trackId");
  const success = searchParams.get("success");
  const status = searchParams.get("status");

  const supabase = await createClient();
  const redirectUrl = new URL(
    `${process.env.NEXT_PUBLIC_APP_URL}/payment/result`,
  );

  if (!trackId) {
    redirectUrl.searchParams.set("status", "failed");
    redirectUrl.searchParams.set(
      "message",
      "پارامترهای بازگشتی از درگاه نامعتبر هستند",
    );
    return NextResponse.redirect(redirectUrl);
  }

  try {
    // 1. یافتن سفارش از طریق payment_token
    const { data: order, error } = await supabase
      .from("orders")
      .select("*")
      .eq("payment_token", String(trackId))
      .eq("payment_gateway", "zibal")
      .single();

    if (error || !order) throw new Error("سفارش متناظر یافت نشد");

    // 2. قضاوت اولیه (حتی اگر موفق به نظر برسد، باید verify شود)
    if (success !== "1" || status !== "2") {
      await supabase
        .from("orders")
        .update({
          payment_status: "failed",
          cancelled_at: new Date().toISOString(),
        })
        .eq("id", order.id);

      await supabase.from("payment_logs").insert({
        order_id: order.id,
        payment_gateway: "zibal",
        webhook_payload: Object.fromEntries(searchParams),
        status: "failed",
        error_message: "پرداخت ناموفق یا لغو شده",
      });

      redirectUrl.searchParams.set("status", "failed");
      return NextResponse.redirect(redirectUrl);
    }

    // 3. فراخوانی verify (همراه با پاس دادن مبلغ مورد انتظار)
    const zibal = new Zibal({
      merchant: process.env.ZIBAL_MERCHANT || "zibal",
    });

    const expectedAmount = Math.round(order.total_amount * 10);
    const verification = await zibal.verify({
      trackId: trackId,
      expectedAmount: expectedAmount, // جلوگیری از دستکاری مبلغ
    });

    // 4. ثبت لاگ
    await supabase.from("payment_logs").insert({
      order_id: order.id,
      payment_gateway: "zibal",
      webhook_payload: Object.fromEntries(searchParams),
      response_payload: verification,
      status: verification.result === 100 ? "success" : "failed",
      error_message:
        verification.result !== 100 ? `کد خطا: ${verification.result}` : null,
    });

    // 5. به‌روزرسانی وضعیت سفارش
    if (verification.result === 100) {
      await supabase
        .from("orders")
        .update({
          payment_status: "paid",
          payment_reference: String(verification.refNumber),
          paid_at: new Date().toISOString(),
          order_status: "processing",
        })
        .eq("id", order.id);

      redirectUrl.searchParams.set("status", "success");
      redirectUrl.searchParams.set("orderNumber", order.order_number);
      return NextResponse.redirect(redirectUrl);
    } else {
      await supabase
        .from("orders")
        .update({ payment_status: "failed" })
        .eq("id", order.id);

      redirectUrl.searchParams.set("status", "failed");
      redirectUrl.searchParams.set("message", "تأیید پرداخت ناموفق بود");
      return NextResponse.redirect(redirectUrl);
    }
  } catch (error) {
    console.error("Verify error:", error);
    redirectUrl.searchParams.set("status", "error");
    redirectUrl.searchParams.set("message", "خطای سیستمی");
    return NextResponse.redirect(redirectUrl);
  }
}
