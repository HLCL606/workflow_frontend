import { RequireAuth } from "@/components/auth/require-auth";
import { AppHeader } from "@/components/layout/app-header";

/** 登录后才能进的区域，统一在这里加守卫和顶栏 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <RequireAuth>
      <div className="flex min-h-svh flex-col">
        <AppHeader />
        {children}
      </div>
    </RequireAuth>
  );
}
