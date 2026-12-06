import { AuthShell } from "@/components/AuthShell";

export const dynamic = "force-dynamic";

export default function InterviewLayout({ children }: { children: React.ReactNode }) {
  return <AuthShell>{children}</AuthShell>;
}
