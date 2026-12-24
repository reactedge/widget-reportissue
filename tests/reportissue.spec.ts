import {execFileSync} from "node:child_process";
import {expect, test, type Page} from "@playwright/test";
import sample from "../public/default.json" with {type: "json"};

const endpoint = "/test/report";
const contract = {...sample, data: {...sample.data, endpoint}};

async function boot(page: Page, translations = {}, key = "test-key") {
    await page.route("**/default.json", route => route.fulfill({json: {...contract, translations}}));
    await page.route("**/reactedge-runtime.json", route => route.fulfill({
        json: {integrations: {cloudflare: {siteKey: key}}},
    }));
    await page.route("https://challenges.cloudflare.com/turnstile/**", route => route.fulfill({
        contentType: "application/javascript",
        body: `window.turnstile = {
            render(container, options) {
                container.dataset.ready = "true";
                container.mockVerify = options;
                return container.id;
            },
            remove(id) {
                const container = document.getElementById(id);
                if (container) { delete container.dataset.ready; delete container.mockVerify; }
            }
        };`,
    }));
    await page.route("**/test/report", route => route.fulfill({status: 200, json: {status: "ok"}}));
    await page.goto("/?reactedge_debug=eager");
}

async function verify(page: Page) {
    await page.locator("[data-ready=true]").evaluate(element => {
        (element as HTMLElement & {mockVerify: {callback: (token: string) => void}}).mockVerify.callback("test-token");
    });
}

async function fill(page: Page) {
    await page.getByLabel("What is the issue?").selectOption("removal");
    await page.getByLabel("Describe the issue").fill("Please remove the listing.");
    await page.getByLabel("Your email address").fill("example@example.org");
}

const button = (page: Page) => page.getByRole("button", {name: "Submit report"});

test.beforeEach(() => {
    test.skip(test.info().project.name !== "local" && test.info().project.name !== "", "Mocked local tests only");
});

test("Display the entity name and configured report reasons.", async ({page}) => {
    await boot(page);
    await expect(page.getByText("Example business")).toBeVisible();
    await expect(page.getByRole("option", {name: "Request removal"})).toHaveCount(1);
});

test("Render an accessible report form that works on narrow and wide screens.", async ({page}) => {
    await boot(page);
    for (const width of [375, 1200]) {
        await page.setViewportSize({width, height: 800});
        await expect(page.getByLabel("Your email address")).toBeVisible();
        await expect(page.getByRole("combobox", {name: "What is the issue?"})).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
});

test("Require a valid reply email address, a selected reason and a non-empty message before submission.", async ({page}) => {
    await boot(page);
    await verify(page);
    await expect(button(page)).toBeDisabled();
    await fill(page);
    await expect(button(page)).toBeEnabled();
    await page.getByLabel("Your email address").fill("invalid");
    await expect(button(page)).toBeDisabled();
});

test("Keep submission disabled until runtime verification is available and returns a token.", async ({page}) => {
    await boot(page);
    await fill(page);
    await expect(button(page)).toBeDisabled();
    await verify(page);
    await expect(button(page)).toBeEnabled();
    await page.locator("[data-ready=true]").evaluate(element => {
        (element as HTMLElement & {mockVerify: {"expired-callback": () => void}}).mockVerify["expired-callback"]();
    });
    await expect(button(page)).toBeDisabled();
});

test("Show a warning and disable the report form without contacting verification or submission services when verification configuration is missing.", async ({page}) => {
    const requests: string[] = [];
    await page.route("**/default.json", route => route.fulfill({json: contract}));
    await page.route(url => url.hostname === "challenges.cloudflare.com" || url.pathname === endpoint, route => {
        requests.push(route.request().url());
        return route.abort();
    });

    for (const [scenario, response] of [
        ["Runtime file missing", {status: 404}],
        ["Verification integration missing", {json: {integrations: {}}}],
        ["Blank site key", {json: {integrations: {cloudflare: {siteKey: " "}}}}],
    ] as const) {
        await test.step(scenario, async () => {
            await page.route("**/reactedge-runtime.json", route => route.fulfill(response), {times: 1});
            await page.goto("/?reactedge_debug=eager");
            const widget = page.locator("reportissue-widget");
            await expect(widget.getByRole("alert")).toHaveText("Verification is unavailable. Please try again later.");
            await expect(widget.getByRole("combobox")).toBeDisabled();
            await expect(button(page)).toBeDisabled();
            expect(requests).toEqual([]);
        });
    }
});

test("Send the entity reference, selected reason and message using the existing Contact API payload.", async ({page}) => {
    await boot(page);
    await fill(page);
    await verify(page);
    const request = page.waitForRequest(req => req.method() === "POST" && new URL(req.url()).pathname === endpoint);
    await button(page).click();
    expect((await request).postDataJSON()).toEqual({
        fields: {name: "example", email: "example@example.org", message: "Listing: Example business\nReference: tradehome / business / example-business\nReason: removal\n\nPlease remove the listing."},
        category: "report an issue", turnstileToken: "test-token", origin: new URL(page.url()).hostname,
    });
});

test("Show sending progress and prevent duplicate submissions.", async ({page}) => {
    await boot(page);
    await fill(page);
    await verify(page);
    let release!: () => void;
    let calls = 0;
    const pending = new Promise<void>(resolve => {release = resolve;});
    await page.route("**/test/report", async route => {
        calls++;
        await pending;
        await route.fulfill({status: 200});
    });
    await button(page).click();
    try {
        await expect(page.getByRole("status")).toHaveText("Sending…");
        await expect(button(page)).toBeDisabled();
        expect(calls).toBe(1);
    } finally {release();}
});

test("Show confirmation only after the configured endpoint accepts the report.", async ({page}) => {
    await boot(page);
    await fill(page);
    await verify(page);
    await button(page).click();
    await expect(page.getByRole("status")).toHaveText("Thank you. Your report has been accepted for review.");
    await expect(button(page)).toHaveCount(0);
});

test("Preserve the entered data after a failed submission and require fresh verification before retrying.", async ({page}) => {
    await boot(page);
    await page.route("**/test/report", route => route.fulfill({status: 503}), {times: 1});
    await fill(page);
    await verify(page);
    await button(page).click();
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page.getByLabel("Describe the issue")).toHaveValue("Please remove the listing.");
    await expect(button(page)).toBeDisabled();
    await verify(page);
    await expect(button(page)).toBeEnabled();
});

test("Render translated labels and messages without changing technical identifiers.", async ({page}) => {
    await boot(page, {"Your email address": "Votre e-mail", "Request removal": "Demander le retrait"});
    await expect(page.getByLabel("Votre e-mail")).toBeVisible();
    await expect(page.getByRole("option", {name: "Demander le retrait"})).toHaveAttribute("value", "removal");
});

test("Render a disabled report form from the public contract alone during server rendering and npm preview.", async ({page}) => {
    // Run React's JSX transform outside Playwright's component transform.
    const html = execFileSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", `
        import {renderHtml} from "./src/bootstrap/ssr/render.tsx";
        import contract from "./public/default.json" with {type: "json"};
        process.stdout.write(renderHtml(contract));
    `], {
        cwd: new URL("../", import.meta.url),
        env: {...process.env, TSX_TSCONFIG_PATH: "tsconfig.app.json"},
        encoding: "utf8",
    });
    await page.setContent(html);
    await expect(page.getByText("Example business")).toBeVisible();
    await expect(button(page)).toBeDisabled();
});
