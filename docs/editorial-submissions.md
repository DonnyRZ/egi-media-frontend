# Pengajuan Redaksi

The lead-only `/cms/pengajuan` page lists article, video and curation submissions.
The initial list spans the available width. No detail panel is mounted until an
explicit row selection or valid notification deep link. Closing detail restores
the full list. Empty queues, filtered results, loading, failure, revision and
completed requests have separate states. Penulis sees the locked navigation and
an explanatory access page without mounting protected data loaders.

Penulis uses **Ajukan perubahan** in Kurasi, reviews a confirmation dialog and
sends an optional note. The existing iframe stays mounted while positions change.
Only the contents of fixed page slots move. A private writer draft never changes
the live selection. Both lead roles receive notifications and can request revision
or approve and publish the reviewed snapshot. Submitted curation has a before/after
comparison and a read-only page preview. Articles retain the translation workflow.

One CMS notification bell contains Redaksi and Penerjemahan tabs, retaining
translation status/retry controls. Reviewer links target the selected submission.

Super Admin's add/edit user dialogs use the shared raster eye icon to reveal only
the password currently being typed. Edit includes email and an optional new
password; blank leaves the existing password unchanged. Stored passwords are
never fetched or displayed.

ImageGen mockups are recorded in the implementation workspace under
`output/cms-editorial-requests-20261207`. The approved no-selection reference is
`no-selection-v2-mockup.png`; the earlier placeholder-panel version was rejected.
