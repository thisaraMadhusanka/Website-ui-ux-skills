---
name: live-free-data-web-app
description: "Live free-data web app playbook \u2014 probe free no-key sources, label live vs snapshot, verify the live site."
---

# Live Free-Data Web Apps

## Probe the source before you build

- Probe every data source for coverage at the exact place before you build on it.

- Check a radar tile for rain pixels at the place and zoom you need and reject a source that returns no coverage there.

- Check whether a public feed or alert endpoint exists before you promise live warnings or news from it.

- Choose a second source for each layer that can fail so one outage does not leave the app blank. For warnings, merge independent official sources instead of treating the second source as fallback only, because a fresh fetch time proves the fetch ran and not that the source was complete, and one official endpoint can lag or omit an alert another official feed already carries.

- Dedupe merged warnings by level, kind and expiry, filter out expired ones, and order by severity. Parse level words on word boundaries so a word like Prepared is never read as a colour level it merely contains.

- Treat a failure of one merged source as non-fatal and keep showing the other source. Space out repeated fetches to a small official feed so testing does not trip its rate limit.

- Prefer image tiles for map layers when fetch-based layers keep failing on a phone while image layers load.

- Keep the app free of API keys and billing by using no-key sources and by refusing to hide a secret in static site code.

## Label live data honestly

- Show a Live label only when the newest data is inside the normal lag for that source.

- Show the snapshot date beside any fallback data and label it Snapshot in the same place the user reads the value.

- Remove an expired warning when no live feed can replace it and show no active warnings instead.

- Dim or clear the Live label when the user views an older frame and restore it only on the newest frame.

- Rebuild the frame list on a timer and when the tab returns so a stale list cannot keep repeating old frames.

## Make refresh survive a hung request

- Give every fetch a short timeout and treat a timed out fetch as a failed fetch.

- Send each refresh with cache disabled so a stale response cannot pose as fresh data.

- Clear the refresh flag when a request ends for any reason so one hung request cannot block later refreshes.

- Add a watchdog that forces a fresh fetch when the displayed data grows older than the refresh interval plus a small margin.

- Report which layer failed and which fallback is showing instead of failing silently.

## Test time boundaries and gap fill

- Simulate the timeline just before and just after midnight and at every block edge the app uses. Appending model gap fill frames must never stretch the displayed window past its stated block, so trim the combined observed and model list to that block and cap the frame count.

- Render a model estimate grid as one continuous interpolated field that fades at its bounds. Per point discs or cells saturate into a hard-edged mosaic when the modelled weather is widespread, so test that widespread case and not only a sparse one.

- Check the longest timeline label in every language the app offers at phone width. Shorten redundant prefixes and allow ellipsis before a translated label clips off both edges.

## Prove the scheduled updater actually runs

- Verify the stored fetch time advances after a scheduled run before you call the app self-updating. A workflow file in the repo and a fresh looking page do not prove the schedule fired, and hosted schedules can run late or irregularly.

- Expect a push of a workflow file to be blocked when the connected app lacks workflow permission. Keep a page-side merge or another route that stays correct without it, give the user the exact paste and run steps for the blocked file, and say plainly which part is still theirs.

- Check that an older scheduled job cannot overwrite newer merged data with a single-source copy. The page must still add anything the stored copy is missing.

## Check standing rules before each push

- Keep a short written list of the standing rules for the app and read it before every push.

- Re-check each rule that a user already corrected once because those rules regress first.

- Test the exact town, the exact zoom, the exact colour and the exact path the user named instead of a nearby default.

- Keep the push on hold when the user asked for a hold and push only after an explicit go ahead.

- Deliver screenshots as a clean set from a browser and keep phone screenshots for diagnosis only.

## Verify on the live site before you claim a fix

- Test the deployed live URL on desktop and on a phone-sized view before you claim a fix works.

- State plainly what you verified live and what you could not verify in your own test environment.

- Treat the user phone check as the real test when your sandbox cannot load live tiles or reach a live feed.

- Check the map, the radar at several zooms, the timeline, the search, the language toggle and the bot or news section on every live pass.

- Ask the user to confirm a fix that only a phone can prove instead of marking it passed yourself.

## Available connectors

- [GitHub](/opt/hatch/connectors/github/CONNECTOR.md) for pushing code and files to the repository that serves the live site.

- [Vercel](/opt/hatch/connectors/vercel/CONNECTOR.md) for deploying a web app and inspecting deployments and logs.

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Websites

- [Open-Meteo](https://open-meteo.com/) for free no key weather data. Carry the place coordinates into `browser.browse` and verify the current and forecast values match the live site.

- [RainViewer](https://www.rainviewer.com/) for free radar frames. Carry the place into `browser.browse` and verify that radar echoes actually cover that place before you build on it.

## Alternatives for better results

- Offer a labelled snapshot fallback when a live source is down instead of leaving a layer blank.

- Offer a second radar or basemap source when the first source has no coverage at the place.

- Offer a rule based bot that answers from live app data when a real AI chat would need a key hidden in static code.

- Offer a regular check every few months because a free service can change or close with no notice.
