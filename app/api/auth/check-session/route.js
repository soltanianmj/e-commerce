import { NextResponse } from "next/server";
import { createClient } from "../../../utils/supabase/server";

export async function GET(request) {
  try {
    const supabase = await createClient();

    // Get session token from cookie
    const sessionToken = request.cookies.get("session_token")?.value;

    if (!sessionToken) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    // Check session in database
    const { data: session, error } = await supabase
      .from("sessions")
      .select("user_id, expires_at")
      .eq("token", sessionToken)
      .single();

    if (error || !session) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    // Check if session is expired
    const expiryDate = new Date(session.expires_at);
    const now = new Date();

    if (expiryDate <= now) {
      // Session expired, clean up
      await supabase.from("sessions").delete().eq("token", sessionToken);

      // Clear cookie in response
      const response = NextResponse.json({ user: null });
      response.cookies.delete("session_token");
      return response;
    }

    // Session is valid, get user data
    const { data: userData } = await supabase
      .from("users")
      .select("id, phone, is_admin")
      .eq("id", session.user_id)
      .single();

    if (!userData) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    // Auto-refresh session if it's close to expiry (within 30 minutes)
    const timeToExpiry = expiryDate.getTime() - now.getTime();
    if (timeToExpiry < 30 * 60 * 1000) {
      // Extend session for another 6 hours
      const newExpiry = new Date(now.getTime() + 6 * 60 * 60 * 1000);
      await supabase
        .from("sessions")
        .update({ expires_at: newExpiry.toISOString() })
        .eq("token", sessionToken);

      const response = NextResponse.json({ user: userData });
      response.cookies.set("session_token", sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 6 * 60 * 60, // 6 hours in seconds
        path: "/",
        expires: newExpiry,
      });
      return response;
    }

    return NextResponse.json({ user: userData });
  } catch (error) {
    console.error("Session check error:", error);
    return NextResponse.json({ user: null }, { status: 500 });
  }
}
