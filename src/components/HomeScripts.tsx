"use client";

import { useEffect } from "react";

import { useAuth } from "@/app/context/AuthContext";
import { applyLoginLabels } from "@/legacy/loginLabels";
import { initMain } from "@/legacy/main";
import { initRollpaper } from "@/legacy/rollpaper";
import { initTest } from "@/legacy/test";

/**
 * 홈 화면의 시안 스크립트(메뉴·모달·성향 테스트·롤페이퍼)를 실행한다.
 * 페이지에 들어올 때마다 새 DOM에 이벤트를 붙이고, 같은 DOM에 두 번 붙지 않도록 표시를 남긴다.
 */
export function HomeScripts() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const root = document.getElementById("navlinks");
    if (!root || root.dataset.scriptsReady === "1") return;
    root.dataset.scriptsReady = "1";
    initMain();
    initTest();
    initRollpaper();
  }, []);

  useEffect(() => {
    applyLoginLabels(isAuthenticated);
  }, [isAuthenticated]);

  return null;
}
