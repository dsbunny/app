import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { strToU8, zipSync } from "fflate";
import { validateArchive } from "../dist/dsapp-pack/index.js";

function archive(content = "hello") {
	const bytes = strToU8(content);
	const manifest = {
		name: "Example", description: "", version: "1.0.0", author: "", license: "MIT",
		files: { "app.js": { path: "app.js", size: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") } },
	};
	return zipSync({ "manifest.json": strToU8(JSON.stringify(manifest)), "app.js": bytes });
}

test("archive validator enforces integrity and limits", () => {
	const valid = archive();
	assert.equal(validateArchive(valid).name, "Example");
	assert.throws(() => validateArchive(valid, { maxFiles: 1 }), /too many entries/);
	assert.throws(() => validateArchive(valid, { maxUncompressedBytes: 2 }), /size limit/);
	const invalid = zipSync({ "manifest.json": strToU8("{}") });
	assert.throws(() => validateArchive(invalid), /Invalid archive manifest/);
});

test("archive validator rejects deceptive stored sizes and duplicate names", () => {
	const stored = zipSync({ "manifest.json": strToU8("{}"), "app.js": strToU8("hello") }, { level: 0 });
	const bytes = Buffer.from(stored);
	let offset = bytes.indexOf(Buffer.from("504b0102", "hex"));
	while(offset !== -1) {
		const nameLength = bytes.readUInt16LE(offset + 28);
		const name = bytes.toString("utf8", offset + 46, offset + 46 + nameLength);
		if(name === "app.js") {
			bytes.writeUInt32LE(1, offset + 24);
			break;
		}
		offset = bytes.indexOf(Buffer.from("504b0102", "hex"), offset + 46 + nameLength);
	}
	assert.notEqual(offset, -1);
	assert.throws(() => validateArchive(bytes), /Invalid stored entry size/);

	const duplicate = Buffer.from(zipSync({ "a.js": strToU8("a"), "b.js": strToU8("b") }));
	for(let i = 0; i < duplicate.length - 4; i++) {
		if(duplicate.toString("ascii", i, i + 4) === "b.js") duplicate.write("a.js", i, "ascii");
	}
	assert.throws(() => validateArchive(duplicate), /Duplicate archive entry/);
});

test("importing the validator does not run the CLI", () => {
	const output = execFileSync(process.execPath, ["--input-type=module", "-e",
		"await import('./dist/dsapp-pack/index.js'); console.log('imported')"], { encoding: "utf8" });
	assert.equal(output.trim(), "imported");
});
