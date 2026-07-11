import Link from "next/link";
import { AtSign, CalendarDays, KeyRound, ListChecks, UserPlus, UsersRound } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { inviteUserAction } from "@/lib/admin-user-actions";
import { getAdminUsers } from "@/lib/admin-users";
import { requireAdminUser } from "@/lib/user-auth";
import { maximumUserPasswordLength, minimumUserPasswordLength } from "@/lib/user-auth-token";
import { maximumUserNameLength } from "@/lib/user-invitation-rules";

type AdminUsersPageProps = {
  searchParams: Promise<{
    created?: string;
    error?: string;
  }>;
};

const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Hong_Kong",
  year: "numeric",
  month: "short",
  day: "numeric"
});

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  await requireAdminUser("/admin/users");
  const [{ created, error }, users] = await Promise.all([searchParams, getAdminUsers()]);

  return (
    <AppShell>
      <section className="page-heading admin-heading">
        <div>
          <p className="eyebrow">权限管理</p>
          <h1>邀请真实用户加入 Probly。</h1>
          <p>新账号默认是普通用户，只能参与预测，不能管理事件。</p>
        </div>
        <Link className="admin-secondary-action" href="/admin/events">
          <ListChecks size={15} />
          事件管理
        </Link>
      </section>

      {error ? <div className="admin-message admin-error admin-user-notice">{error}</div> : null}
      {created ? (
        <div className="admin-message admin-success admin-user-notice">
          用户 @{created} 已创建。
        </div>
      ) : null}

      <section className="admin-user-layout">
        <section className="admin-user-invite surface-card">
          <div className="card-section-heading">
            <div>
              <p className="section-kicker">邀请账号</p>
              <h2>创建普通用户</h2>
            </div>
            <UserPlus size={19} />
          </div>
          <form action={inviteUserAction} className="admin-user-form">
            <label htmlFor="invite-name">
              显示名称
              <input id="invite-name" maxLength={maximumUserNameLength} name="name" required type="text" />
            </label>
            <label htmlFor="invite-handle">
              用户名
              <span className="admin-login-input-wrap">
                <AtSign size={16} />
                <input
                  autoCapitalize="none"
                  id="invite-handle"
                  maxLength={32}
                  name="handle"
                  pattern="[a-z0-9](?:(?:[a-z0-9]|-){1,30}[a-z0-9])?"
                  required
                  spellCheck={false}
                  type="text"
                />
              </span>
            </label>
            <label htmlFor="invite-password">
              初始密码
              <span className="admin-login-input-wrap">
                <KeyRound size={16} />
                <input
                  autoComplete="new-password"
                  id="invite-password"
                  maxLength={maximumUserPasswordLength}
                  minLength={minimumUserPasswordLength}
                  name="password"
                  required
                  type="password"
                />
              </span>
            </label>
            <button className="primary-action" type="submit">
              <UserPlus size={16} />
              创建用户
            </button>
          </form>
        </section>

        <section className="admin-table-card surface-card">
          <div className="card-section-heading">
            <div>
              <p className="section-kicker">真实账户</p>
              <h2>当前用户</h2>
            </div>
            <span className="count-badge">{users.length} 位</span>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>用户</th>
                  <th>角色</th>
                  <th>预测</th>
                  <th>会话</th>
                  <th>加入时间</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="admin-event-cell">
                      <strong>{user.name}</strong>
                      <span>@{user.handle}</span>
                    </td>
                    <td>
                      <span className={`role-badge role-${user.role}`}>
                        {user.role === "admin" ? "管理员" : "普通用户"}
                      </span>
                    </td>
                    <td>
                      <span className="admin-user-stat">
                        <UsersRound size={14} />
                        {user._count.predictions}
                      </span>
                    </td>
                    <td>
                      <span>{user.credential ? `${user._count.sessions} 个会话记录` : "尚未设置密码"}</span>
                    </td>
                    <td>
                      <span className="admin-user-stat">
                        <CalendarDays size={14} />
                        {dateFormatter.format(user.createdAt)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </AppShell>
  );
}
