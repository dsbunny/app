type Schema = Record<string, any>;
export interface ConfigDialogOptions {
    title?: string;
    description?: string;
    validate?: (value: any) => string | null;
}
export interface ConfigForm {
    element: HTMLFormElement;
    getValue(): any;
}
export declare function createConfigForm(schema: Schema, initial?: unknown): ConfigForm;
export declare function showConfigDialog(schema: Schema, initial: unknown, options?: ConfigDialogOptions): Promise<any>;
export declare function createConfigSummary(schema: Schema, value?: unknown): HTMLElement;
export declare function hideConfigPopover(): void;
export declare function showConfigPopover(anchor: HTMLElement, content: Node | string): void;
export {};
