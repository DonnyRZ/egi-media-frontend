# Production release

`https://egi-media.com` is production. The former staging hostname redirects to
production; it is not an independent deployment target. The frontend runs at
`/var/www/egi-media/cms/frontend`, loopback port 3012, under systemd
`egi-media-cms-frontend` and the app-specific Node.js 24 runtime.

The owner requires direct commits and pushes to `main` for EGI Media, without
pull requests (instruction dated 2026-11-30). Fetch first, preserve local work,
and use fast-forward updates without force-pushing. Deploy an exact pushed
`main` commit, recording its SHA and archive checksum; do not pull moving
branches on the VPS. The retired staging workflow, deploy script and polling unit templates have been
removed from this repository. Remove their installed VPS unit files and mask the
old sync service/timer names so a legacy polling deployment cannot replace main.

Build a clean candidate before stopping the live service. Preserve the production
environment, uploads, accounts, database contents, encryption keys, Redis queues
and Crawl services. Never commit credentials or run seeds/imports as part of a
code-only release. Next.js public API/site origins must be production at build
time.

Back up CMS data/configuration, retain the previous application directories and
test the candidate on a separate loopback port. Swap the prepared source only
after checks pass. Final-sync uploads while the backend is stopped, then restart
both CMS services and check public pages, CMS login, assets and Crawl health.
A code-only rollback restores the previous source directories, not an older
database over newer editorial work. Record checks and both application commit IDs.
