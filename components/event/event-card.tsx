import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3, UsersRound } from "lucide-react";
import { ProbabilityBar, TrendLine } from "@/components/ui/probability-visuals";
import { getEventStatusLabel } from "@/lib/event-status";
import { formatProbability, getCommunityProbability } from "@/lib/community-probability";
import type { FutureEvent } from "@/lib/types";

export function EventCard({ event, dense = false }: { event: FutureEvent; dense?: boolean }) {
  const yesProbability = getCommunityProbability(event);
  const noProbability = 100 - yesProbability;

  return (
    <article className={dense ? "event-card event-card-dense" : "event-card"}>
      <div className="event-card-image">
        <Image
          alt={event.imageAlt}
          fill
          unoptimized
          sizes={dense ? "(max-width: 700px) 96px, 128px" : "(max-width: 700px) 100vw, 33vw"}
          src={event.imageUrl}
        />
        <span className="event-category">{event.categoryLabel}</span>
      </div>
      <div className="event-card-content">
        <div className="event-card-copy">
          <Link href={`/events/${event.id}`}>
            <h3>{event.title}</h3>
          </Link>
          <p>{event.description}</p>
        </div>
        <div className="event-card-meta">
          <span>
            <Clock3 size={14} />
            截止 {event.closeTime}
          </span>
          <span>
            <UsersRound size={14} />
            {event.participantCount.toLocaleString()} 人参与
          </span>
          <span className={`status-chip status-${event.status}`}>{getEventStatusLabel(event.status)}</span>
        </div>
        <div className="event-card-signal">
          <div className="probability-summary">
            <div>
              <span>社区概率</span>
              <strong className="yes-value">Yes {formatProbability(yesProbability)}%</strong>
            </div>
            <div className="no-summary">
              <span>No</span>
              <strong>{formatProbability(noProbability)}%</strong>
            </div>
          </div>
          <ProbabilityBar yesProbability={yesProbability} />
        </div>
        <div className="event-card-footer">
          <span className="trend-label">近期开启新讨论</span>
          <TrendLine values={event.trend} />
          <Link className="detail-link" href={`/events/${event.id}`}>
            查看事件
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
