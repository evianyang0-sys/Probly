import Link from "next/link";
import { AtSign, KeyRound, LogIn, UserRoundCheck, TriangleAlert } from "lucide-react";
import { redirect } from "next/navigation";
import { loginUserAction } from "@/lib/user-auth-actions";
import { getCurrentUser } from "@/lib/user-auth";
import { getSafeReturnPath, isRegistrationInviteCodeConfigured } from "@/lib/user-auth-token";

type UserLoginPageProps = {
  searchParams: Promise<{
    error?: string;
    loggedOut?: string;
    next?: string;
  }>;
};

function getErrorMessage(error?: string) {
  if (error === "credentials") {
    return "账号或密码不正确。";
  }
  if (error === "session") {
    return "请先登录后继续。";
  }
  return undefined;
}

export default async function UserLoginPage({ searchParams }: UserLoginPageProps) {
  const [{ error, loggedOut, next }, currentUser] = await Promise.all([searchParams, getCurrentUser()]);
  const returnPath = getSafeReturnPath(next);
  if (currentUser) {
    redirect(returnPath);
  }

  const errorMessage = getErrorMessage(error);
  const registrationUrl = `/register?${new URLSearchParams({ next: returnPath })}`;

  return (
    <main className="admin-login-page">
      <section className="admin-login-card surface-card">
        <Link className="brand admin-login-brand" href="/" aria-label="Probly 首页">
          <span className="brand-mark">P</span>
          <span>Probly</span>
        </Link>

        <div className="admin-login-heading">
          <span className="admin-login-icon">
            <UserRoundCheck size={20} />
          </span>
          <div>
            <p className="eyebrow">个人访问</p>
            <h1>登录 Probly</h1>
          </div>
        </div>

        {errorMessage ? (
          <div className="admin-message admin-error" role="alert">
            <TriangleAlert size={16} />
            {errorMessage}
          </div>
        ) : null}

        {loggedOut ? <div className="admin-message admin-success">已退出当前会话。</div> : null}

        <form action={loginUserAction} className="admin-login-form">
          <input name="next" type="hidden" value={returnPath} />
          <label htmlFor="user-handle">
            用户名
            <span className="admin-login-input-wrap">
              <AtSign size={16} />
              <input
                autoCapitalize="none"
                autoComplete="username"
                autoFocus
                id="user-handle"
                name="handle"
                required
                spellCheck={false}
                type="text"
              />
            </span>
          </label>
          <label htmlFor="user-password">
            密码
            <span className="admin-login-input-wrap">
              <KeyRound size={16} />
              <input
                autoComplete="current-password"
                id="user-password"
                name="password"
                required
                type="password"
              />
            </span>
          </label>
          <button className="primary-action admin-login-submit" type="submit">
            <LogIn size={17} />
            登录
          </button>
        </form>

        {isRegistrationInviteCodeConfigured() ? (
          <p className="admin-login-switch">
            还没有账号？<Link href={registrationUrl}>使用邀请码注册</Link>
          </p>
        ) : null}
      </section>
    </main>
  );
}
