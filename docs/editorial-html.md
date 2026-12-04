# Editorial HTML rendering

`ArticleBody` sanitizes HTML before inserting it into the page, using the same policy on the server and during client navigation. Article, contributor-column and reading-preview components share this renderer. Legacy plain text remains escaped by React.

The policy preserves headings, emphasis, paragraphs, lists, quotes, dividers, code, figures, images and tables. It removes executable elements, event handlers, inline styling and unsafe URL protocols. Links opening another tab receive `noopener noreferrer`. CMS previews retain their sandbox and restrictive content security policy.

Source content is not rewritten in storage. This protects existing HTML as well as newly authored content. No backend change or migration is needed. Run `node --test tests/editorial-html.test.cjs` for malformed/encoded attack inputs and formatting preservation; the isolated QA browser scenario also checks a real published article and its CMS preview.
