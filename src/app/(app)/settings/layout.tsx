import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SettingsNav } from "@/components/settings/settings-nav";

export const metadata: Metadata = {
  title: "设置 · Flowline",
};

/** 设置页自己做左右分栏：左侧分类可搜索，右侧是当前配置。 */
export default function SettingsLayout({ children }: LayoutProps<"/settings">) {
  return (
    <div className="flex min-h-0 flex-1 flex-col md:flex-row">
      <aside className="shrink-0 bg-sidebar md:w-[240px]">
        <div className="px-3 py-4 md:sticky md:top-0 md:flex md:h-svh md:flex-col md:overflow-y-auto md:py-5">
          <Link
            href="/apps"
            className="mb-4 hidden items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground md:inline-flex"
          >
            <ArrowLeft className="size-4" />
            返回应用
          </Link>
          <div className="mb-4 hidden px-2 md:block">
            <p className="text-sm font-semibold tracking-tight">设置</p>
            <p className="mt-0.5 text-xs text-muted-foreground">分类会继续增加，先从这里找</p>
          </div>
          <SettingsNav />
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-3xl px-5 py-8 md:px-12 md:py-10">{children}</div>
      </main>
    </div>
  );
}
