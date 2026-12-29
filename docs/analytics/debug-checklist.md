# GA4 debug checklist

Use this to confirm every Google Analytics event on the live site, in GA4 DebugView and Realtime.
About 20 minutes. Property 278883342, measurement ID G-DKQYLQ90EK.

## Before you start

- [ ] GA4, Admin, Data streams, the web stream, Enhanced measurement, Page views, advanced settings: "Page changes based on browser history events" is **off**. The site sends its own page views; with this on, each one counts twice.
- [ ] Every form you submit below reaches n8n and the studio's inbox for real. Use obviously fake details (name "GA Test", an address you control) and delete the test entries afterwards. Unsubscribe the newsletter test address.
- [ ] Use a browser where analytics are allowed. In a stricter consent region (EU, UK, Switzerland, Quebec) turn them on first: footer, Privacy choices, Turn on. Without consent nothing is sent, by design.
- [ ] If the "Internal Traffic" data filter is **Active**, events from an internal browser are dropped and will not show. For this test, open the site once with `?hos_internal=0`, then set it back with `?hos_internal=1` when you are done.

## Turn on debug mode

1. Open `https://studios.houseofsingh.com/?hos_debug=1`. Debug mode lasts for this tab's session only, on every page you open in it. Closing the tab ends it; `?hos_debug=0` ends it sooner.
2. In GA4, open Admin, DebugView. Your device appears within a minute. Keep Realtime open in a second tab.

## Submit each form once

For each row: do the action once, then find the event in DebugView, open it, and check its parameters. A row passes when the event appears **exactly once** with the parameters listed and no name, email, phone number or message in any parameter.

| # | Where and what | Event | Parameters to check |
|---|---|---|---|
| 1 | Any page, then click to another | `page_view` | `page_location`, `page_title` and `content_group` match the page you are on (for example `services` on /services/brand-identity) |
| 2 | /contact, service Brand Identity, send | `generate_lead` | `lead_type` contact, `service` Brand Identity, `has_referral` false |
| 3 | /contact?ref=gatest, any service, send | `generate_lead` | `has_referral` true |
| 4 | /contact?service=introduction, send | `generate_lead` | `lead_type` partner_introduction, no `service` |
| 5 | /contact?service=partnership, send | `partner_application` | none |
| 6 | /contact, Commons nomination, send | `commons_nomination` | none |
| 7 | /contact, Parallel suggestion, send | `parallel_suggestion` | none |
| 8 | /start, finish a brief, Send my brief | `generate_lead` | `lead_type` project_planner, `service` the planner code (for example identity) |
| 9 | /brand-pulse, answer to the result | `brand_pulse_complete` | none |
| 10 | /careers, apply | `job_application` | none |
| 11 | An article, newsletter signup | `newsletter_signup` | none |
| 12 | Any "Book a discovery call" link | `discovery_call_click` | `page_path` the page you clicked on |
| 13 | /partners, a call to action; then Copy text | `partner_cta_click`, `partner_copy_intro` | `action` and `location` on the first |
| 14 | Any page above 1080px wide, the header's "Plan your project" | `header_cta_click` | `location` header |
| 15 | Any page at 1080px wide or less, the menu button | `menu_open` | none |
| 16 | Homepage hero, the image or "View project" | `hero_project_click` | `project` the slug, `source` image or caption |
| 17 | Homepage hero, the Pause button, twice | `hero_pause_toggle` | `state` paused, then playing |
| 18 | Homepage (02) What we do, open a service row | `home_wwd_service_open` | `service` the slug |
| 19 | Homepage (02) What we do, a discipline word (at 1080px or less, a tap) | `home_wwd_word_click` | `discipline`, `has_work`, `layout` desktop or phone |
| 20 | Homepage (02) What we do, "<Service name> in detail" | `home_service_click` | `service` the slug |
| 21 | Homepage (03) Proof above 1080px wide, a promise in the index | `proof_index_click` | `promise` |
| 22 | Homepage (04) Start, a chip, twice | `home_start_chip` | `service` the planner id, `selected` true, then false |
| 23 | Homepage (04) Start, "Plan your project" | `home_start_plan_click` | `services_count` |
| 24 | /start?from=home_start (the planner opens on question 1) | `planner_view` | `entry_placement` home_start, `preselected_count` 0, `opened_on` step_1 |
| 25 | /start?service=identity,website | `planner_view` | `entry_placement` direct, `preselected_count` 2, `opened_on` step_2 |
| 25b | Homepage (04) Start, two chips, then "Plan your project" (the planner runs in the sheet) | `planner_view`, then `planner_step_view` and `planner_step_answer` for question 1, then `planner_step_view` for question 2 | `entry_placement` home_start, `preselected_count` 2, `opened_on` home_sheet; the brief records attribution.entryPlacement home_start and n8n gets started on the press |
| 26 | /start, each question in turn | `planner_step_view` | `step_number` 1 to 5, `step_id` needs, start, goal, priorities, timing, `total_steps` 5 (4, without priorities, when "I need help defining the work" is chosen) |
| 27 | /start, Continue on each question | `planner_step_answer` | `step_number` and `step_id` of the question just answered |
| 28 | /start, the finished brief | `planner_brief_view` | `primary_service` the main service id (for example identity) |
| 29 | The brief, "Choose a time for your call" | `planner_call_click` | `primary_service` |
| 30 | The brief, "Send my brief" (the form opens) | `planner_send_open` | none |
| 31 | Any question, "Rather talk now? Book a discovery call" | `planner_skip_to_call`, and `discovery_call_click` (row 11) just before it | `step_id` of the question left from |
| 32 | /work?for=food-and-drink, "How we work with coffee and tea brands" under the invitation row; then the same on the homepage (01) Selected work with Food and drink chosen; then the Industry link on /work/kave | `industry_link_click` | `industry` coffee-tea, `from` work, then home, then case_study |
| 33 | An associate piece (/work/<slug> of a Studio Associate), "How we work with specialists" in the band | `associate_band_click` | `associate` the associate's slug |
| 34 | /about, a row in the Studio Associates block | `associate_row_click` | `associate` the associate's slug |
| 35 | /work, the view switch: "Index", then "Grid" | `work_view_switch` | `view` index, then grid |
| 36 | /work, a project in the Grid, then (after Back) one in the Index (?view=index) | `work_project_click` | `project` the slug, `view` grid, then index; nothing from the homepage rows |
| 37 | /approach, "Stack them" under the six AI outputs, twice (only while APPROACH_DEMO_LIVE is on) | `approach_stack_toggle` | `state` stacked, then grid |
| 38 | /approach, "Plan your project" in the closing call to action | `planner_view` | `entry_placement` approach (the brief records attribution.entryPlacement approach) |

