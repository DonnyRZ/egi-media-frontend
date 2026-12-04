import sanitizeHtml from "sanitize-html";

/** Apply the same content policy during server rendering and client navigation. */
export function sanitizeEditorialHtml(content: string): string {
  return sanitizeHtml(content, {
    allowedTags: [
      "h1", "h2", "h3", "h4", "h5", "h6", "p", "br", "hr",
      "strong", "b", "em", "i", "u", "s", "strike", "sub", "sup",
      "blockquote", "ul", "ol", "li", "pre", "code", "a", "img",
      "figure", "figcaption", "div", "span", "table", "caption",
      "thead", "tbody", "tfoot", "tr", "th", "td",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      ol: ["start", "type"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attributes) => ({
        tagName,
        attribs: attributes.target === "_blank"
          ? { ...attributes, rel: "noopener noreferrer" }
          : attributes,
      }),
    },
  });
}
