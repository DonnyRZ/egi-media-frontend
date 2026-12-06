# Loading states and active topic choices

Loading UI shares `LoadingIndicator` and `ActivitySpinner`. Page/list requests use shimmer placeholders; indeterminate work uses an activity ring; file transfer percentages come from upload progress events. Preparing, retrying and server-save phases stay indeterminate. Reduced-motion users retain a static, labeled loading state. Busy buttons remain labeled, disabled and expose `aria-busy`.

The audit covers CMS session/access checks, lists, curation documents/library/preview, media/profile settings, video catalogs/collections, article choice fields, translation activity, approvals, upload preparation/transfers, public authentication/profile actions, subscriptions, save/share actions and contributor forms. Existing public content skeletons remain in place. Waiting for editorial approval is a workflow status, not an active loading request.

Every actual topic dropdown uses the saved `navigation_active` flag: the article editor (create and edit), the reusable topic-option hook, and both media carousel topic selectors. Topic data is read across all API pages. Article choices are also scoped to the selected media; changing media clears the previous topic. Media carousel options reflect pending activation checkbox edits immediately. The configuration checkbox table still lists inactive topics so administrators can reactivate them.

Previously assigned inactive topics remain historical article data until deliberately changed. They are excluded from new dropdown choices. Backend transactions reject new inactive or cross-media assignments and preserve the previous article and relationship on failure.

ImageGen was used for the loading-state mockup; the live application uses animated HTML/CSS controls, rather than a screenshot as the UI. The approved logo, raster icon assets and public page structures are unchanged.