## Network panel: what each collect request contains

In the browser's developer tools, Network, filter by `collect`. Each hit is a request to `…google-analytics.com/g/collect`; its parameters are in the query string, or one hit per line in the request body when several are batched.

- [ ] The first page: one hit with `en=page_view`, `dl` the full address, `dt` the page title, `ep.content_group` (for example `careers`) and `ep.page_path` (for example `/careers`). There is no second page view for the same page.
- [ ] Each click to another page: one more `en=page_view` with the new `dl`, `dt`, `ep.content_group` and `ep.page_path`.
- [ ] Every other event (`home_start_chip`, `generate_lead` and the rest) carries the same `dl`, `ep.content_group` and `ep.page_path` of the page it happened on, plus its own `ep.` parameters (for example `ep.lead_type=contact`).
- [ ] A `page_view` hit **without** `ep.content_group` is not the site's: it is GA's own history page view. Turn off "Page changes based on browser history events" (see Before you start).

## The planner funnel

Since 17 Dec 2026 the planner has no intro screen: every entry opens on question 1, or on question 2 when
services came with the link, so `opened_on` reads `step_1` or `step_2`. `intro` appears only in data from
before that date.

Since 19 Dec 2026 the homepage (04) Start sheet runs the same planner in place. Its `planner_view` reads
`opened_on` home_sheet with `entry_placement` home_start; the rest of the funnel is the same events, in the
same order, as /start opened on question 1. A chip tap sends nothing to the funnel or n8n; the press on
"Plan your project" is question 1's Continue and the brief's started event.

On /start the n8n started event goes with the first answer or Continue, never on load, old `?begin=1`
links included (since 29 Dec 2026). So a `planner_view` with no answer after it has no row in Project
Briefs: that is expected, not a lost event.

Rows 24 to 31 are Google Analytics only: nothing about them goes to n8n. Each counts once per brief: go
Back to a question and forward again, and DebugView shows no second `planner_step_view` or
`planner_step_answer` for it. "Start again" begins a new brief, so its run counts again. None of them
carries a name, an email, a company, a note or any other text the visitor typed.

`planner_view` and the first question's `planner_step_view` fire as the page mounts, before the
tracker has read consent. They wait (funnelSender) and arrive a moment after the page view, in order.
In a strict region they arrive only once the visitor accepts analytics; without consent they never go.
Each funnel event also carries the shared page context (`page_location`, `page_path`, `page_title`,
`content_group`), as every event does. "Choose a time for your call" also sends the site wide
`discovery_call_click` (row 11) just before `planner_call_click`.

To read the drop-off, register these event parameters as custom dimensions (Admin, Custom definitions;
event scope): `entry_placement`, `opened_on`, `step_id`, `primary_service`, and as custom metrics or
dimensions `step_number`, `total_steps` and `preselected_count`. Then build a funnel exploration:
`planner_view`, `planner_step_view` with `step_number` 1, 2, 3, 4 and 5 (or by `step_id`),
`planner_brief_view`, `planner_call_click`, and `generate_lead` with `lead_type` project_planner.

## Check it never fires twice

- [ ] After any success message, reload the page: no second event.
- [ ] Go to another page and press Back, then Forward: no second event.
- [ ] Double click a submit button: one event, and the form sends once.

## Realtime

- [ ] Realtime, Event count by event name: each event above shows a count of 1 for your test.
- [ ] Realtime, Views by page title: your pages appear under their own titles, not the page you landed on.

## Afterwards

- [ ] Open `?hos_debug=0` (or close the tab).
- [ ] If you cleared the internal flag, open `?hos_internal=1` again.
- [ ] Delete the test entries in n8n and the inbox, and unsubscribe the test address.

Debug sessions are counted in reports like any visit. To keep them out, add a "Developer traffic" data filter in GA4 (Admin, Data filters) and set it to Active; DebugView still shows them.
