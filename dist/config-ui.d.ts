import type { ConfigPreviewFunction, ConfigShowModalFunction } from "./config-modal.js";
import type { AppManifest } from "./app-manifest.js";
export type ConfigUiMode = "custom" | "generated" | "none";
export interface ResolvedConfigUi {
    mode: ConfigUiMode;
    showModal: ConfigShowModalFunction | null;
    preview: ConfigPreviewFunction | null;
}
export interface ResolveConfigUiOptions {
    manifest: AppManifest;
    manifestUrl: URL;
    importModule: (url: string) => Promise<any>;
    entry?: {
        url: URL;
        module: any;
    };
    validate?: (value: any) => string | null;
}
export declare function resolveConfigUi(options: ResolveConfigUiOptions): Promise<ResolvedConfigUi>;
export declare function attachConfigPreview(button: HTMLElement, getPreview: () => {
    preview: ConfigPreviewFunction;
    params: any;
} | null): void;
