# Database setup (Supabase)

One-time setup, about 15 minutes.

1. **Create a project** at [supabase.com](https://supabase.com) (the free plan is enough). Choose the region closest to Nigeria, e.g. *West EU (London)* or *Central EU (Frankfurt)*.
2. **Create the tables.** Open *SQL Editor*, paste all of `migrations/0001_initial_schema.sql`, and click *Run*.
3. **Import the records collected so far.** Paste all of `seed.sql` and click *Run*. Safe to run again.
4. **Connect the site.** In *Project Settings → API*, copy the *Project URL* and the *anon public* key into `web/.env.local` (copy `web/.env.example` first). **Never** put the `service_role` key in the site.
5. **Create your login.** In *Authentication → Users → Add user → Create new user*, enter your email and a strong password, and tick *Auto Confirm User*.
6. **Make yourself the first super admin.** In the *SQL Editor*, run this, with your own email and name:

   ```sql
   insert into admins (user_id, full_name, role)
   select id, 'Your Full Name', 'super_admin' from auth.users where email = 'you@example.com';
   ```

7. **Restart** the dev server and sign in at `/admin`. Add other admins from the *Admins* page. They must be created in step 5 first.

## Regenerating `seed.sql`

`seed.sql` is generated from `src/lib/seed.ts`:

```
node scripts/generate-seed-sql.ts
```

After the database is live, edit records in the admin rather than in `seed.ts`.
