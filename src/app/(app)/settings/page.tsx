import { redirect } from "next/navigation";

/** 进入设置时默认落到个人账号 */
export default function SettingsIndexPage() {
  redirect("/settings/account");
}
