---
name: mindlink-public-research
description: Discover public Nanonetes Brain entities, runnable instruments and Memory 2 source metadata. Return evidence links, not diagnoses.
---
Use the public Streamable HTTP MCP endpoint `https://nanonetes.com/platform/mcp`. No key is needed for read-only research tools.

Start with `search_knowledge` with `collection: entity` and specific search terms. Fetch the chosen canonical ID using `get_knowledge_record` and cite its stable public record URL. Anatomical labels and aliases are not interchangeable; preserve identity and laterality. `list_instruments` returns runnable browser tasks and their guide links. Use `collection: source` to discover bibliographic records, follow the original source where permitted, and distinguish metadata from findings you actually read. A task-to-region association does not establish selective stimulation, inhibition or a clinical diagnosis. No scan upload, private database, raw book text or patient data is exposed by these tools.
