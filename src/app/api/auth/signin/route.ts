import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import {
  createSessionToken,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";

interface SigninPayload {
  email?: string;
  password?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as SigninPayload;
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const sql = getSql();
    const rows = await sql`
      SELECT id, full_name, email, password_hash, role
      FROM admin_users
      WHERE email = ${email}
      LIMIT 1
    `;
    const user = rows[0];

    if (!user || !verifyPassword(password, String(user.password_hash))) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken({
      id: Number(user.id),
      email: String(user.email),
      fullName: String(user.full_name),
    });

    const response = NextResponse.json(
      {
        ok: true,
        user: {
          id: user.id,
          fullName: user.full_name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch (err) {
    console.error("Signin error:", err);
    return NextResponse.json(
      { error: "Unable to sign in. Please try again." },
      { status: 500 }
    );
  }
}
