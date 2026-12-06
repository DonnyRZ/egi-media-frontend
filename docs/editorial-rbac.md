# CMS role-aware navigation

All sidebar destinations remain visible and clickable for every CMS role. Restricted destinations render `AccessDenied` inside the common shell, including the current role, required role, and recovery navigation. Protected page children do not mount until the live session is verified. API authorization remains authoritative.

`constants/rbac.ts` defines page access. `usePermissions` provides action capabilities. `QueryProvider` cancels and clears cached queries when the authenticated identity or role changes, preventing one login from reusing another user's private results. Role checks are refreshed on page navigation and browser focus.

Article and video review panels display the current content version, revision notes and lead approval actions. Writers publish only their own approved, unchanged version. New user accounts default to Penulis; Super Admin can select all three CMS roles. Reuse the existing raster icon/button system and original EGI Media logo.

The access-denied illustration was generated with the built-in ImageGen tool and saved at `public/images/cms/access-denied.png`. The new permission state preserves the existing light CMS surfaces and navy sidebar. Existing public page structures and advertisement dimensions are unchanged.

Validation: frontend unit tests, TypeScript, lint, production build, and browser flows for all three roles. Backend approval/ownership rules and database migration order are documented in the backend repository's `docs/editorial-rbac.md`.
