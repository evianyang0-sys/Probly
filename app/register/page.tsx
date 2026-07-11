import Link from "next/link";
import { AtSign, KeyRound, Ticket, TriangleAlert, UserPlus, UserRound } from "lucide-react";
import { redirect } from "next/navigation";
import { registerUserAction } from "@/lib/user-auth-actions";
import { getCurrentUser } from "@/lib/user-auth";
import {
  getSafeReturnPath,
  isRegistrationInviteCodeConfigured,
  maximumRegistrationInviteCodeLength,
  maximumUserPasswordLength,
  minimumRegistrationInviteCodeLength,
  minimumUserPasswordLength
} from "@/lib/user-auth-token";
import { maximumUserNameLength } from "@/lib/user-invitation-rules";

type RegistrationPageProps = {
  searchParams: Promise<{
    error?: string;
    next?: string;
  }>;
};

function getErrorMessage(error?: string) {
  if (error === "closed") {
    return "邀请码注册暂未开放。";
  }
  if (error === "invite") {
    return "邀请码无效。";
  }
  if (error === "password") {
    return "两次输入的密码不一致。";
  }
  if (error === "handle") {
    return "这个用户名已经存在。";
  }
  if (error === "invalid") {
    return "请检查显示名称、用户名和密码格式。";
  }
  return undefined;
}

export default async function RegistrationPage({ searchParams }: RegistrationPageProps) {
  const [{ error, next }, currentUser] = await Promise.all([searchParams, getCurrentUser()]);
  const returnPath = getSafeReturnPath(next ?? "/me/predictions");
  if (currentUser) {
    redirect(returnPath);
  }

  const registrationEnabled = isRegistrationInviteCodeConfigured();
  const errorMessage = getErrorMessage(error);
  const loginUrl = `/login?${new URLSearchParams({ next: returnPath })}`;

  return (
    <main className="admin-login-page">
      <section className="admin-login-card surface-card">
        <Link className="brand admin-login-brand" href="/" aria-label="Probly 首页">
          <span className="brand-mark">P</span>
          <span>Probly</span>
        </Link>

        <div className="admin-login-heading">
          <span className="admin-login-icon">
            <UserPlus size={20} />
          </span>
          <div>
            <p className="eyebrow">邀请注册</p>
            <h1>创建 Probly 账号</h1>
          </div>
        </div>

        {errorMessage ? (
          <div className="admin-message admin-error" role="alert">
            <TriangleAlert size={16} />
            {errorMessage}
          </div>
        ) : null}

        {registrationEnabled ? (
          <form action={registerUserAction} className="admin-login-form">
            <input name="next" type="hidden" value={returnPath} />
            <label htmlFor="registration-name">
              显示名称
              <span className="admin-login-input-wrap">
                <UserRound size={16} />
                <input
                  autoComplete="name"
                  autoFocus
                  id="registration-name"
                  maxLength={maximumUserNameLength}
                  name="name"
                  required
                  type="text"
                />
              </span>
            </label>
            <label htmlFor="registration-handle">
              用户名
              <span className="admin-login-input-wrap">
                <AtSign size={16} />
                <input
                  autoCapitalize="none"
                  autoComplete="username"
                  id="registration-handle"
                  maxLength={32}
                  name="handle"
                  pattern="[a-z0-9](?:(?:[a-z0-9]|-){1,30}[a-z0-9])?"
                  required
                  spellCheck={false}
                  type="text"
                />
              </span>
            </label>
            <label htmlFor="registration-password">
              密码
              <span className="admin-login-input-wrap">
                <KeyRound size={16} />
                <input
                  autoComplete="new-password"
                  id="registration-password"
                  maxLength={maximumUserPasswordLength}
                  minLength={minimumUserPasswordLength}
                  name="password"
                  required
                  type="password"
                />
              </span>
            </label>
            <label htmlFor="registration-password-confirmation">
              确认密码
              <span className="admin-login-input-wrap">
                <KeyRound size={16} />
                <input
                  autoComplete="new-password"
                  id="registration-password-confirmation"
                  maxLength={maximumUserPasswordLength}
                  minLength={minimumUserPasswordLength}
                  name="passwordConfirmation"
                  required
                  type="password"
                />
              </span>
            </label>
            <label htmlFor="registration-invite-code">
              邀请码
              <span className="admin-login-input-wrap">
                <Ticket size={16} />
                <input
                  autoComplete="off"
                  id="registration-invite-code"
                  maxLength={maximumRegistrationInviteCodeLength}
                  minLength={minimumRegistrationInviteCodeLength}
                  name="inviteCode"
                  required
                  spellCheck={false}
                  type="text"
                />
              </span>
            </label>
            <button className="primary-action admin-login-submit" type="submit">
              <UserPlus size={17} />
              注册并登录
            </button>
          </form>
        ) : (
          <p className="admin-login-config-note">当前未配置有效邀请码，注册入口已关闭。</p>
        )}

        <p className="admin-login-switch">
          已有账号？<Link href={loginUrl}>返回登录</Link>
        </p>
      </section>
    </main>
  );
}
