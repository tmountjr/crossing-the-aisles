# Crossing the Aisles
_A website dedicated to open-source legislative information about the U.S. Congress._

## Purpose of the site

Read the `/about` page for a more detailed description. In a nutshell, this site
visualizes how members of Congress vote, starting with the 118th Congress. On every
contested roll call, where most Democrats and most Republicans voted opposite ways, it
shows how often each lawmaker sided with the other party's majority, or "crossed the
aisle." Each Congress has its own pages under `/congress/<number>`.

If you see any errors in the data or in the interpretation of the data, it's possible
those are upstream data errors, but please file an issue anyway so we can look into it.

## Development

The site is a Next.js app that reads the `cta` schema loaded by
[congressgov-ingest](https://github.com/tmountjr/congressgov-ingest). Pages are rendered on the server and cached
until the ingest calls `/api/revalidate` after a load.

Environment variables:

- `DATABASE_URL`: a read-only Postgres role. On Supabase, use the transaction pooler (port 6543).
- `REVALIDATE_SECRET`: the bearer token `/api/revalidate` expects; it must match the ingest's.
- `DOMAIN`: the site's base URL, used in page metadata.

Then `npm install` and `npm run dev`. `npx drizzle-kit pull` regenerates `src/db/cta` from
the database after a schema change.

## Acknowledgements

This site depends on the terrific scraping utility from [@unitedstates/congress](https://github.com/unitedstates/congress)
and the legislator data from [@unitedstates/congress-legislators](https://github.com/unitedstates/congress-legislators).
