// vim: tabstop=8 softtabstop=0 noexpandtab shiftwidth=8 nosmarttab
import { CONFIG_UI_KEY } from "./config-schema.js";
const STYLE_ID = "__dsb_cfg_style";
const STYLE = `
.__dsb_cfg_overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:2147483647;font:16px sans-serif}
.__dsb_cfg_dialog{background:#fff;color:#111;border-radius:8px;padding:20px 24px;max-width:640px;width:90%;max-height:90vh;overflow:auto;box-sizing:border-box}
.__dsb_cfg_dialog h2{margin:0 0 4px}
.__dsb_cfg_dialog p{margin:0 0 12px;color:#555}
.__dsb_cfg_field{margin:0 0 12px}
.__dsb_cfg_field>label,.__dsb_cfg_field>.__dsb_cfg_label{display:block;font-weight:bold;margin-bottom:2px}
.__dsb_cfg_field input[type=text],.__dsb_cfg_field input[type=url],.__dsb_cfg_field input[type=number],.__dsb_cfg_field input[type=password],.__dsb_cfg_field input[type=date],.__dsb_cfg_field input[type=time],.__dsb_cfg_field input[type=datetime-local],.__dsb_cfg_field select,.__dsb_cfg_field textarea{width:100%;box-sizing:border-box;padding:6px;font:inherit}
.__dsb_cfg_help{display:block;color:#666;font-size:.85em}
.__dsb_cfg_req{color:#c00}
.__dsb_cfg_choice{display:block}
.__dsb_cfg_dialog fieldset{margin:0 0 12px;padding:8px 12px}
.__dsb_cfg_row{display:flex;gap:8px;align-items:flex-start;margin-bottom:6px}
.__dsb_cfg_row>:first-child{flex:1}
.__dsb_cfg_unit{margin-left:6px}
.__dsb_cfg_error{color:#c00;min-height:1.2em;margin:4px 0}
.__dsb_cfg_popover{position:fixed;background:#fff;color:#111;border:1px solid #888;border-radius:6px;padding:8px 12px;max-width:420px;max-height:60vh;overflow:auto;box-shadow:0 4px 16px rgba(0,0,0,.4);z-index:2147483647;font:14px sans-serif;pointer-events:none}
.__dsb_cfg_summary{margin:0}
.__dsb_cfg_summary dt{font-weight:bold;margin-top:4px}
.__dsb_cfg_summary dd{margin:0 0 0 12px}
.__dsb_cfg_buttons{text-align:right}
.__dsb_cfg_buttons button{margin-left:8px;padding:6px 16px;font:inherit}
`;
function ensureStyle() {
    if (document.getElementById(STYLE_ID)) {
        return;
    }
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = STYLE;
    document.head.appendChild(style);
}
function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    Object.assign(node, props);
    for (const child of children) {
        node.append(child);
    }
    return node;
}
function resolve(schema, ctx) {
    let current = schema;
    for (let depth = 0; current && typeof current.$ref === "string" && depth < 16; depth++) {
        const ref = current.$ref;
        if (!ref.startsWith("#/")) {
            break;
        }
        let target = ctx.root;
        for (const part of ref.slice(2).split("/")) {
            target = target?.[part.replace(/~1/g, "/").replace(/~0/g, "~")];
        }
        if (!target) {
            break;
        }
        const { $ref, ...rest } = current;
        current = { ...target, ...rest };
    }
    return current;
}
function hints(schema) {
    return schema[CONFIG_UI_KEY] ?? {};
}
// Choices from `enum` or a `oneOf`/`anyOf` of `{ const, title }`.
function choicesOf(schema, extraLabels = {}) {
    const labels = { ...extraLabels, ...hints(schema).labels };
    if (Array.isArray(schema.enum)) {
        return schema.enum.map((value) => ({ value, label: labels[String(value)] ?? String(value) }));
    }
    const alternatives = schema.oneOf ?? schema.anyOf;
    if (Array.isArray(alternatives) && alternatives.length && alternatives.every((alt) => "const" in alt)) {
        return alternatives.map((alt) => ({
            value: alt.const,
            label: alt.title ?? labels[String(alt.const)] ?? String(alt.const),
        }));
    }
    return null;
}
function schemaType(schema) {
    if (Array.isArray(schema.type)) {
        return schema.type.find((type) => type !== "null");
    }
    return schema.type;
}
function toLocalDateTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return "";
    }
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
function nextId(ctx) {
    return `${ctx.idPrefix}${ctx.counter.next++}`;
}
function unitSuffix(schema) {
    const unit = hints(schema).unit;
    return unit ? el("span", { className: "__dsb_cfg_unit", textContent: unit }) : null;
}
function buildControl(schema, value, ctx, required, id) {
    schema = resolve(schema, ctx);
    if (value === undefined) {
        value = schema.default;
    }
    const ui = hints(schema);
    const choices = choicesOf(schema);
    const type = schemaType(schema);
    if (ui.widget === "hidden") {
        return { el: el("span"), get: () => value };
    }
    if (choices) {
        return buildChoice(schema, choices, value, ctx, required, id);
    }
    switch (type) {
        case "boolean": {
            const input = el("input", { type: "checkbox", id, checked: value === true });
            return { el: input, get: () => input.checked };
        }
        case "integer":
        case "number": {
            const input = el("input", { type: ui.widget === "range" ? "range" : "number", id, required });
            if (typeof schema.minimum === "number") {
                input.min = String(schema.minimum);
            }
            if (typeof schema.maximum === "number") {
                input.max = String(schema.maximum);
            }
            input.step = String(ui.step ?? (type === "integer" ? 1 : "any"));
            if (typeof value === "number") {
                input.value = String(value);
            }
            if (ui.placeholder) {
                input.placeholder = ui.placeholder;
            }
            const wrapper = el("span", {}, input);
            if (input.type === "range") {
                const output = el("output", { textContent: input.value });
                input.addEventListener("input", () => { output.textContent = input.value; });
                wrapper.append(" ", output);
            }
            const suffix = unitSuffix(schema);
            if (suffix) {
                wrapper.append(suffix);
            }
            return {
                el: wrapper,
                get: () => input.value === "" ? undefined : Number(input.value),
            };
        }
        case "array":
            return buildArray(schema, value, ctx, id);
        case "object":
            return buildObject(schema, value, ctx);
        case "string":
            return buildString(schema, value, required, id);
        default: {
            // Unsupported shape: edit as raw JSON.
            const area = el("textarea", { id, rows: 4, required });
            area.value = value === undefined ? "" : JSON.stringify(value, null, 2);
            return {
                el: area,
                get: () => {
                    if (area.value.trim() === "") {
                        return undefined;
                    }
                    try {
                        area.setCustomValidity("");
                        return JSON.parse(area.value);
                    }
                    catch {
                        area.setCustomValidity("Invalid JSON");
                        return undefined;
                    }
                },
            };
        }
    }
}
function buildString(schema, value, required, id) {
    const ui = hints(schema);
    const format = schema.format;
    const text = typeof value === "string" ? value : "";
    if (ui.widget === "textarea") {
        const area = el("textarea", { id, rows: ui.rows ?? 4, required, value: text });
        if (ui.placeholder) {
            area.placeholder = ui.placeholder;
        }
        applyStringLimits(area, schema);
        return { el: area, get: () => area.value === "" && !required ? undefined : area.value };
    }
    const input = el("input", { id, required, type: "text" });
    let toValue = (raw) => raw;
    let fromValue = (stored) => stored;
    switch (format) {
        case "uri":
        case "url":
            input.type = "url";
            break;
        case "email":
            input.type = "email";
            break;
        case "date":
            input.type = "date";
            break;
        case "time":
            input.type = "time";
            input.step = "1";
            // Controls yield HH:MM when seconds are zero.
            toValue = (raw) => raw.length === 5 ? `${raw}:00` : raw;
            fromValue = (stored) => stored.replace(/(Z|[+-]\d\d:?\d\d)$/i, "");
            break;
        case "date-time":
            input.type = "datetime-local";
            input.step = "1";
            toValue = (raw) => {
                const date = new Date(raw);
                return Number.isNaN(date.getTime()) ? raw : date.toISOString();
            };
            fromValue = toLocalDateTime;
            break;
        case "duration":
            input.placeholder = "PT1H30M";
            break;
        case "interval":
            input.placeholder = "2025-01-01T00:00:00Z/P1D";
            break;
    }
    if (ui.widget === "password") {
        input.type = "password";
    }
    if (ui.placeholder) {
        input.placeholder = ui.placeholder;
    }
    applyStringLimits(input, schema);
    input.value = fromValue(text);
    const suffix = unitSuffix(schema);
    return {
        el: suffix ? el("span", {}, input, suffix) : input,
        get: () => input.value === "" ? (required ? "" : undefined) : toValue(input.value),
    };
}
function applyStringLimits(input, schema) {
    if (typeof schema.minLength === "number") {
        input.minLength = schema.minLength;
    }
    if (typeof schema.maxLength === "number") {
        input.maxLength = schema.maxLength;
    }
    if (typeof schema.pattern === "string" && input instanceof HTMLInputElement) {
        input.pattern = schema.pattern;
    }
}
function buildChoice(schema, choices, value, ctx, required, id) {
    const ui = hints(schema);
    const selected = choices.findIndex((choice) => choice.value === value);
    if (ui.widget === "radio") {
        const group = el("div", { id });
        const name = nextId(ctx);
        const inputs = choices.map((choice, index) => {
            const input = el("input", { type: "radio", name, checked: index === selected, required });
            group.append(el("label", { className: "__dsb_cfg_choice" }, input, ` ${choice.label}`));
            return input;
        });
        return {
            el: group,
            get: () => {
                const index = inputs.findIndex((input) => input.checked);
                return index < 0 ? undefined : choices[index].value;
            },
        };
    }
    const select = el("select", { id, required });
    if (!required || selected < 0) {
        select.append(el("option", { value: "", textContent: "" }));
    }
    choices.forEach((choice, index) => {
        select.append(el("option", { value: String(index), textContent: choice.label, selected: index === selected }));
    });
    if (selected < 0) {
        select.value = "";
    }
    return {
        el: select,
        get: () => select.value === "" ? undefined : choices[Number(select.value)].value,
    };
}
function buildArray(schema, value, ctx, id) {
    const ui = hints(schema);
    const items = resolve(schema.items ?? {}, ctx);
    const itemChoices = choicesOf(items, ui.labels);
    const initial = Array.isArray(value) ? value : [];
    if (itemChoices && (schema.uniqueItems || ui.widget === "checkboxes")) {
        const group = el("div", { id });
        const inputs = itemChoices.map((choice) => {
            const input = el("input", { type: "checkbox", checked: initial.includes(choice.value) });
            group.append(el("label", { className: "__dsb_cfg_choice" }, input, ` ${choice.label}`));
            return input;
        });
        return {
            el: group,
            get: () => itemChoices.filter((_, index) => inputs[index].checked).map((choice) => choice.value),
        };
    }
    const container = el("div", { id });
    const rows = el("div");
    const addButton = el("button", { type: "button", textContent: ui.addLabel ?? "Add" });
    const entries = [];
    const maxItems = typeof schema.maxItems === "number" ? schema.maxItems : Infinity;
    const minItems = typeof schema.minItems === "number" ? schema.minItems : 0;
    const refresh = () => {
        addButton.disabled = entries.length >= maxItems;
        for (const entry of entries) {
            const remove = entry.row.querySelector("button");
            if (remove) {
                remove.disabled = entries.length <= minItems;
            }
        }
    };
    const addRow = (itemValue) => {
        const control = buildControl(items, itemValue, ctx, true, nextId(ctx));
        const remove = el("button", { type: "button", textContent: "\u00d7", title: "Remove" });
        const row = el("div", { className: "__dsb_cfg_row" }, control.el, remove);
        const entry = { row, control };
        remove.addEventListener("click", () => {
            entries.splice(entries.indexOf(entry), 1);
            row.remove();
            refresh();
        });
        entries.push(entry);
        rows.append(row);
        refresh();
    };
    initial.forEach(addRow);
    while (entries.length < minItems) {
        addRow(undefined);
    }
    addButton.addEventListener("click", () => addRow(undefined));
    container.append(rows, addButton);
    return {
        el: container,
        get: () => entries.map((entry) => entry.control.get()),
    };
}
function orderedProperties(schema) {
    const entries = Object.entries(schema.properties ?? {});
    return entries
        .map((entry, index) => ({ entry, index }))
        .sort((a, b) => {
        const left = hints(a.entry[1]).order ?? Number.POSITIVE_INFINITY;
        const right = hints(b.entry[1]).order ?? Number.POSITIVE_INFINITY;
        return left === right ? a.index - b.index : left - right;
    })
        .map(({ entry }) => entry);
}
function buildObject(schema, value, ctx) {
    const data = (value && typeof value === "object" ? value : {});
    const required = Array.isArray(schema.required) ? schema.required : [];
    const container = el("div");
    const controls = [];
    for (const [name, raw] of orderedProperties(schema)) {
        const property = resolve(raw, ctx);
        const isRequired = required.includes(name);
        const id = nextId(ctx);
        const control = buildControl(property, data[name], ctx, isRequired, id);
        controls.push([name, control]);
        container.append(wrapField(property, control, isRequired, id, name));
    }
    return {
        el: container,
        get: () => {
            const result = {};
            for (const [name, control] of controls) {
                const propertyValue = control.get();
                if (propertyValue !== undefined) {
                    result[name] = propertyValue;
                }
            }
            return result;
        },
    };
}
function wrapField(schema, control, required, id, name) {
    const ui = hints(schema);
    if (ui.widget === "hidden") {
        return el("span");
    }
    const title = schema.title ?? name;
    const mark = required ? el("span", { className: "__dsb_cfg_req", textContent: " *" }) : "";
    const help = [schema.description, ui.help].filter(Boolean).join(" ");
    const helpEl = help ? el("span", { className: "__dsb_cfg_help", textContent: help }) : null;
    const type = schemaType(schema);
    if (type === "object") {
        const fieldset = el("fieldset", {}, el("legend", { textContent: title }, mark));
        if (helpEl) {
            fieldset.append(helpEl);
        }
        fieldset.append(control.el);
        return fieldset;
    }
    const field = el("div", { className: "__dsb_cfg_field" });
    const isGroup = type === "array" || choicesOf(schema) !== null && ui.widget === "radio";
    const label = isGroup
        ? el("span", { className: "__dsb_cfg_label", textContent: title }, mark)
        : el("label", { htmlFor: id, textContent: title }, mark);
    field.append(label, control.el);
    if (helpEl) {
        field.append(helpEl);
    }
    return field;
}
// Builds the form element for a schema, pre-filled from `initial`.
export function createConfigForm(schema, initial) {
    ensureStyle();
    const ctx = { root: schema, idPrefix: `__dsb_cfg_${Math.random().toString(36).slice(2, 8)}_`, counter: { next: 0 } };
    const root = resolve(schema, ctx);
    const form = el("form", { noValidate: false });
    let control;
    if (schemaType(root) === "object" || root.properties) {
        control = buildObject(root, initial, ctx);
    }
    else {
        const id = nextId(ctx);
        control = buildControl(root, initial, ctx, true, id);
        control.el = wrapField(root, control, true, id, "value");
    }
    form.append(control.el);
    return { element: form, getValue: () => control.get() };
}
// Shows a modal dialog; resolves with the entered configuration, rejects if cancelled.
export function showConfigDialog(schema, initial, options = {}) {
    const { element: form, getValue } = createConfigForm(schema, initial);
    const title = options.title ?? schema.title;
    const description = options.description ?? schema.description;
    const errorEl = el("div", { className: "__dsb_cfg_error", role: "alert" });
    const cancel = el("button", { type: "button", textContent: "Cancel" });
    const submit = el("button", { type: "submit", textContent: "OK" });
    const dialog = el("div", { className: "__dsb_cfg_dialog", role: "dialog" });
    if (title) {
        dialog.append(el("h2", { textContent: title }));
    }
    if (description) {
        dialog.append(el("p", { textContent: description }));
    }
    form.append(errorEl, el("div", { className: "__dsb_cfg_buttons" }, cancel, submit));
    dialog.append(form);
    const overlay = el("div", { className: "__dsb_cfg_overlay" }, dialog);
    document.body.appendChild(overlay);
    return new Promise((resolvePromise, reject) => {
        const close = () => {
            document.removeEventListener("keydown", onKey);
            overlay.remove();
        };
        const onKey = (event) => {
            if (event.key === "Escape") {
                close();
                reject(new Error("Configuration cancelled"));
            }
        };
        document.addEventListener("keydown", onKey);
        cancel.addEventListener("click", () => {
            close();
            reject(new Error("Configuration cancelled"));
        });
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const value = getValue();
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            const message = options.validate?.(value) ?? null;
            if (message) {
                errorEl.textContent = message;
                return;
            }
            close();
            resolvePromise(value);
        });
        const first = form.querySelector("input, select, textarea");
        first?.focus();
    });
}
function formatValue(schema, value, ctx) {
    if (value === undefined || value === null || value === "") {
        return "\u2014";
    }
    const ui = hints(schema);
    const choices = choicesOf(schema);
    if (choices) {
        return choices.find((choice) => choice.value === value)?.label ?? String(value);
    }
    if (typeof value === "boolean") {
        return value ? "Yes" : "No";
    }
    if (ui.widget === "password") {
        return "\u2022\u2022\u2022\u2022\u2022\u2022";
    }
    let text;
    if (schema.format === "date-time" && typeof value === "string" && !Number.isNaN(Date.parse(value))) {
        text = new Date(value).toLocaleString();
    }
    else if (Array.isArray(value)) {
        const items = resolve(schema.items ?? {}, ctx);
        const itemChoices = choicesOf(items, ui.labels);
        text = value.length
            ? value.map((item) => itemChoices?.find((choice) => choice.value === item)?.label ?? (typeof item === "object" ? JSON.stringify(item) : String(item))).join(", ")
            : "\u2014";
    }
    else if (typeof value === "object") {
        text = JSON.stringify(value);
    }
    else {
        text = String(value);
    }
    return ui.unit && text !== "\u2014" ? `${text} ${ui.unit}` : text;
}
function summarise(schema, value, ctx, list) {
    const data = (value && typeof value === "object" ? value : {});
    for (const [name, raw] of orderedProperties(schema)) {
        const property = resolve(raw, ctx);
        if (hints(property).widget === "hidden") {
            continue;
        }
        const propertyValue = data[name] ?? property.default;
        list.append(el("dt", { textContent: property.title ?? name }));
        if (schemaType(property) === "object" && property.properties) {
            const nested = el("dl", { className: "__dsb_cfg_summary" });
            summarise(property, propertyValue, ctx, nested);
            list.append(el("dd", {}, nested));
        }
        else {
            list.append(el("dd", { textContent: formatValue(property, propertyValue, ctx) }));
        }
    }
}
// Read-only summary of a configuration, used as the generated preview.
export function createConfigSummary(schema, value) {
    ensureStyle();
    const ctx = { root: schema, idPrefix: "", counter: { next: 0 } };
    const root = resolve(schema, ctx);
    const list = el("dl", { className: "__dsb_cfg_summary" });
    if (root.properties) {
        summarise(root, value ?? root.default, ctx, list);
    }
    else {
        list.append(el("dd", { textContent: formatValue(root, value ?? root.default, ctx) }));
    }
    return list;
}
let popover = null;
export function hideConfigPopover() {
    popover?.remove();
    popover = null;
}
// Floating panel anchored below an element.
export function showConfigPopover(anchor, content) {
    ensureStyle();
    hideConfigPopover();
    popover = el("div", { className: "__dsb_cfg_popover" }, content);
    document.body.appendChild(popover);
    const rect = anchor.getBoundingClientRect();
    const left = Math.max(4, Math.min(rect.left, window.innerWidth - popover.offsetWidth - 4));
    popover.style.left = `${left}px`;
    popover.style.top = `${rect.bottom + 4}px`;
}
//# sourceMappingURL=config-form.js.map