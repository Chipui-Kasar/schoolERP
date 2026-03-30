"use client";

import { Pin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { useAnnouncementsRealtime } from "@/hooks/use-announcements-realtime";
import type { AnnouncementRecord } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface AnnouncementFeedProps {
  initialAnnouncements: AnnouncementRecord[];
  schoolId?: string | null;
  title?: string;
}

export function AnnouncementFeed({
  initialAnnouncements,
  schoolId,
  title = "Announcements",
}: AnnouncementFeedProps) {
  useAnnouncementsRealtime(schoolId);

  return (
    <section className="glass-panel rounded-[32px] p-5">
      <div className="mb-4">
        <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
          {title}
        </h2>
        <p className="text-sm text-slate-600">
          Live school-wide communication with role-aware visibility rules.
        </p>
      </div>

      {initialAnnouncements.length ? (
        <div className="space-y-3">
          {initialAnnouncements.map((announcement) => (
            <article
              key={announcement.id}
              className="rounded-[24px] border border-[var(--border)] bg-white/70 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-slate-900">
                      {announcement.title}
                    </h3>
                    {announcement.pinned ? (
                      <Badge variant="warning">
                        <Pin className="mr-1 h-3.5 w-3.5" />
                        Pinned
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {announcement.postedBy} • {formatDate(announcement.publishAt, "dd MMM yyyy, hh:mm a")}
                  </p>
                </div>
                <Badge variant="neutral" className="capitalize">
                  {announcement.scope}
                </Badge>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-700">
                {announcement.body}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          description="Post a school-wide notice or wait for new updates to arrive in realtime."
          title="No announcements yet"
        />
      )}
    </section>
  );
}
