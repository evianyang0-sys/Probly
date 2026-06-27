"use client";

import Link from "next/link";
import { CircleUserRound, Compass, Crown, Info, Sparkles } from "lucide-react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navItems = [
  { href: "/", label: "首页", icon: Sparkles },
  { href: "/events", label: "探索", icon: Compass },
  { href: "/leaderboard", label: "排行榜", icon: Crown },
  { href: "/me/predictions", label: "我的", icon: CircleUserRound },
  { href: "/about", label: "关于", icon: Info }
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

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
          <Link className="nav-avatar" href="/users/nova-insight" aria-label="个人主页">
            NI
          </Link>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
