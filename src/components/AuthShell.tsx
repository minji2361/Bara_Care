"use client";

import type { ReactNode } from "react";

import { useAuth } from "@/app/context/AuthContext";
import { DashboardNav } from "@/components/DashboardNav";

/** 대시보드/인터뷰 공통 레이아웃. 로그인 확인 전에는 아무것도 그리지 않는다. */
export function AuthShell({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="dash-shell">
      <DashboardNav />
      <main>{children}</main>
    </div>
  );
}
