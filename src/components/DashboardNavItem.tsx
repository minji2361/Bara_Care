"use client";

import Link from "next/link";

import { useAuth } from "@/app/context/AuthContext";

/** 로그인 상태일 때 홈 메뉴에 대시보드/인터뷰/프로필/롤페이퍼 관리 링크를 추가한다. */
export function DashboardNavItem() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return null;
  }

  return (
    <span className="nav-auth">
      <Link href="/dashboard">대시보드</Link>
      <Link href="/interview">인터뷰</Link>
      <Link href="/dashboard/profile">프로필</Link>
      <Link href="/dashboard/rollpaper">롤페이퍼 관리</Link>
    </span>
  );
}
