import { NextResponse } from "next/server";
import { createClient } from "./app/utils/supabase/server";

export async function proxy(request) {
  const supabase = await createClient();

  const sessionToken = request.cookies.get("session_token")?.value;
  let user = null;

  if (sessionToken) {
    const { data: session, error } = await supabase
      .from("sessions")
      .select("user_id, expires_at")
      .eq("token", sessionToken)
      .single();

    if (!error && session) {
      const expiryDate = new Date(session.expires_at);
      const now = new Date();

      if (expiryDate > now) {
        // Session is valid - get user data with is_admin
        const { data: userData } = await supabase
          .from("users")
          .select("id, phone, is_admin")
          .eq("id", session.user_id)
          .single();
        user = userData;

        // Optional: Refresh session if it's close to expiry (e.g., within 30 minutes)
        const timeToExpiry = expiryDate.getTime() - now.getTime();
        if (timeToExpiry < 30 * 60 * 1000) {
          // 30 minutes
          // Extend session for another 6 hours
          const newExpiry = new Date(now.getTime() + 6 * 60 * 60 * 1000);
          await supabase
            .from("sessions")
            .update({ expires_at: newExpiry.toISOString() })
            .eq("token", sessionToken);

          // Update the cookie expiry
          const response = NextResponse.next();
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
      } else {
        // Session expired - clean it up
        await supabase.from("sessions").delete().eq("token", sessionToken);

        // Create response that clears the cookie
        const response = NextResponse.redirect(new URL("/", request.url));
        response.cookies.delete("session_token");
        return response;
      }
    }
  }

  const protectedRoutes = []; // "/payment"
  const adminRoutes = []; // "/admin"

  const isProtectedRoute = protectedRoutes.some((route) =>
    request.nextUrl.pathname.startsWith(route),
  );

  const isAdminRoute = adminRoutes.some((route) =>
    request.nextUrl.pathname.startsWith(route),
  );

  // Protect API routes
  if (request.nextUrl.pathname.startsWith("/api/") && !user) {
    if (!request.nextUrl.pathname.startsWith("/api/auth")) {
      return new NextResponse(
        JSON.stringify({ error: "Authentication required" }),
        {
          status: 401,
          headers: { "Content-Type": "application/json" },
        },
      );
    }
  }

  // Redirect to login for protected routes
  if (isProtectedRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    // url.search = "?showLogin=true";
    return NextResponse.redirect(url);
  }

  // Handle admin routes - require admin access
  if (isAdminRoute) {
    if (!user) {
      // Not logged in - redirect to home with admin login flag
      const url = request.nextUrl.clone();
      url.pathname = "/";
      // url.search = "?redirectTo=admin";
      return NextResponse.redirect(url);
    }

    // Check if user is admin
    if (user.is_admin !== true) {
      // Logged in but not admin - redirect to home
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  // Redirect authenticated users away from login
  if (user && request.nextUrl.pathname.startsWith("/login")) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  // For all other cases, continue
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
