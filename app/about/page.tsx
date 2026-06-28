import { AppShell } from "@/components/layout/app-shell";
import { CircleCheckBig, Eye, FileSearch, ShieldCheck, Signal, TimerReset } from "lucide-react";

const principles = [
  { icon: Eye, title: "看见群体预期", copy: "在事实出现前，理解社区如何判断未来，而不是回看已经发生的事。" },
  { icon: CircleCheckBig, title: "只收录可验证事件", copy: "每个事件都需要明确截止时间、验证规则与公开来源。" },
  { icon: ShieldCheck, title: "非金钱化表达", copy: "信心点数只用于表达判断强度，不具备财产属性。" }
];

const workflow = [
  { icon: FileSearch, label: "收录未来事件", detail: "定义 Yes / No 条件与验证来源" },
  { icon: Signal, label: "形成社区概率", detail: "汇总公开判断与信心点数" },
  { icon: TimerReset, label: "等待事实验证", detail: "在截止后根据来源确认结果" }
];

export default function AboutPage() {
  return (
    <AppShell>
      <section className="about-page">
        <div className="page-heading about-heading">
          <div>
            <p className="eyebrow">关于 Probly</p>
            <h1>理解人们如何判断未来。</h1>
            <p>Probly 是一个非金钱化的群体预期信息平台，不是对已发生事实的评分站。</p>
          </div>
        </div>
        <section className="about-overview surface-card">
          <div>
            <p className="section-kicker">产品定位</p>
            <h2>Probly 记录的是事实出现前的判断结构。</h2>
          </div>
          <p>
            用户通过 Yes / No 和信心点数表达判断，页面展示社区概率、参与规模、验证规则和验证来源。
            这些信息帮助用户理解多数人如何看待未来，以及事实出现后预期如何被验证或被违背。
          </p>
        </section>
        <section className="about-flow surface-card">
          {workflow.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.label}>
                <span><Icon size={17} /></span>
                <strong>{item.label}</strong>
                <p>{item.detail}</p>
              </article>
            );
          })}
        </section>
        <section className="about-principles">
          {principles.map((principle) => {
            const Icon = principle.icon;
            return (
              <article className="about-principle surface-card" key={principle.title}>
                <Icon size={21} />
                <h2>{principle.title}</h2>
                <p>{principle.copy}</p>
              </article>
            );
          })}
        </section>
      </section>
    </AppShell>
  );
}
