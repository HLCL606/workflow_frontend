"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SETTINGS_GROUPS, SETTINGS_SECTIONS } from "@/lib/settings/sections";
import { cn } from "@/lib/utils";

/** 设置页左侧分类列表，当前项跟路由同步；窄屏改成横向滚动 */
export function SettingsNav() {
  const pathname = usePathname();

  return (
    <>
      <nav aria-label="设置分类" className="flex gap-1.5 overflow-x-auto pb-1 md:hidden">
        {SETTINGS_SECTIONS.map((item) => {
          const href = `/settings/${item.id}`;
          const active = pathname === href;
          const Icon = item.icon;

          return (
            <Link
              key={item.id}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors",
                active
                  ? "bg-background font-medium text-foreground ring-1 ring-foreground/10"
                  : "bg-background/50 text-muted-foreground"
              )}
            >
              <Icon className="size-3.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <nav aria-label="设置分类" className="hidden flex-col gap-5 md:flex">
        {SETTINGS_GROUPS.map((group) => (
          <div key={group.id} className="flex flex-col gap-1">
            <p className="px-2.5 text-xs font-medium tracking-wide text-muted-foreground">
              {group.label}
            </p>
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const href = `/settings/${item.id}`;
                const active = pathname === href;
                const Icon = item.icon;

                return (
                  <li key={item.id}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors",
                        active
                          ? "bg-background font-medium text-foreground shadow-sm ring-1 ring-foreground/10"
                          : "text-muted-foreground hover:bg-background/70 hover:text-foreground"
                      )}
                    >
                      <Icon className="size-4 shrink-0" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </>
  );
}
