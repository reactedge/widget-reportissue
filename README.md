# ReportIssue

A ReactEdge runtime widget, based on the ContactUs architecture, with a focussed report form for a host-supplied listing or other entity. The widget only requests review: reports do not flag, edit, verify or delete listings.

## Integrate

Place this repository at `widgets/reportissue` in the ReactEdge platform workspace (the build uses the same shared preset as ContactUs). Set the contract's `data.target` to the actual entity: stable `id`, display `name`, `type` and `scope` (e.g. directory ID). Set `data.endpoint` from the host configuration; set `data.category` to a category accepted by that host's already deployed Contact API. The example category is `report an issue`. Configure this category as a permitted category on each host before integration. No API code or database changes are required.

The report asks for a reason, description and reply email. The email local part is used as the name field, not as evidence of a person's identity. The widget adds target context to the message and sends exactly the existing JSON contract:

```json
{
  "fields": {
    "name": "visitor",
    "email": "visitor@example.org",
    "message": "Listing: Example business\nReference: tradehome / business / example-business\nReason: removal\n\nPlease remove the listing."
  },
  "category": "report an issue",
  "turnstileToken": "<fresh token>",
  "origin": "tradehome.club"
}
```

All context is untrusted browser input: the receiving operator verifies the target and identity as appropriate before acting. The existing Contact API validates the payload and verifies Turnstile. The recipient and sender are server-owned. A 2xx response indicates accepted submission, not delivery, verification or resolution.

The widget uses `integrations.cloudflare.siteKey` from the host runtime (only the public key). Missing runtime configuration disables submission. For local preview, generate an ignored `public/reactedge-runtime.json` as in ContactUs; a Cloudflare test key can be used with a mocked endpoint. Never send real test reports to production. SSR and npm preview render without runtime data.

## Public entry points

`api/runtime-widget.tsx` retains the runtime mount signature, `api/package.ts` exports `Widget`, and `api/ssr.tsx` exports `WidgetComponent`. The host supplies the contract and handles where the widget opens (inline, modal, or contextual contact page). Each mounted instance has its own verification container.

## Checks

From the platform workspace, run the widget's npm test, build and package scripts. Browser specifications use mocked Contact API/Turnstile. No deployment or publishing is part of this initial implementation.
