import { NextResponse, type NextRequest } from "next/server";
import { getRequiredRolesForPath, isPublicRoute } from "@/lib/auth/route-access";
import { updateSession } from "@/lib/supabase/middleware";
import type { RoleSlug } from "@/lib/types";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const { response, supabase, user } = await updateSession(request);

  if (isPublicRoute(pathname)) {
    if (pathname === "/login" && user) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return response;
  }

  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const requiredRoles = getRequiredRolesForPath(pathname);

  if (!requiredRoles) {
    return response;
  }

  const { data: profile, error } = await supabase
    .from("users")
    .select("school_id, role:roles(slug)")
    .eq("id", user.id)
    .maybeSingle();

  const role = (profile?.role as { slug?: RoleSlug } | null)?.slug;

  if (error || !role) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("error", "Your account is not fully provisioned.");
    return NextResponse.redirect(loginUrl);
  }

  if (!requiredRoles.includes(role)) {
    return NextResponse.redirect(new URL("/dashboard?forbidden=1", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
