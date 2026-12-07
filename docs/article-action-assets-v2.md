# Article action icons v2

Six independently generated transparent raster icons replace the old sprite and
handwritten outline paths for bookmark, copy link, WhatsApp, Facebook, X and
Telegram. All assets were created with the built-in `image_gen.imagegen` tool,
using `transparent_background: true`. No SVG substitute or CLI generation was used.

Project assets: `public/images/article-actions/v2/*.png`.
The generation prompt set, source paths, alpha bounds and inspection measurements
are recorded in `output/article-icons-v2/imagegen-provenance.json` in the release
workspace. A rendered contact sheet covers 20px, 40px and alternate ink colors.

`ArticleActionIcon` uses each generated PNG's alpha channel as a CSS mask. This
retains the generated silhouette while making the family a uniform `currentColor`,
including the existing saved-state color. The `outline` prop remains compatible
with existing call sites; both variants now use the new artwork. Buttons retain
their accessible labels and 44px targets, loading states and share/save behavior.

Next.js `getImageProps` supplies the optimized small raster URL for the mask.
Production therefore caches a small optimized image instead of downloading each
full resolution source. Snapshot mode intentionally uses the local original.

Prompts requested one familiar geometric navy glyph per image: a solid ribbon
bookmark with V notch; two interlocking diagonal links; the WhatsApp speech bubble
with a transparent handset; Facebook's lowercase f; the angular X mark; Telegram's
paper airplane. Every prompt required genuine alpha, crisp shapes readable at
22px, no tile/background, text, shadows, texture or 3D.
