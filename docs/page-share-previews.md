# Public landing-page share previews

Home, category and topic metadata is resolved independently for Indonesian,
English and Uzbek. Titles/descriptions use the page data, canonical URLs retain
that locale, and both Open Graph and Twitter reference the generated screenshot.
Existing article metadata remains unchanged.

## Capture and delivery

The worker renders the real public page at1200px width and captures its top700px.
It waits for the opening content, fonts and visible images. Top advertising
banners and opening ad slots are excluded from the screenshot to focus the crop
on navigation, the page heading and hero. The production DOM/content is not
changed. It uses a fresh unauthenticated browser context and blocks mutations.
There are no generated replacement logos, invented layouts or generated news
photographs. Screenshots reflect the guest page and its selected locale.

Public category/topic catalogues enumerate all targets in each locale, including
valid empty-topic pages. Identical rendered openings reuse their previous image
for up to24hours. Each successfully captured image is saved before an atomic
manifest update. Failed captures keep the last good image. The worker never runs
inside the HTTP image request; the image route only reads cached JPEG bytes.
Versioned screenshot filenames and ETags isolate languages and let old shared
URLs continue to fetch their old images. Images are public read-only assets.

## VPS installation

Deploy the exact pushed main source. Preserve existing .env, backend, accounts,
uploads and databases. The runtime uses a pinned Playwright Core/browser pair
under /opt/egi-media/runtimes/share-preview-v1. A dedicated unprivileged
`egi-share-preview` user writes /var/lib/egi-media-share-previews. It has no
access to application secrets. HTTP serving needs read access only.

Install the two units in ops/share-previews and the corresponding public-only
environment file. Add frontend.conf as a frontend service drop-in. Build and run
Next with SHARE_PREVIEW_DIR set to the same cache. Bootstrap the complete cache
before enabling the new metadata. Copy the checked-in worker scripts to
/opt/egi-media/share-preview-worker, preserving the share-previews subdirectory.
The timer refreshes five minutes after each run finishes; frontend metadata
revalidates on the existing one-minute ISR interval. WhatsApp can independently
cache previously shared previews, so app-side verification never substitutes for
checking a newly pasted link in the actual client.

A background run holds a process lock; dead-process locks are recoverable.
Failures are recorded in last-run.json and signalled by a nonzero exit. Five
consecutive target failures stop the run. The application continues serving its
last successful screenshots. Monitor the timer, service result, image responses
and cache freshness. No Docker application image is built by this feature.

## Validation

Run tests/page-share-preview.test.cjs plus the frontend suite, lint, types and
production build. Before cutover, check every catalogue target with WhatsApp and
Facebook crawler user agents: localized title/description, correct canonical,
image in the response head, publicly accessible JPEG, expected dimensions and
conditional caching. Inspect representative actual screenshot files for every
language and page kind. After deployment repeat against the public origin.

## WhatsApp crawler delivery

WhatsApp, facebookexternalhit, Facebot and meta-externalagent requests for the three landing page kinds are rewritten internally to a small buffered HTML response. It reuses the same localized metadata resolver and screenshot cache as the normal page. Open Graph tags come first, followed by plain title/description/canonical content; there is no React hydration payload or client-side dependency. Article routes, CMS routes and ordinary browser rendering retain their normal handlers. Responses vary by user agent and are not stored by intermediary caches. A missing screenshot returns a retryable503 instead of a misleading image-free success.

Install crawler-nginx.conf inside the canonical HTTPS server and validate nginx before reloading. It disables gzip for only the supported preview agents. The response also uses no-transform and an explicit UTF-8 Content-Length. Verify with Accept-Encoding:gzip,deflate,br, the actual observed WhatsApp/2.23.20.0 agent, new query URLs, and the ordinary browser agent. HTTP checks remain distinct from an actual unsent WhatsApp composer preview. Old sent message cards are not rewritten by deploying new site metadata.

Behind the production HTTPS proxy, normalize only loopback rewrite destinations to the HTTP protocol actually used by the Next listener. Do not downgrade public HTTPS destinations. Candidate checks must send X-Forwarded-Proto:https and the public Host/Forwarded-Host headers. Run the candidate with the production ProtectSystem rules. Install isr-cache.conf and create the runtime-owned .next/server/route-cache directory before restarting Next so public-page ISR updates can be written under the existing restricted service.
