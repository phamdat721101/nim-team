# Publication plan: OverGuild and Substack

**Publication update:** [OverGuild article is live](https://www.overguild.com/blog/xrpl-builder-tools-escrow-lending), verified from the production page and deployment. Substack remains pending account authentication (Arc Keychain permission or a signed-in Chrome session). Earlier preparation notes below describe the package before publication.

## Reviewable package and status

The guide, standalone page, examples, cover and two channel-specific drafts are complete. The exact SDK example passed a public MCP roundtrip; 17 local example/result checks passed. The OverGuild article was staged only in an isolated copy of repository commit `99f6e2f25bc6826e4d6c41efb1014f0b35e71b62`; its Vite production build passed. No article has been uploaded or published. Live blog/editor visual checks remain unverified because gstack could not start its browser.

Artifacts:

- [Standalone guide](06-shareable-guide.html): self-contained HTML, nine-section navigation, copy-code buttons and print styling. Existing ReactMarkdown/GFM dependencies rendered it; no CDN is needed.
- [OverGuild article](07-overguild-post.md) and [cover](10-cover.svg).
- [Substack draft](08-substack-post.md): shorter, self-contained newsletter with public source links. Its rendered body is also available privately as HTML for transfer.
- [Two-file OverGuild patch](../../../.nim/xrpl-builder-publishing-2026-11-10/overguild-blog.patch) and [upload ZIP](../../../.nim/xrpl-builder-publishing-2026-11-10/overguild-upload.zip).

## OverGuild: exact upload mechanism

The current repository is `/Users/phamdat/overguild/overguild_page`. `src/lib/blog.ts` eagerly imports `/src/assets/blog/*.md`, reads a small flat frontmatter format, and derives each slug from its filename. The `/blog/:slug` route looks it up through `getPostBySlug`. There is no CMS write action to perform for this source-backed blog.

The prepared patch adds only:

```text
src/assets/blog/xrpl-builder-tools-escrow-lending.md
public/blog/xrpl-builder-tools.svg
```

The post includes the existing loader's fields: title, description, date, category, author, readTime, coverImage and featured. `coverImage` points to the new SVG. The complete source article is a documentation change, not a runtime feature.

Proposed URL after an approved release:

```text
https://www.overguild.com/blog/xrpl-builder-tools-escrow-lending
```

This URL is proposed, not verified live. To stage the package in a reviewed checkout, first run `git apply --check` on the supplied patch, apply it, build, inspect the route and mobile layout, check its links and then use the repository's normal reviewed release path. The ZIP mirrors the exact target directories. No deploy token or production account is required to review either artifact.

The existing deployment configuration is a Vercel SPA rewrite to `index.html`; a successful local build does not prove a deploy or that this local repository is the production source behind the public domain. Confirm the actual repository/branch/deployment binding before releasing.

## Sharing and indexing details to resolve

Source inspection found generic site-level Open Graph tags in `index.html`, including an old `landing-page-farm.vercel.app` URL/image. `BlogPost.tsx` does not set article-specific title/canonical/Open Graph metadata. The cover renders in the article, but that alone does not ensure the correct social preview card.

Before promotion, confirm route-specific title, description, canonical URL and `og:image` in the response social crawlers receive. If a code change or prerendering is needed, treat it as a separate reviewed site improvement. This package does not change existing metadata, routing or deployment.

The current blog renderer allows raw HTML; the prepared article uses Markdown/code only and adds no scripts or embeds. The standalone HTML's small copy-button script is not inserted into the blog Markdown.

## Substack: upload analysis

No Substack publishing connector was found in this session. The publication/account was not supplied at preparation time; a text-only clarification remains optional. Do not invent a Substack URL or imply that a draft exists in a remote account.

Use the publication owner's existing editor session to create an unpublished draft. Transfer the supplied newsletter body, title and subtitle, add the supplied cover if the editor accepts SVG (otherwise export a reviewed raster image), and check headings, links, code formatting and mobile preview. The exact current editor/import controls were not verified; do not rely on an undocumented API or assume direct HTML-file import support. The HTML body can assist rich-text transfer where the editor supports it, while Markdown remains the source of truth.

Choose post visibility and whether it should send email explicitly in the editor. Preparing a web draft, publishing a web post and sending an email are distinct actions. The present request authorizes analysis and preparation; none of those remote publication actions was taken.

## Channel strategy — provisional recommendation

Use OverGuild for the complete technical reference: exact capability table, runnable example, escrow/lending architecture and dated evidence. Use Substack for the shorter argument and builder invitation. Once the OverGuild route is live and verified, replace a newsletter paragraph with a descriptive link to it.

Keep a single maintained reference article and date subsequent capability updates. Avoid full duplicate copies if the goal is a canonical technical guide. This is an editorial hypothesis, not a mandatory rule or demonstrated growth outcome. Adoption of reusable procedures requires owner approval.

## Release review

- Confirm the author, Substack publication and intended web/email audience.
- Refresh live catalog and amendments immediately before publication; these observations expire as product/network state changes.
- Check that a clean builder can reproduce the public example and that no private paths, credentials or signed payloads enter public copy.
- Verify the proposed OverGuild route, cover, article-specific metadata and direct-load behavior after release.
- Keep native escrow/lending E2E claims out until those paths are independently demonstrated.

## Changed state only

Created this research session, its publication variants, examples and page; added one XRPL topic link and rebuilt the research data bundle. Private evidence contains source/remote snapshots, live MCP/network reads, an isolated OverGuild preview, patch/ZIP, example checks, compiled dependencies, verification receipts and provisional memory learning. The actual skill, MCP and OverGuild repositories remain unchanged. No external publication, email, transaction or deployment occurred.
