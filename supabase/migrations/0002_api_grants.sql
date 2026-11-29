-- Newer Supabase projects don't expose new tables to the API automatically.
-- These grants let the site reach the tables at all; row-level security (0001) still decides
-- exactly which rows each visitor or admin may read or change.

grant usage on schema public to anon, authenticated;

-- Public visitors: read only (policies limit them to published records).
grant select on sessions, people, positions, tenures, recognitions, milestones, milestone_people, documents to anon;

-- Signed-in users: read and write (policies limit this to admins; others get nothing).
grant select, insert, update, delete on
  sessions, people, people_private, positions, tenures, recognitions, milestones, milestone_people, documents, admins
  to authenticated;
grant select on audit_log to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Helper functions used by the admin.
grant execute on function is_admin(), is_super_admin() to anon, authenticated;
grant execute on function add_admin_by_email(text, text, admin_role), list_admins(),
  swear_in_current_council(date), set_current_session(uuid) to authenticated;
