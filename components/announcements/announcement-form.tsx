import { createAnnouncementAction } from "@/app/actions/announcements";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Textarea } from "@/components/ui/textarea";
import type { ClassOption } from "@/lib/types";
import { getClassLabel } from "@/lib/services/shared";

interface AnnouncementFormProps {
  classes: ClassOption[];
}

export function AnnouncementForm({ classes }: AnnouncementFormProps) {
  return (
    <Card className="rounded-[32px]">
      <div className="mb-5">
        <CardTitle>Post announcement</CardTitle>
        <CardDescription className="mt-2">
          Publish school-wide notices or target a single class with tenant-scoped realtime updates.
        </CardDescription>
      </div>

      <form action={createAnnouncementAction} className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Title</label>
          <Input name="title" placeholder="Tomorrow's parent orientation" required />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Visibility</label>
            <Select defaultValue="school" name="scope">
              <option value="school">School-wide</option>
              <option value="students">Students only</option>
              <option value="teachers">Teachers only</option>
              <option value="admins">Admins only</option>
              <option value="class">Specific class</option>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Target class</label>
            <Select defaultValue="" name="target_class_id">
              <option value="">Not class-specific</option>
              {classes.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>
                  {getClassLabel(classroom)}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Message</label>
          <Textarea
            name="body"
            placeholder="Share logistics, exam notices, or school updates here."
            required
          />
        </div>
        <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
          <input name="pinned" type="checkbox" />
          Pin to the top of the feed
        </label>
        <SubmitButton size="lg">Publish announcement</SubmitButton>
      </form>
    </Card>
  );
}
