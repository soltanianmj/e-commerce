// app/api/orders/items/route.js
import { NextResponse } from "next/server";
import { createClient } from "../../../utils/supabase/server";

export async function POST(request) {
  try {
    const supabase = await createClient();
    const { items } = await request.json();

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: "هیچ آیتمی برای ثبت وجود ندارد" },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("order_items")
      .insert(items)
      .select();

    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json(
        { error: "خطا در ثبت اقلام سفارش" },
        { status: 500 },
      );
    }

    return NextResponse.json({ items: data });
  } catch (error) {
    console.error("Order items creation error:", error);
    return NextResponse.json(
      { error: "خطا در ثبت اقلام سفارش" },
      { status: 500 },
    );
  }
}
