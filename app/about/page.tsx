import { AppShell } from "@/components/layout/app-shell";
import { CircleCheckBig, Eye, ShieldCheck } from "lucide-react";

const principles = [
  { icon: Eye, title: "看见群体预期", copy: "在事实出现前，理解大多数人与高质量用户如何判断未来。" },
  { icon: CircleCheckBig, title: "只收录可验证事件", copy: "每个事件都有明确截止时间、结算规则与结算来源。" },
  { icon: ShieldCheck, title: "信心点数只用于表达", copy: "信心点数用于表达判断强度，不具备任何财产属性。" }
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
        <section className="about-flow surface-card">
          <span>未来事件</span><i />
          <span>形成预期</span><i />
          <span>参与表达</span><i />
          <span>群体预期</span><i />
          <span>事实验证</span>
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
