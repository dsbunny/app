import * as z from "zod";
export declare const AppManifestSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodString;
    version: z.ZodString;
    author: z.ZodString;
    license: z.ZodString;
    files: z.ZodRecord<z.ZodString, z.ZodObject<{
        path: z.ZodString;
        sha256: z.ZodString;
        size: z.ZodNumber;
        mime: z.ZodOptional<z.ZodString>;
    }, z.core.$loose>>;
    resolutions: z.ZodOptional<z.ZodArray<z.ZodObject<{
        width: z.ZodNumber;
        height: z.ZodNumber;
    }, z.core.$loose>>>;
    entry: z.ZodOptional<z.ZodObject<{
        web: z.ZodOptional<z.ZodString>;
        webgl: z.ZodOptional<z.ZodString>;
        luna: z.ZodOptional<z.ZodString>;
    }, z.core.$loose>>;
    config: z.ZodOptional<z.ZodObject<{
        schema: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        ui: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, z.core.$loose>>;
    preview: z.ZodOptional<z.ZodObject<{
        configPreview: z.ZodOptional<z.ZodString>;
        contentPreview: z.ZodOptional<z.ZodString>;
        posterHints: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, z.core.$loose>>;
    showModal: z.ZodOptional<z.ZodString>;
    LunaApp: z.ZodOptional<z.ZodString>;
    WebApp: z.ZodOptional<z.ZodString>;
    WebGLApp: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
export declare const AppManifestBaseSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodString;
    version: z.ZodString;
    author: z.ZodString;
    license: z.ZodString;
    resolutions: z.ZodOptional<z.ZodArray<z.ZodObject<{
        width: z.ZodNumber;
        height: z.ZodNumber;
    }, z.core.$loose>>>;
    entry: z.ZodOptional<z.ZodObject<{
        web: z.ZodOptional<z.ZodString>;
        webgl: z.ZodOptional<z.ZodString>;
        luna: z.ZodOptional<z.ZodString>;
    }, z.core.$loose>>;
    config: z.ZodOptional<z.ZodObject<{
        schema: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        ui: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, z.core.$loose>>;
    preview: z.ZodOptional<z.ZodObject<{
        configPreview: z.ZodOptional<z.ZodString>;
        contentPreview: z.ZodOptional<z.ZodString>;
        posterHints: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, z.core.$loose>>;
    showModal: z.ZodOptional<z.ZodString>;
    LunaApp: z.ZodOptional<z.ZodString>;
    WebApp: z.ZodOptional<z.ZodString>;
    WebGLApp: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
export declare const AppManifestJsonSchema: {
    $schema: string;
    additionalProperties: boolean;
    "~standard": z.core.ZodStandardSchemaWithJSON<z.ZodObject<{
        name: z.ZodString;
        description: z.ZodString;
        version: z.ZodString;
        author: z.ZodString;
        license: z.ZodString;
        files: z.ZodRecord<z.ZodString, z.ZodObject<{
            path: z.ZodString;
            sha256: z.ZodString;
            size: z.ZodNumber;
            mime: z.ZodOptional<z.ZodString>;
        }, z.core.$loose>>;
        resolutions: z.ZodOptional<z.ZodArray<z.ZodObject<{
            width: z.ZodNumber;
            height: z.ZodNumber;
        }, z.core.$loose>>>;
        entry: z.ZodOptional<z.ZodObject<{
            web: z.ZodOptional<z.ZodString>;
            webgl: z.ZodOptional<z.ZodString>;
            luna: z.ZodOptional<z.ZodString>;
        }, z.core.$loose>>;
        config: z.ZodOptional<z.ZodObject<{
            schema: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
            ui: z.ZodOptional<z.ZodString>;
            metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        }, z.core.$loose>>;
        preview: z.ZodOptional<z.ZodObject<{
            configPreview: z.ZodOptional<z.ZodString>;
            contentPreview: z.ZodOptional<z.ZodString>;
            posterHints: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        }, z.core.$loose>>;
        showModal: z.ZodOptional<z.ZodString>;
        LunaApp: z.ZodOptional<z.ZodString>;
        WebApp: z.ZodOptional<z.ZodString>;
        WebGLApp: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>>;
    $id?: string;
    $anchor?: string;
    $ref?: string;
    $dynamicRef?: string;
    $dynamicAnchor?: string;
    $vocabulary?: Record<string, boolean>;
    $comment?: string;
    $defs?: Record<string, z.core.JSONSchema.JSONSchema>;
    type?: z.core.JSONSchema.SchemaType | z.core.JSONSchema.SchemaType[];
    additionalItems?: z.core.JSONSchema._JSONSchema;
    unevaluatedItems?: z.core.JSONSchema._JSONSchema;
    prefixItems?: z.core.JSONSchema._JSONSchema[];
    items?: z.core.JSONSchema._JSONSchema | z.core.JSONSchema._JSONSchema[];
    contains?: z.core.JSONSchema._JSONSchema;
    unevaluatedProperties?: z.core.JSONSchema._JSONSchema;
    properties?: Record<string, z.core.JSONSchema._JSONSchema>;
    patternProperties?: Record<string, z.core.JSONSchema._JSONSchema>;
    dependentSchemas?: Record<string, z.core.JSONSchema._JSONSchema>;
    propertyNames?: z.core.JSONSchema._JSONSchema;
    if?: z.core.JSONSchema._JSONSchema;
    then?: z.core.JSONSchema._JSONSchema;
    else?: z.core.JSONSchema._JSONSchema;
    allOf?: z.core.JSONSchema.JSONSchema[];
    anyOf?: z.core.JSONSchema.JSONSchema[];
    oneOf?: z.core.JSONSchema.JSONSchema[];
    not?: z.core.JSONSchema._JSONSchema;
    multipleOf?: number;
    maximum?: number;
    exclusiveMaximum?: number | boolean;
    minimum?: number;
    exclusiveMinimum?: number | boolean;
    maxLength?: number;
    minLength?: number;
    pattern?: string;
    maxItems?: number;
    minItems?: number;
    uniqueItems?: boolean;
    maxContains?: number;
    minContains?: number;
    maxProperties?: number;
    minProperties?: number;
    required?: string[];
    dependentRequired?: Record<string, string[]>;
    enum?: Array<string | number | boolean | null>;
    const?: string | number | boolean | null;
    id?: string;
    title?: string;
    description?: string;
    default?: unknown;
    deprecated?: boolean;
    readOnly?: boolean;
    writeOnly?: boolean;
    nullable?: boolean;
    examples?: unknown[];
    format?: string;
    contentMediaType?: string;
    contentEncoding?: string;
    contentSchema?: z.core.JSONSchema.JSONSchema;
    _prefault?: unknown;
};
export type AppManifest = z.infer<typeof AppManifestSchema>;
export type AppManifestBase = z.infer<typeof AppManifestBaseSchema>;
