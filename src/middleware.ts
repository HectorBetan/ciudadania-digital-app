import { NextResponse, type NextRequest } from "next/server";
import { platformFeatures } from "@/lib/platformFeatures";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (!platformFeatures.expertReview && (path.startsWith("/expert") || path.startsWith("/admin/cvi") || path.startsWith("/admin/expert-progress") || path.startsWith("/admin/instruments"))) {
    return NextResponse.redirect(new URL(path.startsWith("/expert") ? "/participar" : "/admin/research", request.url));
  }
  if (!platformFeatures.pcde && path.startsWith("/admin/analysis/pcde-cdec")) return NextResponse.redirect(new URL("/admin/research", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/expert/:path*", "/admin/cvi/:path*", "/admin/expert-progress/:path*", "/admin/instruments/:path*", "/admin/analysis/pcde-cdec/:path*"] };
