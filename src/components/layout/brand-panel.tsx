import { GitBranch, Play, Workflow } from "lucide-react";

const HIGHLIGHTS = [
  {
    icon: Workflow,
    title: "先把应用收好",
    description: "每个工作流都是一个应用。登录后先看到自己的列表，再决定从哪一条开始。",
  },
  {
    icon: GitBranch,
    title: "再把步骤连起来",
    description: "后面会在无限画布上拖节点、连线，把开始、处理和结束串成一条可保存的流程。",
  },
  {
    icon: Play,
    title: "最后真正跑起来",
    description: "发布之后可以运行，并回看每一次执行结果。现在先把入口和界面铺好。",
  },
];

/** 登录 / 注册页左侧的品牌区，移动端隐藏 */
export function BrandPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-[oklch(0.2_0.02_55)] lg:flex lg:flex-col lg:justify-between lg:p-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -left-32 size-[32rem] rounded-full bg-primary/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-0 size-[26rem] rounded-full bg-[oklch(0.72_0.1_70)]/20 blur-3xl"
      />

      <div className="relative flex items-center gap-2.5 text-white">
        <div className="flex size-9 items-center justify-center rounded-2xl bg-primary text-sm font-semibold text-primary-foreground">
          Fl
        </div>
        <span className="text-lg font-semibold tracking-tight">Flowline</span>
      </div>

      <div className="relative max-w-md">
        <h1 className="text-3xl leading-tight font-semibold tracking-tight text-white">
          把一件事，
          <br />
          从头跟到尾。
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-white/65">
          登录后进入应用列表，再编排、保存并运行自己的流程。
        </p>

        <ul className="mt-10 flex flex-col gap-6">
          {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex gap-3.5">
              <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                <Icon className="size-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-white/60">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-xs text-white/40">© 2026 Flowline</p>
    </div>
  );
}
