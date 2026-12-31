# Accessibility statement and test record

**English** · [简体中文](accessibility.zh-CN.md) · [Integration](integration.md)

Assist targets [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/). The project makes no conformance claim for the toolbar or sites that embed it. Open with Alt + Shift + A, navigate with Tab and Shift + Tab, and exit with Esc. In **Position**, use the direction buttons to move the panel or launcher without dragging.

## Automated evidence

After installing dependencies and Playwright browsers, run the following commands.

~~~sh
pnpm test
pnpm run test:firefox
pnpm run test:webkit
pnpm run test:a11y
~~~

- The [axe-core scan](../tests/accessibility.mjs) checks the demo page including its open shadow root in Chromium at 320 × 640 and 1440 × 900 CSS pixels. Each interface language is tested with launcher, panel, expanded settings, simulated reading with progress, high contrast and minimized states. The article remains Chinese.
- Local axe-core 4.14.1 scans returned zero violations and zero incomplete checks across 24 runs. The demo heading uses a line height of 1.6 to keep Chinese text within its background. Browser tests separately calculate contrast for the heading, body and link in four palettes.
- Six adjustment buttons use visible icons with localized names and tooltips. Check speech commands on a real device. The live region updates when speech status changes. Unavailable playback buttons expose their state while retaining keyboard focus. Esc is reserved for focused form controls.
- [Browser tests](../tests/browser.test.mjs) cover focus return, adjustment limits, a fully covered control, movement buttons, slider labels and units, sampled color ratios and increased spacing. Forced colors and reduced motion use browser emulation.
- The [zoom test](../tests/zoom.mjs) sets 400% site zoom in a temporary Chromium profile and verifies viewport width and pixel ratio. With settings expanded, it tabs through enabled controls and checks their bounds. Local runs reached 49 controls per language. Other browsers and OS magnification need separate testing.
- Definite violations fail the audit. Incomplete checks remain in the summary and JSON. Read accessibility-report.json locally or download the accessibility-report artifact from CI within 14 days. The PR comment links to the run summary.

## A and AA review checklist

Each row identifies a review task. A passing scan cannot establish conformance for a full page or journey.

| WCAG 2.2 | What to review |
| --- | --- |
| 1.1.1 | Check the launcher name, decorative icons and site image alternatives. |
| 1.2.1–1.2.5 | Site review for recorded and live media, captions and audio descriptions. Assist supplies no media player. |
| 1.3.1–1.3.3 | Inspect labels, reading order and instructions without visual cues. Range controls have a single label and unit-bearing value. |
| 1.3.4–1.3.5 | Rotate a device and verify site input purposes. The panel does not collect personal details. |
| 1.4.1–1.4.2 | Pressed controls show a check mark. Verify that voice playback starts deliberately and can be stopped. |
| 1.4.3–1.4.5 | Test sampled text contrast, 200% text resizing and images of text on each theme. |
| 1.4.10–1.4.12 | Check reflow, non-text contrast and spacing. Repeat the viewport test at actual 400% browser zoom. |
| 1.4.13 | Check caption dismissal, pointer movement over captions and persistence while reading. |
| 2.1.1–2.1.2, 2.1.4 | Tab through the controls in both directions. Check shortcut conflicts and exit paths. Global activation uses modifiers. |
| 2.2.1–2.2.2 | Check site timeouts, scrolling and moving content. Test speech pause, stop and reduced motion. |
| 2.3.1 | Review flashes on the host page and in embedded media. |
| 2.4.1–2.4.6 | Check bypass links, titles, focus order, link purpose, navigation alternatives and headings with the site owner. |
| 2.4.7, 2.4.11 | Verify focus rings, stepper limits, return focus and controls behind overlays. Repeat with sticky site headers. |
| 2.5.1–2.5.4 | Check single-pointer operation, cancellation, visible labels in names and motion activation. Review symbol-only controls manually. |
| 2.5.7–2.5.8 | Use position buttons without dragging. Check target dimensions and spacing on a touch device. |
| 3.1.1–3.1.2 | Check the page language and voice switching across translated sections. The host carries the toolbar language. |
| 3.2.1–3.2.4, 3.2.6 | Check predictable focus and input changes, consistent navigation, names and help across templates. |
| 3.3.1–3.3.4, 3.3.7–3.3.8 | Review site errors, labels, correction, transaction safeguards, repeated entry and accessible authentication. Test toolbar voice errors separately. |
| 4.1.2–4.1.3 | Use screen readers to verify names, roles, states, slider units and status messages without duplicate speech. |

## Manual verification and GB/T 37668-2019

For Chinese deployments, verify these topics against the applicable official text of GB/T 37668-2019. Clause-by-clause testing is pending.

| Area | Evidence needed |
| --- | --- |
| Perception | Compare normal, high contrast and forced-color modes. Check zoom, alternatives and reading order. |
| Operation | Complete tasks using keyboard, single taps and touch with a screen reader. Include dialogs and return navigation. |
| Understanding | Check instructions, speech errors and consistent names in both languages. |
| Compatibility | Inspect accessible names and values, then listen to focus and status announcements. |

Before starting or advancing speech, Assist checks the page’s Web Speech API queue. If it is speaking, pending or paused, Assist asks the user to retry later. Tests use simulated speech. OS screen readers can use separate channels that pages cannot reliably detect. If a site queues speech during Assist playback, stopping playback can also clear that shared queue. Use one speech source at a time.

With only the screen reader active, verify each focused control’s name, role, units and state. Start Assist for two sentences and check that the status is not repeated for each sentence. Pause, resume, stop and press Esc. Record any overlap, skipped speech or lost focus.

Device tests are pending for NVDA and JAWS on Windows, VoiceOver on macOS and iOS, TalkBack on Android and the screen readers used by your audience. Check launch, language switching, speech start and stop, private text, slider adjustments, exit and return focus. Listen for competing speech.

[Report a barrier](https://github.com/biss2006/assist/issues/new) with the revision, browser, OS, assistive technology version, locale, zoom, steps, expected and observed behavior. Remove private data first.
