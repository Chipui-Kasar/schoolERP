import { AnnouncementFeed } from "@/components/announcements/announcement-feed";
import { AnnouncementForm } from "@/components/announcements/announcement-form";
import { PageHeader } from "@/components/ui/page-header";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { canManageAnnouncements } from "@/lib/permissions";
import { getAnnouncementsForProfile } from "@/lib/services/announcements";
import { getAccessibleClasses } from "@/lib/services/shared";

export default async function AnnouncementsPage() {
  const profile = await requireAuthenticatedProfile([
    "super_admin",
    "school_admin",
    "teacher",
    "student",
  ]);
  const [announcements, classes] = await Promise.all([
    getAnnouncementsForProfile(profile, 30),
    getAccessibleClasses(profile),
  ]);

  return (
    <div className="space-y-4">
      <PageHeader
        description="Role-aware school messaging with realtime delivery powered by Supabase."
        title="Announcements"
      />

      {canManageAnnouncements(profile) ? (
        <AnnouncementForm classes={classes} />
      ) : null}

      <AnnouncementFeed
        initialAnnouncements={announcements}
        schoolId={profile.schoolId}
        title="Live announcement feed"
      />
    </div>
  );
}
