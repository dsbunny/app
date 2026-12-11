#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync, realpathSync } from "node:fs";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { strToU8, unzipSync, zipSync } from "fflate";
import { AppManifestBaseSchema, AppManifestSchema, } from "../app-manifest.js";
function usage() {
    return [
        "Usage:",
        "  dsapp-pack <source-dir> --manifest <base-manifest.json> --output <app.dsapp>",
        "  dsapp-pack --validate <app.dsapp>",
    ].join("\n");
}
function parseOptions(args) {
    if (args[0] === "--validate") {
        if (args.length !== 2) {
            throw new Error(usage());
        }
        return { validatePath: args[1] };
    }
    if (args.length !== 5 || args[1] !== "--manifest" || args[3] !== "--output") {
        throw new Error(usage());
    }
    return {
        sourceDir: args[0],
        manifestPath: args[2],
        outputPath: args[4],
    };
}
function assertArchivePath(path, isDirectory = false) {
    const parts = path.split("/");
    if (!path ||
        path.startsWith("/") ||
        path.includes("\\") ||
        path.includes("\0") ||
        /^[A-Za-z]:/.test(path) ||
        parts.some((part, index) => part === "." ||
            part === ".." ||
            (part === "" && !(isDirectory && index === parts.length - 1)))) {
        throw new Error(`Unsafe archive path: "${path}"`);
    }
}
function sha256(data) {
    return createHash("sha256").update(data).digest("hex");
}
async function collectSourceFiles(root, directory = root, files = Object.create(null), excludedPath) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const fullPath = resolve(directory, entry.name);
        if (fullPath === excludedPath) {
            continue;
        }
        const relativePath = fullPath.slice(root.length + 1).split(sep).join("/");
        assertArchivePath(relativePath, entry.isDirectory());
        if (entry.isSymbolicLink()) {
            throw new Error(`Symbolic links are not allowed in app sources: "${relativePath}"`);
        }
        if (entry.isDirectory()) {
            await collectSourceFiles(root, fullPath, files, excludedPath);
        }
        else if (entry.isFile()) {
            if (relativePath === "manifest.json") {
                continue;
            }
            files[relativePath] = await readFile(fullPath);
        }
        else {
            throw new Error(`Unsupported app source entry: "${relativePath}"`);
        }
    }
    return files;
}
async function readBaseManifest(path) {
    const rawText = new TextDecoder("utf-8", { fatal: true }).decode(await readFile(path));
    const rawValue = JSON.parse(rawText);
    if (rawValue === null || typeof rawValue !== "object" || Array.isArray(rawValue)) {
        throw new Error("Base manifest must be a JSON object");
    }
    const { files: _files, ...base } = rawValue;
    return AppManifestBaseSchema.parse(base);
}
export async function packApp(sourceDir, baseManifestPath, outputPath) {
    if (extname(outputPath) !== ".dsapp") {
        throw new Error("Output archive must use the .dsapp extension");
    }
    const sourceRoot = resolve(sourceDir);
    const archiveOutput = resolve(outputPath);
    const archiveFiles = await collectSourceFiles(sourceRoot, sourceRoot, Object.create(null), archiveOutput);
    const baseManifest = await readBaseManifest(baseManifestPath);
    const manifest = {
        ...baseManifest,
        files: Object.fromEntries(Object.entries(archiveFiles).map(([path, data]) => [
            path,
            {
                path,
                sha256: sha256(data),
                size: data.byteLength,
            },
        ])),
    };
    const validManifest = AppManifestSchema.parse(manifest);
    archiveFiles["manifest.json"] = strToU8(`${JSON.stringify(validManifest, null, 2)}\n`);
    const archive = zipSync(archiveFiles, { level: 6 });
    await validateArchive(archive);
    await writeFile(archiveOutput, archive);
}
export function validateArchive(data, limits = {}) {
    const paths = new Set();
    let uncompressedBytes = 0;
    const entries = unzipSync(data, {
        filter: (file) => {
            if (paths.has(file.name)) {
                throw new Error(`Duplicate archive entry: "${file.name}"`);
            }
            if (file.compression === 0 && file.size !== file.originalSize) {
                throw new Error(`Invalid stored entry size: "${file.name}"`);
            }
            paths.add(file.name);
            uncompressedBytes += file.originalSize;
            if (limits.maxFiles !== undefined && paths.size > limits.maxFiles) {
                throw new Error("Archive contains too many entries");
            }
            if (limits.maxUncompressedBytes !== undefined && uncompressedBytes > limits.maxUncompressedBytes) {
                throw new Error("Archive exceeds the uncompressed size limit");
            }
            return true;
        },
    });
    if (!Object.hasOwn(entries, "manifest.json")) {
        throw new Error('Archive is missing root-level "manifest.json"');
    }
    const manifestBytes = entries["manifest.json"];
    let rawManifest;
    try {
        rawManifest = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(manifestBytes));
    }
    catch (error) {
        throw new Error("Archive manifest is not valid UTF-8 JSON", { cause: error });
    }
    const parsed = AppManifestSchema.safeParse(rawManifest);
    if (!parsed.success) {
        throw new Error(`Invalid archive manifest:\n${parsed.error.message}`);
    }
    const manifest = parsed.data;
    const problems = [];
    const archiveFilePaths = new Set();
    for (const [path, content] of Object.entries(entries)) {
        const isDirectory = path.endsWith("/");
        assertArchivePath(path, isDirectory);
        if (isDirectory) {
            continue;
        }
        archiveFilePaths.add(path);
        if (path === "manifest.json") {
            continue;
        }
        if (!Object.hasOwn(manifest.files, path)) {
            problems.push(`Archive file is not listed in manifest: "${path}"`);
        }
    }
    for (const [key, file] of Object.entries(manifest.files)) {
        if (key === "manifest.json") {
            problems.push('"manifest.json" must not be listed in manifest.files');
            continue;
        }
        try {
            assertArchivePath(key);
        }
        catch (error) {
            problems.push(error instanceof Error ? error.message : String(error));
            continue;
        }
        if (file.path !== key) {
            problems.push(`Manifest file key "${key}" does not match path "${file.path}"`);
        }
        if (!Object.hasOwn(entries, key)) {
            problems.push(`Manifest file is missing from archive: "${key}"`);
            continue;
        }
        const content = entries[key];
        if (content.byteLength !== file.size) {
            problems.push(`Size mismatch for "${key}": expected ${file.size}, got ${content.byteLength}`);
        }
        const actualHash = sha256(content);
        if (actualHash !== file.sha256) {
            problems.push(`SHA-256 mismatch for "${key}": expected ${file.sha256}, got ${actualHash}`);
        }
    }
    const expectedFilePaths = new Set([...Object.keys(manifest.files), "manifest.json"]);
    for (const path of archiveFilePaths) {
        if (!expectedFilePaths.has(path)) {
            problems.push(`Unexpected archive file: "${path}"`);
        }
    }
    if (problems.length > 0) {
        throw new Error(`Archive integrity check failed:\n- ${problems.join("\n- ")}`);
    }
    return manifest;
}
async function validateArchiveFile(path) {
    const archive = await readFile(path);
    return validateArchive(archive);
}
async function main() {
    const options = parseOptions(process.argv.slice(2));
    if (options.validatePath) {
        const manifest = await validateArchiveFile(options.validatePath);
        console.log(`Valid .dsapp: ${manifest.name} ${manifest.version}`);
        return;
    }
    if (!options.sourceDir || !options.manifestPath || !options.outputPath) {
        throw new Error(usage());
    }
    await packApp(options.sourceDir, options.manifestPath, options.outputPath);
    console.log(`Created and validated ${options.outputPath}`);
}
if (process.argv[1] && existsSync(process.argv[1]) &&
    realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main().catch((error) => {
        console.error(error instanceof Error ? error.message : String(error));
        process.exitCode = 1;
    });
}
//# sourceMappingURL=index.js.map