import type { ReactNode } from "react";

type StateBoundaryProps = {
  actions?: ReactNode;
  children: ReactNode;
  icon: ReactNode;
  kicker: string;
  meta?: ReactNode;
  title: string;
};

export function StateBoundary({ actions, children, icon, kicker, meta, title }: StateBoundaryProps) {
  return (
    <section className="state-boundary surface-card">
      <span className="state-boundary-icon">{icon}</span>
      <p className="section-kicker">{kicker}</p>
      <h1>{title}</h1>
      <p>{children}</p>
      {actions || meta ? (
        <div className="state-boundary-actions">
          {actions}
          {meta ? <span>{meta}</span> : null}
        </div>
      ) : null}
    </section>
  );
}
