# Sterling Work CRM: setting it up

1. **Supabase, database.** SQL Editor: paste `supabase/migrations/0001_crm.sql` and run it once.
2. **Supabase, login.** Authentication settings: turn off new sign-ups, set the minimum password length to 12, and check that app authenticator (TOTP) is on. Set the Site URL to `https://crm.sterlingwork.co.uk`.
3. **Vercel.** Import this repository. Add `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` under Environment Variables, then deploy.
4. **Domain.** Vercel, Settings, Domains: add `crm.sterlingwork.co.uk`. Add the record it shows you in GoDaddy.
5. **Invite yourself.** Supabase, Authentication, Users: invite your email. Then run `supabase/add-member.sql` in the SQL Editor.
6. Open the invite email, choose a password and scan the QR code.

To add someone later, repeat steps 5 and 6 with their email. To remove them, delete them under Users.

Previous versions of changed or deleted records are kept for 90 days in `private.record_history`.
