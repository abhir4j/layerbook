# Running your own Layerbook

Use a dedicated Supabase project. You need a publishable key and the project URL. Keep account passwords, database passwords and secret or service-role keys out of this repository and the browser.

## Database and owner access

1. In the Supabase SQL Editor, run [the schema](./supabase/migrations/20261229000100_layerbook.sql) once. It creates private tables, limited API functions and a private Storage bucket called `layerbook`. If a bucket by that name already exists, review it before proceeding.
2. Run [the optional public seed](./supabase/seed.sql) to load the eight original entries. This step keeps existing edits. For a completely empty library, skip the seed.
3. In **Authentication → Users**, create your own user with an email and password and confirm the email. Copy that user's UUID. Public registration can be disabled.
4. As the project administrator, replace the placeholder in the following SQL and execute it in the SQL Editor. Only use the UUID of your own confirmed account.

```sql
insert into layerbook_private.owners (user_id)
values ('YOUR_CONFIRMED_USER_UUID'::uuid)
on conflict do nothing;
```

Only listed, email-confirmed users can manage content. For password recovery use Supabase Authentication. The database admin can revoke publishing rights by removing that user's row in `layerbook_private.owners`.

## Local settings

Copy [the example file](./.env.example) to `.env.local` and set these values from the project’s Connect dialog.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Restart the dev server and sign in at [the local studio](http://localhost:3000/studio). If the two settings are missing, a local clone displays samples. An incomplete configuration or database outage fails closed.

## Deployment and cutover

Import the GitHub repository into Vercel as a Next.js project. Set the same two variables for production and redeploy. Use a separate Supabase project for preview data if needed. Never put production secrets in preview branches.

To keep an original ChatGPT Sites library available before cutover, set only `LAYERBOOK_SOURCE_URL` to its public HTTPS origin. The Vercel app reads its public catalog without forwarding credentials. Studio edits still happen at the original site. Both Supabase variables take precedence after a fresh build. Remove the source setting after verification.

Before switching, reconcile any edits made since the seed was created. Copy private items and their files separately while signed in as the owner. Keep them out of source control. Local bookmarks and progress belong to the browser origin and do not move automatically between domains.

Verify the deployment with a signed-out window and a separate owner session. Create a draft with a small attachment and check that the public catalog excludes it. Publish it, open the download, then archive it and verify it disappears. A previously issued file URL can remain valid for up to 120 seconds. Retain the previous site until content and permissions are verified.

## Maintenance

The public seed is generated from [lib/initial.ts](./lib/initial.ts). Run `npm run seed` after changing the public examples, then run `npm test`. Never store private lessons here. Database content and uploaded objects need separate backups. Archiving or detaching a file keeps its stored object. Review outstanding references before permanently removing files in Storage.
