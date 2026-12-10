# @dsbunny/app
Base classes for building digital signage apps.

## `.dsapp` manifests
An app archive is a ZIP file with a root-level `manifest.json` and the app's
assets. `AppManifestSchema` validates the JSON manifest contract, and
`AppManifestJsonSchema` exposes its JSON Schema representation.

The base manifest supplies app metadata and entry-point paths; the packer
populates `files` with SHA-256 checksums and byte sizes:

```sh
npx dsapp-pack ./app-source --manifest ./manifest.json --output ./app.dsapp
npx dsapp-pack --validate ./app.dsapp
```

The packer skips a root-level `manifest.json` in the source directory, because
the archive manifest is generated from the supplied base manifest.

## App configuration UI

An app declares its configuration as a JSON Schema in `manifest.config.schema`, usually generated from a Zod schema with `z.toJSONSchema(schema, { target: 'draft-2020-12' })`. Players (web, WebGL, Luna) can render a labelled, validated dialog from that schema, so the app does not need to ship any UI.

Standard keywords supply labels and validation (`title`, `description`, `default`, `minimum`, `maxLength`, `pattern`, `required`, ...). The optional `x-ui` annotation (`ui()` helper, type `ConfigUi`) refines presentation: `widget`, `placeholder`, `help`, `order`, `unit`, `labels`, `rows`, `step`, `addLabel`.

| Data type | JSON Schema | Zod | Default widget |
| --- | --- | --- | --- |
| string | `type: string` | `z.string()` | text (`textarea`, `password` widgets) |
| URL | `format: uri` | `z.url()` | URL input |
| date / time / date-time | `format: date`, `time`, `date-time` | `z.iso.date()`, `z.iso.time()`, `z.iso.datetime()` | pickers |
| duration | `format: duration` | `z.iso.duration()` | ISO-8601 text, e.g. `PT1H30M` |
| interval | `format: interval` | `configInterval()` | ISO-8601 text, e.g. `2025-01-01T00:00:00Z/P1D` |
| number / integer | `type: number\|integer` | `z.number()` | number input (`range` widget for a slider) |
| boolean | `type: boolean` | `z.boolean()` | checkbox |
| choice | `enum`, or `oneOf` of `{ const, title }` | `z.enum()` | drop-down (`radio` widget for radios) |
| multiple choice | `array` of enum, `uniqueItems` | `z.array(z.enum())` + `ui({ widget: 'checkboxes' })` | checkboxes |
| list | `type: array` | `z.array()` | add/remove rows |
| group | `type: object` | `z.object()` | fieldset |

`interval` is not an Ajv built-in; validators must register `configFormats` (`ajv.addFormat(name, fn)`).

Choosing the UI (`resolveConfigUi()`):

1. If the manifest has `config.ui` (or the legacy top-level `showModal`), it names a bundle exporting `showModal`, and the player uses the app-provided UI.
2. Otherwise, if `config.schema` is present, the player shows the generated dialog (`showConfigDialog()` / `createConfigForm()`).
3. Otherwise the app has no configuration.

## Dependency Installation
With NodeJS package manager of choice.
```
npm i
```

## Building
With NodeJS build system of choice.
```
npm run build
```
