import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import {
  createSessionToken,
  getSessionCookieOptions,
  hashPassword,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

interface SignupPayload {
  fullName?: string;
  email?: string;
  password?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as SignupPayload;
    const fullName = body.fullName?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const sql = getSql();
    const existing = await sql`
      SELECT id FROM admin_users WHERE email = ${email} LIMIT 1
    `;
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const inserted = await sql`
      INSERT INTO admin_users (full_name, email, password_hash)
      VALUES (${fullName}, ${email}, ${passwordHash})
      RETURNING id, full_name, email, role, created_at
    `;
    const user = inserted[0];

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
      { status: 201 }
    );
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json(
      { error: "Unable to create admin account. Please try again." },
      { status: 500 }
    );
  }
}
