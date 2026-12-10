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
