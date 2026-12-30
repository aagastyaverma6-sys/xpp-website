# Liquid Glass (vendored)

- **Version:** 1.0.1
- **Upstream:** https://github.com/gentpan/liquidglass (https://liquidglass.dev)
- **License:** MIT — see `LICENSE`

`components.min.js` is the single self-contained ES module bundle (engine +
custom elements). It is served locally instead of from the upstream CDN so the
site keeps working offline, in preview sandboxes and behind strict CSPs.

To upgrade: download
`https://liquidglass.dev/lib/components.min.js` over this file and update the
`?v=` query in the page `<script>` tags.
