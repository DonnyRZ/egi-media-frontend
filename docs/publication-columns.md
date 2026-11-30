# Columns within EGI publications

Columns are signed opinions and analysis belonging to one originating media.
The public entry point is `/[locale]/categories/[media]/kolom`, with a lead,
two supporting opinions, a chronological grid and a contributor invitation.
Author, sort, page and locale remain in scoped requests/query keys. Empty media
show an invitation, never articles borrowed from another media.

The publication toolbar has a generated pen icon plus localized text before
search. It has no hamburger menu. Compact layouts expose topics in a horizontal
rail and retain direct access to language selection. The homepage no longer
links to an aggregate Columns feed; `/kolom` is a legacy publication directory.
Existing `/kolom/[slug]` links resolve the originating media and move to the scoped
detail route. Public recommendations and author links retain media scope.

Write, personal list and edit routes also exist beneath each media's `/kolom`.
The originating media is carried into submission and the CMS requires it.
Writing/review permissions, comments, saving, sharing and existing column data
remain supported. Safe local login return paths preserve the writing destination.

The icon was generated with ImageGen and exported as a transparent 96px PNG at
`public/images/icons/kolom-v1.png`; CSS masks apply the publication accent while
HTML provides accessible ID/EN/UZ labels. The desktop/mobile ImageGen mockup and
local screenshot evidence are in the workspace's `output/kolom-redesign` folder.
The ten-opinion visual fixture is loopback-only, outside application source and
does not write to a database. It is not included in production archives.
