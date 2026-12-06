"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { useAuth } from "@/app/context/AuthContext";

export default function LoginPage() {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { isAuthenticated, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) {
    return (
      <div className="login-page">
        <p className="login-moving">홈으로 이동 중...</p>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login(id.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "로그인에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-inner">
        <Link className="brand login-brand" href="/">
          <i>🌱</i>
          <div>
            발아<small>나를 이해하는 시간, 성장의 시작</small>
          </div>
        </Link>

        <form className="login-card" onSubmit={handleSubmit}>
          <h1>로그인</h1>

          <input
            autoComplete="email"
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder="이메일"
            type="email"
            aria-label="이메일"
            required
          />
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호"
            aria-label="비밀번호"
            required
          />

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn" disabled={loading}>
            {loading ? "로그인 중..." : "로그인"}
          </button>

          <p className="login-back">
            <Link href="/">홈으로 돌아가기</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
