<div align="center">
  <a href="https://layerbook-azure.vercel.app"><img src="./public/computer.svg" width="235" alt="A retro computer with a terminal prompt"></a>

# Layerbook

**An engineering library for people who learn by building.**

[Explore the library](https://layerbook-azure.vercel.app) · [Start the Node.js course](https://layerbook-azure.vercel.app/#read/node-api/) · [Creator studio](https://layerbook-azure.vercel.app/studio)

</div>

---

Build your first HTTP server, query a small bookstore, or find out why a cached timetable shows the wrong classroom. Layerbook keeps courses, short tutorials, downloadable references, and articles in one searchable place.

### Learn at your own pace

| Start here | What you’ll do |
| --- | --- |
| [Backend development with Node.js](https://layerbook-azure.vercel.app/#read/node-api/) | Build and test a small reading list API across five lessons. |
| [SQL for beginners](https://layerbook-azure.vercel.app/#read/sql/) | Filter, group and join bookstore records. |
| [Git branching, explained](https://layerbook-azure.vercel.app/#read/git/) | Take a change from branch to merge. |
| [HTTP status code cheat sheet](https://layerbook-azure.vercel.app/#read/http/) | Download a desk reference for common responses. |
| [Build a word counter in Python](https://layerbook-azure.vercel.app/#read/python/) | Rank words with the standard library. |

Press `/` to search. Browse by format, level, or topic. Save a lesson and use **My learning** to pick up where you left off. Reading is free and requires no account. Bookmarks and progress stay in the current browser on the current domain.

### Publish from the studio

1. Open [Creator studio](https://layerbook-azure.vercel.app/studio) and choose **New content**.
2. Pick a format, write the summary, and choose an illustration or upload a cover.
3. Add up to 40 lessons, arrange them, and attach videos, audio, PDFs, code archives or other resources. You can also link a YouTube video.
4. Preview each lesson. Save a draft, show a **Coming soon** listing, or publish for everyone.

Each lesson supports eight attachments of up to 40 MB each. **Archive** removes an item from the public catalog and keeps it editable. A coming-soon listing reveals its cover and summary while keeping lesson content private. Paid enrollment and checkout are outside this release.

### Run locally

Use Node.js 24 and npm.

```sh
git clone https://github.com/abhir4j/layerbook.git
cd layerbook
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). An unconfigured local clone serves eight read-only lessons. For publishing, follow the [Supabase setup guide](./SETUP.md).

### How it works

- **Next.js and TypeScript** render the catalog, reader, and editor on Vercel.
- **Supabase Auth** identifies the owner. PostgreSQL checks a private allowlist before returning drafts or accepting edits.
- **Supabase Storage** receives files directly from the editor. The bucket stays private. The reader requests short-lived download links.
- **PostgreSQL** rejects conflicting writes so an old browser tab cannot silently overwrite a newer edit.

During a migration, an optional read-through mode serves the original public catalog and links to its existing studio. Setting both Supabase variables and redeploying switches to the independent database. See [deployment and cutover](./SETUP.md#deployment-and-cutover).

### Checks

```sh
npm test
npm run typecheck
npm run build
```

Tests run the actual migration in an embedded PostgreSQL database with stand-ins for Supabase Auth and Storage tables. They cover catalog visibility, private files, non-owner writes, stale edits and reseeding.

---

Maintained by [Abhiraj Singh](https://github.com/abhir4j).
