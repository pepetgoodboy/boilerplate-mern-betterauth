import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
    const sessionCookie = request.cookies.get("better-auth.session_token");
    const { pathname } = request.nextUrl;

    // Guest-only routes: redirect to dashboard if authenticated
    const guestRoutes = ["/login", "/register", "/forgot-password", "/reset-password"];
    if (sessionCookie && guestRoutes.some(route => pathname.startsWith(route))) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Protected routes: redirect to login if unauthenticated
    const protectedRoutes = ["/dashboard"];
    if (!sessionCookie && protectedRoutes.some(route => pathname.startsWith(route))) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/login", "/register", "/forgot-password", "/reset-password"],
};
