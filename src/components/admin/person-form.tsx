import Image from "next/image";
import { ActionForm } from "./action-form";
import { SubmitButton } from "./submit-button";
import { Card, Field, Input, Select, Textarea } from "./ui";
import { savePerson } from "@/lib/admin/actions";
import { storageUrl } from "@/lib/supabase/config";

export type PersonDefaults = {
  id?: string;
  name?: string;
  slug?: string;
  honorific?: string | null;
  alias?: string | null;
  bio?: string | null;
  graduation_set?: string | null;
  photo_path?: string | null;
  is_published?: boolean;
  photo_consent?: boolean;
  private?: { matric_no: string | null; phone: string | null; email: string | null; notes: string | null } | null;
};

const HONORIFICS = ["Comr.", "Rt. Hon. Comr.", "Hon.", "Mr.", "Miss", "Mrs.", "Dr."];

export function PersonForm({ person = {} }: { person?: PersonDefaults }) {
  const photo = storageUrl("portraits", person.photo_path);
  return (
    <ActionForm action={savePerson} className="space-y-6">
      {person.id && <input type="hidden" name="id" value={person.id} />}

      <Card title="Public profile">
        <div className="grid gap-5 md:grid-cols-[1fr_2fr]">
          <Field label="Title" htmlFor="honorific">
            <Select id="honorific" name="honorific" defaultValue={person.honorific ?? "Comr."}>
              <option value="">None</option>
              {HONORIFICS.map((h) => (
                <option key={h}>{h}</option>
              ))}
            </Select>
          </Field>
          <Field label="Full name" htmlFor="name" hint="Surname first, as used in the department, e.g. Oluwole Shalom Oluwatosin.">
            <Input id="name" name="name" defaultValue={person.name} required />
          </Field>
          <Field label="Popular name" htmlFor="alias" hint="Optional, e.g. AQG or Pipi.">
            <Input id="alias" name="alias" defaultValue={person.alias ?? ""} />
          </Field>
          <Field label="Set / class" htmlFor="graduation_set" hint="Optional, e.g. Class of 2026.">
            <Input id="graduation_set" name="graduation_set" defaultValue={person.graduation_set ?? ""} />
          </Field>
          <div className="md:col-span-2">
            <Field label="Bio" htmlFor="bio" hint="Shown on their profile page. The Editorial Board reviews these.">
              <Textarea id="bio" name="bio" rows={6} defaultValue={person.bio ?? ""} />
            </Field>
          </div>
          {person.id && (
            <div className="md:col-span-2">
              <Field label="Web address" htmlFor="slug" hint="The end of their profile link: /people/…. Change with care: old links will stop working.">
                <Input id="slug" name="slug" defaultValue={person.slug} pattern="[a-z0-9-]+" />
              </Field>
            </div>
          )}
        </div>
      </Card>

      <Card title="Photo">
        <div className="flex flex-wrap items-start gap-5">
          {photo ? (
            <Image src={photo} alt="" width={120} height={150} className="h-[150px] w-[120px] rounded-xl object-cover object-top" />
          ) : (
            <div className="flex h-[150px] w-[120px] items-center justify-center rounded-xl bg-surface-muted text-xs text-ink-muted">No photo</div>
          )}
          <div className="min-w-0 flex-1 space-y-4">
            <Field label={photo ? "Replace photo" : "Upload photo"} htmlFor="photo" hint="Portrait, face clearly visible, up to 8 MB.">
              <Input id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" />
            </Field>
            <label className="flex items-start gap-2.5 text-sm">
              <input type="checkbox" name="photo_consent" defaultChecked={person.photo_consent} className="mt-0.5 size-4 accent-crimson" />
              <span>This person agreed to have their photo shown on the public site.</span>
            </label>
          </div>
        </div>
      </Card>

      <Card title="Private details">
        <p className="mb-5 text-sm text-ink-muted">Visible to admins only. Never shown on the public site.</p>
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Matric number" htmlFor="matric_no">
            <Input id="matric_no" name="matric_no" defaultValue={person.private?.matric_no ?? ""} />
          </Field>
          <Field label="Phone" htmlFor="phone">
            <Input id="phone" name="phone" type="tel" defaultValue={person.private?.phone ?? ""} />
          </Field>
          <Field label="Email" htmlFor="email">
            <Input id="email" name="email" type="email" defaultValue={person.private?.email ?? ""} />
          </Field>
          <div className="md:col-span-3">
            <Field label="Notes" htmlFor="notes">
              <Textarea id="notes" name="notes" rows={3} defaultValue={person.private?.notes ?? ""} />
            </Field>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
        <label className="flex items-center gap-2.5 text-sm font-semibold">
          <input type="checkbox" name="is_published" defaultChecked={person.is_published} className="size-4 accent-crimson" />
          Show on the public site
        </label>
        <SubmitButton>{person.id ? "Save changes" : "Create record"}</SubmitButton>
      </div>
    </ActionForm>
  );
}
