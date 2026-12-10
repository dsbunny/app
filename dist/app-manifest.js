// vim: tabstop=8 softtabstop=0 noexpandtab shiftwidth=8 nosmarttab
import * as z from "zod";
const AppFileSchema = z.looseObject({
    path: z.string(),
    sha256: z.string().regex(/^[a-f0-9]{64}$/),
    size: z.number().int().min(0),
    mime: z.string().optional(),
});
const AppResolutionSchema = z.looseObject({
    width: z.number().int().positive(),
    height: z.number().int().positive(),
});
export const AppManifestSchema = z.object({
    name: z.string().min(1),
    description: z.string(),
    version: z.string().regex(/^\d+\.\d+\.\d+(-[0-9A-Za-z-.]+)?$/),
    author: z.string(),
    license: z.string(),
    files: z.record(z.string(), AppFileSchema),
    // Output resolutions the app is designed for.
    resolutions: z.array(AppResolutionSchema).min(1).optional(),
    entry: z.looseObject({
        web: z.string().optional(),
        webgl: z.string().optional(),
        luna: z.string().optional(),
    }).optional(),
    config: z.looseObject({
        schema: z.record(z.string(), z.unknown()).optional(),
        ui: z.string().optional(),
        metadata: z.record(z.string(), z.unknown()).optional(),
    }).optional(),
    preview: z.looseObject({
        configPreview: z.string().optional(),
        contentPreview: z.string().optional(),
        posterHints: z.record(z.string(), z.unknown()).optional(),
    }).optional(),
    showModal: z.string().optional(),
    LunaApp: z.string().optional(),
    WebApp: z.string().optional(),
    WebGLApp: z.string().optional(),
}).strict();
export const AppManifestBaseSchema = AppManifestSchema.omit({ files: true });
export const AppManifestJsonSchema = {
    ...z.toJSONSchema(AppManifestSchema, { target: "draft-2020-12" }),
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    additionalProperties: false,
};
//# sourceMappingURL=app-manifest.js.map