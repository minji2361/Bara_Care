"use client";

import Link from "next/link";

import { useAuth } from "@/app/context/AuthContext";

/** 로그인 후 화면(대시보드/인터뷰) 공통 상단 메뉴 */
export function DashboardNav() {
  const { logout } = useAuth();

  return (
    <header className="dash-topbar">
      <div className="container dash-nav">
        <Link className="brand" href="/">
          <i>🌱</i>
          <div>발아</div>
        </Link>
        <nav>
          <ul>
            <li>
              <Link href="/">홈</Link>
            </li>
            <li>
              <Link href="/dashboard">대시보드</Link>
            </li>
            <li>
              <Link href="/interview">인터뷰</Link>
            </li>
            <li>
              <Link href="/dashboard/profile">프로필</Link>
            </li>
            <li>
              <Link href="/dashboard/rollpaper">롤페이퍼 관리</Link>
            </li>
            <li>
              <button type="button" className="dash-logout" onClick={() => logout()}>
                로그아웃
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
