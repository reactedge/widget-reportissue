import {URL} from "node:url";
import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToString} from "react-dom/server";
import {readFile} from "node:fs/promises";
import {WidgetComponent} from "../dist/npm/ssr.js";

const metadata = JSON.parse(await readFile(new URL("../dist/npm/package.json", import.meta.url), "utf8"));
const contract = JSON.parse(await readFile(new URL("../public/default.json", import.meta.url), "utf8"));
assert.equal(metadata.name, "@reactedge/reportissue");
assert.ok(metadata.exports["./ssr"].types);
assert.ok(metadata.exports["./styles.css"]);
assert.match(renderToString(createElement(WidgetComponent, {contract})), /Example business/);
assert.match(renderToString(createElement(WidgetComponent, {contract})), /<fieldset disabled/);
