# Inventory Console shell messages

`frontend.yaml` supplies the English text for Inventory's Console navigation,
service tiles, and search. `translation-template.json` is its generated English
catalog for translators. This catalog is separate from the React application
catalog, `src/i18n/messages/en.json`.

After editing visible copy in `deploy/frontend.yaml`, build the
[`i18n-pipeline` CLI](https://github.com/RedHatInsights/i18n-tooling) and run from
the Inventory repository root:

```sh
node "$I18N_PIPELINE_CLI" feo extract \
  --template deploy/frontend.yaml \
  --output deploy/locales/translation-template.json
```

Set `I18N_PIPELINE_CLI` to the built `packages/i18n-pipeline/dist/cli.js` path.
Use `--check` on the same command to verify the catalog without writing it.
The Console shell resolves these messages separately, so the Inventory app's
`?i18nDebug=1` markers do not cover them. When translations are delivered,
use `feo inline` to populate `spec.locales` for each target locale.
