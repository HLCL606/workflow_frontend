"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Boxes,
  History,
  LayoutGrid,
  LoaderCircle,
  LogOut,
  Menu,
  Puzzle,
  Rocket,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/context";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/apps", label: "应用", icon: LayoutGrid, ready: true },
  { href: "/knowledge", label: "资料库", icon: Boxes, ready: false },
  { href: "/tools", label: "工具", icon: Puzzle, ready: false },
  { href: "/models", label: "模型", icon: Sparkles, ready: false },
  { href: "/runs", label: "运行记录", icon: History, ready: false },
  { href: "/publish", label: "发布", icon: Rocket, ready: false },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const onSettings = pathname.startsWith("/settings");

  if (onSettings) {
    return (
      <div className="flex min-h-svh flex-col bg-background">
        <div className="flex items-center gap-2 px-4 py-3 md:hidden">
          <Link
            href="/apps"
            aria-label="返回应用"
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <span className="text-sm font-medium">设置</span>
        </div>
        <div className="min-h-0 flex-1">{children}</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh bg-background">
      <aside className="sticky top-0 hidden h-svh w-[220px] shrink-0 flex-col bg-sidebar px-3 py-4 md:flex">
        <ShellNav pathname={pathname} />
      </aside>

      {open ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="关闭导航"
            className="absolute inset-0 bg-black/30"
            onClick={() => setOpen(false)}
          />
          <aside className="relative flex h-full w-[220px] flex-col bg-sidebar px-3 py-4 shadow-lg">
            <div className="mb-2 flex justify-end">
              <Button type="button" variant="ghost" size="icon-sm" onClick={() => setOpen(false)}>
                <X className="size-4" />
              </Button>
            </div>
            <ShellNav pathname={pathname} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-4 py-3 md:hidden">
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => setOpen(true)}>
            <Menu className="size-4" />
          </Button>
          <BrandMark />
          <span className="size-8" />
        </div>
        <div className="min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

function ShellNav({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const onApps = pathname === "/apps" || pathname.startsWith("/apps/");

  async function handleLogout() {
    setLeaving(true);
    await logout();
    router.replace("/login");
  }

  return (
    <>
      <div className="px-2 pb-5">
        <BrandMark />
      </div>

      <nav className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/apps" ? onApps : pathname.startsWith(item.href);

          if (!item.ready) {
            return (
              <button
                key={item.href}
                type="button"
                onClick={() => toast.message(`${item.label}稍后开放`)}
                className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-muted-foreground/80 transition-colors duration-200 hover:bg-sidebar-accent/70"
              >
                <Icon className="size-4" />
                <span className="flex-1">{item.label}</span>
                <span className="text-[10px] tracking-wide text-muted-foreground/70">即将</span>
              </button>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors duration-200",
                active
                  ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 flex flex-col gap-2 px-1 pt-3">
        <Link
          href="/settings/account"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors duration-200 hover:bg-sidebar-accent/70 hover:text-foreground"
        >
          <Settings className="size-4" />
          设置
        </Link>
        <div className="flex items-center gap-2 rounded-md px-1.5 py-1">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="size-8 rounded-full object-cover" />
          ) : (
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
              {(user?.name ?? "U").slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1" title={user?.email}>
            <p className="truncate text-sm font-medium">{user?.name ?? "未登录"}</p>
            <p className="truncate text-xs text-muted-foreground">个人空间</p>
          </div>
          <Button type="button" variant="ghost" size="icon-sm" onClick={handleLogout} disabled={leaving}>
            {leaving ? <LoaderCircle className="size-3.5 animate-spin" /> : <LogOut className="size-3.5" />}
          </Button>
        </div>
      </div>
    </>
  );
}

function BrandMark() {
  return (
    <Link href="/apps" className="flex items-center gap-2.5 px-1">
      <span className="flex size-8 items-center justify-center rounded-md bg-primary text-[11px] font-semibold tracking-tight text-primary-foreground">
        Fl
      </span>
      <span className="text-sm font-semibold tracking-tight">Flowline</span>
    </Link>
  );
}
