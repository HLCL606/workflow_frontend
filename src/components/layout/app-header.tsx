"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LoaderCircle, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/context";
import { cn } from "@/lib/utils";

/** 登录后各页共用的顶栏：品牌、设置入口、退出登录 */
export function AppHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [leaving, setLeaving] = useState(false);
  const onSettings = pathname.startsWith("/settings");

  async function handleLogout() {
    setLeaving(true);
    await logout();
    router.replace("/login");
  }

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b bg-background px-5">
      <div className="flex items-center gap-5">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-md bg-neutral-950 text-xs font-semibold text-white">
            W
          </div>
          <span className="text-sm font-semibold tracking-tight">Workflow</span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          <HeaderLink href="/dashboard" active={!onSettings}>
            工作台
          </HeaderLink>
          <HeaderLink href="/settings/account" active={onSettings}>
            设置
          </HeaderLink>
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <span className="hidden text-sm text-muted-foreground sm:inline">{user?.email}</span>
        <Button
          variant={onSettings ? "secondary" : "ghost"}
          size="icon-sm"
          className="sm:hidden"
          nativeButton={false}
          render={<Link href="/settings/account" aria-label="设置" />}
        >
          <Settings className="size-3.5" />
        </Button>
        <Button variant="outline" size="sm" onClick={handleLogout} disabled={leaving}>
          {leaving ? (
            <LoaderCircle className="size-3.5 animate-spin" />
          ) : (
            <LogOut className="size-3.5" />
          )}
          退出登录
        </Button>
      </div>
    </header>
  );
}

function HeaderLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-md px-2.5 py-1 text-sm transition-colors",
        active ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </Link>
  );
}
