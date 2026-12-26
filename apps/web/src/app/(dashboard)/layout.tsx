import { SessionGuard } from "../providers";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <SessionGuard>{children}</SessionGuard>;
}
