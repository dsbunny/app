#!/usr/bin/env node
import { type AppManifest } from "../app-manifest.js";
export declare function packApp(sourceDir: string, baseManifestPath: string, outputPath: string): Promise<void>;
export interface ArchiveValidationLimits {
    maxFiles?: number;
    maxUncompressedBytes?: number;
}
export declare function validateArchive(data: Uint8Array, limits?: ArchiveValidationLimits): AppManifest;
