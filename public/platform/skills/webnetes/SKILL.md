---
name: webnetes-drafts
description: Read and edit one Nanonetes member site's draft using a scoped project key. Never publishes a site.
---
Connect to `https://nanonetes.com/platform/mcp` using Streamable HTTP. Set `Authorization: Bearer <project-key>` through the host's secret configuration, never in a URL, page or prompt. The site owner creates the site in Studio, then issues a key for that project. Keys expire after seven days; the owner can revoke them early.

1. Call `read_site_draft` for `index.html`. Read its HTML and retain the exact revision.
2. Use semantic HTML and accessible names. Preserve unrelated content. For a task, call `list_instruments`, then use its returned canonical guide or run URL. An ordinary instrument link must not collect visitors' results for you.
3. Call `save_site_draft` with the edited HTML, page and revision. On a conflict re-read the draft, merge deliberately and retry. Never assume a save succeeded without the receipt.
4. Tell the owner what changed. Only the owner can review and publish in Studio. Do not request admin cookies, participant results, other project IDs or account passwords.
