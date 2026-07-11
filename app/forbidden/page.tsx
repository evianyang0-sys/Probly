import Link from "next/link";
import { ArrowLeft, ShieldX } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StateBoundary } from "@/components/layout/state-boundary";

export default function ForbiddenPage() {
  return (
    <AppShell>
      <StateBoundary
        actions={
          <Link className="primary-action" href="/">
            <ArrowLeft size={16} />
            返回首页
          </Link>
        }
        icon={<ShieldX size={24} />}
        kicker="权限不足"
        title="这个账号不能管理事件。"
      >
        普通用户可以参与预测和查看个人记录，事件创建、截止与验证仅向管理员开放。
      </StateBoundary>
    </AppShell>
  );
}
