"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/auth/context";

/** 登录后的落地页，只是用来验证登录态，后面换成真实业务页 */
export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <main className="flex flex-1 items-start justify-center px-5 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>登录成功</CardTitle>
          <CardDescription>
            这里之后换成真实业务页面。当前页面只用来确认整个登录链路是通的。
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          <Row label="昵称" value={user?.name ?? "-"} />
          <Row label="邮箱" value={user?.email ?? "-"} />
          <Row
            label="注册时间"
            value={
              user ? new Date(user.createdAt).toLocaleString("zh-CN", { hour12: false }) : "-"
            }
          />
        </CardContent>
      </Card>
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b pb-2 last:border-b-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono text-xs text-foreground">{value}</span>
    </div>
  );
}
