import * as z from "zod";
export declare const CONFIG_UI_KEY = "x-ui";
export type ConfigWidget = "text" | "textarea" | "password" | "range" | "switch" | "select" | "radio" | "checkboxes" | "hidden";
export interface ConfigUi {
    widget?: ConfigWidget;
    placeholder?: string;
    help?: string;
    order?: number;
    unit?: string;
    labels?: Record<string, string>;
    rows?: number;
    step?: number;
    addLabel?: string;
}
export declare function ui(hints: ConfigUi): {
    [CONFIG_UI_KEY]: ConfigUi;
};
export declare function isIsoInterval(value: string): boolean;
export declare const configFormats: Record<string, (value: string) => boolean>;
export declare function configInterval(): z.ZodString;
