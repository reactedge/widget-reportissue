import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToString} from "react-dom/server";
import {checkNpmPackage} from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import {Widget} from "../dist/npm/index.js";
import {WidgetComponent} from "../dist/npm/ssr.js";
import contract from "../public/default.json" with {type: "json"};

const id = checkNpmPackage({css: true});
assert.equal(typeof Widget, "function");
const html = renderToString(createElement(WidgetComponent, {contract}));
assert.ok(html.includes(`reactedge-${id}`));
assert.match(html, /Example business/);
assert.match(html, /<fieldset disabled/);
