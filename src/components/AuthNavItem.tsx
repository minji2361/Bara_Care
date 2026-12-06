"use client";

import Link from "next/link";

import { useAuth } from "@/app/context/AuthContext";

/** 홈 헤더 우측 로그인/로그아웃 버튼 */
export function AuthNavItem() {
  const { isAuthenticated, logout } = useAuth();

  if (isAuthenticated) {
    return (
      <button className="btn outline small" id="headerLogin" type="button" onClick={() => logout()}>
        로그아웃
      </button>
    );
  }

  return (
    <Link className="btn outline small" id="headerLogin" href="/login">
      로그인
    </Link>
  );
}
