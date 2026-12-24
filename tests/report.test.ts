import assert from "node:assert/strict";
import {test} from "node:test";
import {readPreviewConfig} from "../src/bootstrap/config/Config.ts";
import {buildPayload, validReport} from "../src/controller/payload.ts";
import sample from "../public/default.json" with {type: "json"};

const data = readPreviewConfig(sample).data;
const fields = {email: "hello@example.org", reason: "removal", message: "Please remove my listing."};

test("payload uses exactly the frozen Contact API contract", () => {
    const payload = buildPayload(data, fields, "fresh-token", "tradehome.club");
    assert.deepEqual(Object.keys(payload).sort(), ["category", "fields", "origin", "turnstileToken"]);
    assert.deepEqual(Object.keys(payload.fields).sort(), ["email", "message", "name"]);
    assert.equal(payload.category, "report an issue");
    assert.equal(payload.fields.name, "hello");
    assert.equal(payload.fields.email, fields.email);
    assert.equal(payload.fields.message, "Listing: Example business\nReference: tradehome / business / example-business\nReason: removal\n\nPlease remove my listing.");
    assert.equal(payload.turnstileToken, "fresh-token");
});

test("rejects incomplete or oversized reports and missing verification", () => {
    for (const invalid of [{...fields, email: "wrong"}, {...fields, message: " "}, {...fields, reason: "unknown"}, {...fields, message: "é".repeat(1500)}]) {
        assert.equal(validReport(data, invalid), false);
        assert.throws(() => buildPayload(data, invalid, "token", "tradehome.club"));
    }
    assert.throws(() => buildPayload(data, fields, "", "tradehome.club"));
});
