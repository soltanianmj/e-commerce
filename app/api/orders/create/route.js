// app/api/orders/create/route.js
import { NextResponse } from "next/server";
import { createClient } from "../../../utils/supabase/server";
import Zibal from "zibal";

export async function POST(request) {
  const supabase = await createClient();
  let orderId = null;

  try {
    const body = await request.json();
    const ip =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      null;

    // 1. ثبت سفارش در دیتابیس
    const orderData = {
      ...body,
      user_ip: ip,
      payment_gateway: "zibal", // مطمئن شو که به zibal تغییر داده شده
      payment_status: "pending",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert(orderData)
      .select()
      .single();

    if (orderError) throw new Error("خطا در ثبت سفارش در دیتابیس");
    orderId = order.id;

    // 2. ایجاد تراکنش زیبال
    const zibal = new Zibal({
      merchant: process.env.ZIBAL_MERCHANT || "zibal",
      callbackUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/payment/verify`,
      timeout: 10000,
    });

    // ⚠️ مهم: مبلغ باید به ریال باشد
    const amountInRial = Math.round(order.total_amount * 10);

    const payment = await zibal.request({
      amount: amountInRial,
      orderId: order.id.toString(), // از UUID به عنوان شناسه سفارش استفاده کن
      mobile: order.customer_phone,
      description: `پرداخت سفارش ${order.order_number || order.id}`,
    });

    if (!payment.paymentUrl) {
      throw new Error("دریافت لینک پرداخت از زیبال ناموفق بود");
    }

    // 3. ذخیره trackId در payment_token و ثبت لاگ
    await supabase
      .from("orders")
      .update({ payment_token: String(payment.trackId) })
      .eq("id", order.id);

    await supabase.from("payment_logs").insert({
      order_id: order.id,
      payment_gateway: "zibal",
      request_payload: { amount: amountInRial, orderId: order.id },
      response_payload: payment,
      status: "pending",
      ip_address: ip,
      user_agent: request.headers.get("user-agent"),
    });

    // 4. بازگرداندن لینک پرداخت به فرانت‌اند
    return NextResponse.json({ order, paymentUrl: payment.paymentUrl });
  } catch (error) {
    console.error("Order creation error:", error);

    if (orderId) {
      await supabase
        .from("orders")
        .update({ payment_status: "failed" })
        .eq("id", orderId);
    }

    return NextResponse.json(
      { error: error.message || "خطا در ایجاد سفارش" },
      { status: 500 },
    );
  }
}
