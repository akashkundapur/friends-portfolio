import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getMissingEnv } from "@/lib/env";
import { isOwnerEmail } from "@/lib/owner";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/config";

/** Keeps the owner's session fresh and keeps everyone else out of the dashboard. */
export async function proxy(request: NextRequest) {
  // Not configured yet: let the setup screen render.
  if (getMissingEnv().length > 0) return NextResponse.next();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [key, value] of Object.entries(headers ?? {})) {
          response.headers.set(key, value);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  /** Redirect while carrying over any cookie changes (refresh or sign-out). */
  const redirectTo = (path: string) => {
    const redirect = NextResponse.redirect(new URL(path, request.url));
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return redirect;
  };

  if (user && !isOwnerEmail(user.email)) {
    await supabase.auth.signOut();
    return redirectTo("/login?error=private");
  }

  if (!user && request.nextUrl.pathname.startsWith("/dashboard")) {
    return redirectTo("/login");
  }

  return response;
}

export const config = {
  // The public portfolio never needs a session, so it stays fully cacheable.
  matcher: ["/dashboard/:path*", "/login"],
};
