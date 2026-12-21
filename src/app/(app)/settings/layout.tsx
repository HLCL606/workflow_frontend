import type { Metadata } from "next";
import { SettingsNav } from "@/components/settings/settings-nav";

export const metadata: Metadata = {
  title: "设置 · Workflow",
};

/** 设置页左右分栏：左侧分类，右侧展示当前分区 */
export default function SettingsLayout({ children }: LayoutProps<"/settings">) {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-muted/40 md:flex-row">
      <aside className="shrink-0 border-b bg-muted/40 md:w-60 md:border-r md:border-b-0">
        <div className="px-4 py-4 md:sticky md:top-0 md:h-[calc(100svh-3.5rem)] md:overflow-y-auto md:px-3 md:py-5">
          <div className="mb-4 hidden px-2.5 md:block">
            <p className="text-sm font-semibold tracking-tight">设置</p>
            <p className="mt-0.5 text-xs text-muted-foreground">账号、画布和工作空间</p>
          </div>
          <SettingsNav />
        </div>
      </aside>

      <main className="min-w-0 flex-1 bg-background">
        <div className="mx-auto w-full max-w-3xl px-5 py-8 md:px-10">{children}</div>
      </main>
    </div>
  );
}
