"use client";

import Link from "next/link";
import { CircleUserRound, Compass, Crown, Info, LogIn, LogOut, ShieldCheck, Sparkles } from "lucide-react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useProblyState } from "@/components/state/probly-state-provider";
import { logoutUserAction } from "@/lib/user-auth-actions";

const navItems = [
  { href: "/", label: "首页", icon: Sparkles },
  { href: "/events", label: "探索", icon: Compass },
  { href: "/leaderboard", label: "排行榜", icon: Crown },
  { href: "/me/predictions", label: "我的", icon: CircleUserRound },
  { href: "/about", label: "关于", icon: Info }
];

function getUserInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words.map((word) => word[0]).join("") : name.slice(0, 2)).slice(0, 2).toUpperCase();
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { currentUser } = useProblyState();

  return (
    <div className="app-frame">
      <header className="top-nav">
        <Link className="brand" href="/" aria-label="Probly 首页">
          <span className="brand-mark">P</span>
          <span>Probly</span>
        </Link>

        <nav className="main-nav" aria-label="主要导航">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                className={isActive ? "nav-link nav-link-active" : "nav-link"}
                href={item.href}
                key={item.href}
              >
                <Icon size={16} strokeWidth={2} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="nav-actions">
          {currentUser ? (
            <>
              {currentUser.role === "admin" ? (
                <Link aria-label="内容管理" className="icon-button" href="/admin/events" title="内容管理">
                  <ShieldCheck size={16} />
                </Link>
              ) : null}
              <Link className="nav-avatar" href={`/users/${currentUser.handle}`} aria-label="个人主页">
                {getUserInitials(currentUser.name)}
              </Link>
              <form action={logoutUserAction}>
                <button aria-label="退出登录" className="icon-button nav-logout-button" title="退出登录" type="submit">
                  <LogOut size={16} />
                </button>
              </form>
            </>
          ) : (
            <Link className="nav-login-link" href="/login">
              <LogIn size={16} />
              <span>登录</span>
            </Link>
          )}
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
