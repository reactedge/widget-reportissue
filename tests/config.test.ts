import assert from "node:assert/strict";
import {test} from "node:test";
import {createElement} from "react";
import {renderToString} from "react-dom/server";
import {readPreviewConfig, readWidgetConfig} from "../src/bootstrap/config/Config.ts";
import {WidgetComponent} from "../src/bootstrap/ssr/WidgetComponent.tsx";
import {renderHtml} from "../src/bootstrap/ssr/render.tsx";
import sample from "../public/default.json" with {type: "json"};

test("contract and runtime resolution are independent", () => {
    const preview = readPreviewConfig(sample);
    const resolved = readWidgetConfig(sample, {integrations: {cloudflare: {siteKey: " key "}}}, null);
    assert.ok(Object.isFrozen(preview) && Object.isFrozen(resolved));
    assert.equal("integrations" in preview, false);
    assert.equal(resolved.integrations.cloudflare.siteKey, "key");
    assert.throws(() => readWidgetConfig(sample, {}, null));
    assert.throws(() => readPreviewConfig({...sample, integration: {requires: []}}));
});

test("SSR and npm preview are identical, translated, and disabled", () => {
    const contract = {...sample, translations: {"Report an issue": "Signaler un problème", "Your email address": "Votre e-mail"}};
    const html = renderHtml(contract);
    assert.equal(html, renderToString(createElement(WidgetComponent, {contract})));
    assert.match(html, /Signaler un problème/);
    assert.match(html, /Votre e-mail/);
    assert.match(html, /Example business/);
    assert.match(html, /Incorrect information/);
    assert.match(html, /<fieldset disabled/);
    assert.doesNotMatch(html, /<script/);
});

test("contract rejects unsafe endpoints and duplicate reasons", () => {
    for (const endpoint of ["javascript:alert(1)", "//example.org/send", "/\t/example.org/send", "/\\example.org/send", "https://u:p@example.org/"]) {
        assert.throws(() => readPreviewConfig({...sample, data: {...sample.data, endpoint}}));
    }
    assert.throws(() => readPreviewConfig({...sample, data: {...sample.data, reasons: [sample.data.reasons[0], sample.data.reasons[0]]}}));
});
