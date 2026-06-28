"use client";

import Link from "next/link";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="zh-CN">
      <body
        style={{
          minHeight: "100vh",
          margin: 0,
          color: "#091330",
          background: "linear-gradient(122deg, #06143f 0%, #0b1f59 46%, #3f257f 100%)",
          fontFamily: 'Arial, "Microsoft YaHei", "PingFang SC", sans-serif'
        }}
      >
        <main
          style={{
            display: "grid",
            minHeight: "100vh",
            placeItems: "center",
            padding: 24
          }}
        >
          <section
            style={{
              width: "min(100%, 680px)",
              padding: 34,
              border: "1px solid #dce4f4",
              borderRadius: 8,
              background: "rgba(255, 255, 255, 0.98)",
              boxShadow: "0 12px 32px rgba(9, 20, 60, 0.18)"
            }}
          >
            <p style={{ margin: "0 0 8px", color: "#5b47ff", fontSize: 12, fontWeight: 750 }}>
              Probly 暂时不可用
            </p>
            <h1 style={{ margin: 0, color: "#263855", fontSize: 32, lineHeight: 1.16 }}>
              基础数据没有顺利加载。
            </h1>
            <p style={{ margin: "14px 0 20px", color: "#687892", lineHeight: 1.7 }}>
              可能是本地数据库或应用初始化遇到了异常。你可以重新加载，稍后再继续查看群体预期。
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
              <button
                onClick={reset}
                style={{
                  minHeight: 42,
                  padding: "0 17px",
                  border: 0,
                  borderRadius: 8,
                  color: "#fff",
                  background: "#5b47ff",
                  cursor: "pointer",
                  font: "inherit",
                  fontSize: 14,
                  fontWeight: 750
                }}
                type="button"
              >
                重新加载
              </button>
              <Link href="/" style={{ color: "#5b47ff", fontSize: 13, fontWeight: 750, textDecoration: "none" }}>
                回到首页
              </Link>
              <span style={{ color: "#8996ae", fontSize: 12 }}>
                {error.digest ? `错误标识：${error.digest}` : "错误已被全局边界捕获"}
              </span>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
