import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { compare } from "bcryptjs";
import { getUserByEmail } from "@/lib/db";
import jwt from "jsonwebtoken";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  const user = await getUserByEmail(email);
  if (!user) {
    return NextResponse.json(
      { message: "Invalid credentials" },
      { status: 401 }
    );
  }
  if (user.is_blocked) {
    return NextResponse.json({ message: "User is blocked" }, { status: 403 });
  }
  if (!user.is_verified) {
    return NextResponse.json(
      { message: "User is not verified" },
      { status: 403 }
    );
  }
  const valid = await compare(password, user.password);
  if (!valid) {
    return NextResponse.json(
      { message: "Invalid credentials" },
      { status: 401 }
    );
  }
  // Set JWT cookie
  const token = jwt.sign(
    {
      user_id: user.user_id,
      email_id: user.email_id,
      role: user.role,
    },
    process.env.JWT_SECRET || "secret",
    { expiresIn: "1d" }
  );
  const res = NextResponse.json({ message: "Login successful" });
  res.cookies.set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  return res;
}
