import { NextResponse } from "next/server";
import { createClient } from "../../../utils/supabase/server";

export async function POST(request) {
  try {
    const supabase = await createClient();
    const sessionToken = request.cookies.get("session_token")?.value;

    // Delete session from database
    if (sessionToken) {
      await supabase.from("sessions").delete().eq("token", sessionToken);
    }

    // Clear Supabase session
    await supabase.auth.signOut();

    const response = NextResponse.json({
      success: true,
      message: "خروج موفق",
    });

    // Clear session cookie
    response.cookies.set("session_token", "", {
      expires: new Date(0),
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return response;
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json({ error: "خطا در خروج" }, { status: 500 });
  }
}
