// vim: tabstop=8 softtabstop=0 noexpandtab shiftwidth=8 nosmarttab

import * as z from "zod";

// Declarative app configuration.
//
// An app describes its configuration as a JSON Schema (draft 2020-12) in
// `manifest.config.schema`, typically generated from a Zod schema with
// `z.toJSONSchema()`.  Standard keywords (`title`, `description`, `default`,
// `type`, `format`, `enum`, `minimum`, `minLength`, `pattern`, `items`, ...)
// drive labels and validation.  The optional `x-ui` annotation below refines
// how a player renders the generated input.
//
// Supported data types and their default widgets:
//
//   string                         text input
//   string, format uri             URL input
//   string, format date            date picker
//   string, format time            time picker
//   string, format date-time       date and time picker (stored as UTC ISO-8601)
//   string, format duration        ISO-8601 duration, e.g. PT1H30M
//   string, format interval        ISO-8601 interval, e.g. 2025-01-01T00:00:00Z/P1D
//   number, integer                number input (or slider with widget "range")
//   boolean                        checkbox (or switch)
//   enum, oneOf/anyOf of const     drop-down (or radio buttons with widget "radio")
//   array of enum, uniqueItems     checkbox group
//   array                          editable list
//   object                         group of fields

export const CONFIG_UI_KEY = "x-ui";

export type ConfigWidget =
	| "text"
	| "textarea"
	| "password"
	| "range"
	| "switch"
	| "select"
	| "radio"
	| "checkboxes"
	| "hidden";

export interface ConfigUi {
	widget?: ConfigWidget;
	placeholder?: string;
	// Longer help text shown beneath the input.
	help?: string;
	// Sort key among sibling properties, ascending; unordered properties
	// follow in declaration order.
	order?: number;
	// Suffix shown after the input, e.g. "seconds".
	unit?: string;
	// Display labels for `enum` values.
	labels?: Record<string, string>;
	// Visible rows for the textarea widget.
	rows?: number;
	// Step for number and range inputs.
	step?: number;
	// Button captions for list editors.
	addLabel?: string;
}

// Zod metadata carrying UI hints: `schema.meta({ title, ...ui({ ... }) })`.
export function ui(hints: ConfigUi): { [CONFIG_UI_KEY]: ConfigUi } {
	return { [CONFIG_UI_KEY]: hints };
}

// ISO-8601 interval: <start>/<end>, <start>/<duration> or <duration>/<end>.
const ISO_DURATION = /^P(?!$)(?:\d+(?:[.,]\d+)?Y)?(?:\d+(?:[.,]\d+)?M)?(?:\d+(?:[.,]\d+)?W)?(?:\d+(?:[.,]\d+)?D)?(?:T(?=\d)(?:\d+(?:[.,]\d+)?H)?(?:\d+(?:[.,]\d+)?M)?(?:\d+(?:[.,]\d+)?S)?)?$/;
const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

export function isIsoInterval(value: string): boolean {
	const parts = value.split("/");
	if(parts.length !== 2) {
		return false;
	}
	const [start, end] = parts;
	const startIsDuration = ISO_DURATION.test(start);
	const endIsDuration = ISO_DURATION.test(end);
	if(startIsDuration && endIsDuration) {
		return false;
	}
	const valid = (part: string, isDuration: boolean) =>
		isDuration || (ISO_DATE_TIME.test(part) && !Number.isNaN(Date.parse(part)));
	return valid(start, startIsDuration) && valid(end, endIsDuration);
}

// Custom string formats beyond Ajv's built-ins (ajv-formats); register with
// `ajv.addFormat(name, validate)` in any validator checking an app's config.
export const configFormats: Record<string, (value: string) => boolean> = {
	interval: isIsoInterval,
};

// Zod schema for an ISO-8601 interval, emitted as `format: "interval"`.
export function configInterval() {
	return z.string()
		.refine(isIsoInterval, { message: "Invalid ISO-8601 interval" })
		.meta({ format: "interval" });
}
