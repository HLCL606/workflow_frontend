"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { SETTINGS_GROUPS, SETTINGS_SECTIONS } from "@/lib/settings/sections";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function matchesQuery(label: string, description: string, keywords: string[], query: string) {
  const haystack = `${label} ${description} ${keywords.join(" ")}`.toLowerCase();
  return haystack.includes(query);
}

/** 设置分类：桌面用分组列表，窄屏用横向切换；都支持搜索。 */
export function SettingsNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const keyword = query.trim().toLowerCase();

  const groups = useMemo(() => {
    if (!keyword) return SETTINGS_GROUPS;
    return SETTINGS_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        matchesQuery(item.label, item.description, item.keywords, keyword)
      ),
    })).filter((group) => group.items.length > 0);
  }, [keyword]);

  const flatItems = useMemo(() => {
    if (!keyword) return SETTINGS_SECTIONS;
    return SETTINGS_SECTIONS.filter((item) =>
      matchesQuery(item.label, item.description, item.keywords, keyword)
    );
  }, [keyword]);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜索设置"
          className="h-8 bg-background/70 pl-8"
        />
      </div>

      <nav aria-label="设置分类" className="flex gap-1.5 overflow-x-auto pb-1 md:hidden">
        {flatItems.map((item) => {
          const href = `/settings/${item.id}`;
          const active = pathname === href;
          const Icon = item.icon;

          return (
            <Link
              key={item.id}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm transition-colors duration-200",
                active ? "bg-muted font-medium text-foreground" : "text-muted-foreground"
              )}
            >
              <Icon className="size-3.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <nav aria-label="设置分类" className="hidden flex-col gap-5 md:flex">
        {groups.length === 0 ? (
          <p className="px-2 text-sm text-muted-foreground">没有匹配的设置</p>
        ) : (
          groups.map((group) => (
            <div key={group.id} className="flex flex-col gap-0.5">
              <p className="px-2 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground">
                {group.label}
              </p>
              {group.items.map((item) => {
                const href = `/settings/${item.id}`;
                const active = pathname === href;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.id}
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors duration-200",
                      active
                        ? "bg-muted font-medium text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    <Icon className="size-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))
        )}
      </nav>
    </div>
  );
}
