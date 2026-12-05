# Fixed advertisement positions

`src/shared/contracts/ad-profiles.json`, synchronized from the backend before build, defines the current dimensions and labels.

| API placement | CMS label | Image | Scope |
| --- | --- | --- | --- |
| LEADERBOARD | Atas header | 1983×264 | Homepage and media |
| HERO_BELOW | Pembuka editorial | 1920×1080 | Homepage and media |
| IN_FEED | Berita Terbaru | 1080×1440 | Homepage |
| LATEST_VIDEOS | Video Terbaru | 1080×1620 | Homepage |
| MEDIA_VIRAL | Perkembangan Terbaru — bawah Viral | 1920×1080 | Media |

The page selector chooses the homepage or one enabled media. Four rows appear for the homepage and three for each media. Retained category IN_FEED and legacy Sidebar campaigns are not offered as native positions. Campaigns are independent by scope/category. Editing an advertisement does not rearrange sections of the existing public page.

The side panel edits campaign name, target URL, original image and active state, with desktop/mobile previews using the public `AdMedia` component. Image containment and intrinsic dimensions preserve the whole creative. Existing legacy material stays editable without re-upload; replacements use the current profile. Earlier square-content and 970×250 examples are historical.

Ad uploads preserve original bytes, up to 5 MiB. Browser validation checks the supported format, decodability and ratio within 0.5% relative tolerance. Backend validation decodes the image before storage and returns dimensions plus a signed receipt. A changed image requires that receipt when saving. Reuse is offered only when another available creative has a compatible ratio and valid receipt; the two homepage portrait slots have different ratios.

Homepage reservations remain when inactive, empty or unavailable. Media slots follow the native section visibility: the opening slot needs a lead, and the Viral sidebar belongs to the latest-content section. An inactive media slot does not render its creative. CMS previews do not change these public rules.

Slot refresh remains every 60 seconds in an active tab and on focus/reconnect. Impressions require a loaded image, at least 50% visibility for a continuous second, and an active tab. Placeholders do not count. Scope is part of the query key; saving invalidates CMS and public ad queries. Normal article image optimization remains separate.

Local browser verification uses synthetic QA images for all five profiles, checks untouched bytes and scoped placement, and restores campaign snapshots and counters afterward. No production campaign is seeded by these tests.
