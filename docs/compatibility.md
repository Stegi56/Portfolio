# Compatibility and performance

The rules are in the root `AGENTS.md`. The fixed numbers are in `performance-budget.json` and the pinned browser
builds are in `test-browsers.json`. This file explains those rules, how to measure the budget, and what the tests
do not yet cover.

## Performance budget

BenchmarkIndex 264 is the score of Chrome DevTools' low-tier mobile calibration preset
([source](https://chromium.googlesource.com/devtools/devtools-frontend/+/HEAD/front_end/panels/mobile_throttling/CalibrationController.ts)).
It stands in for a fifth-percentile phone because it can be reproduced on any development machine. It is an
estimate, not a measured share of real phones, so keep the number fixed until the owner reviews it, even if
DevTools changes its preset. Higher scores mean faster devices.

The task limit covers all synchronous work the application causes on the main thread: initialization,
hydration, event handlers and their microtasks, animation callbacks, resize handling, cleanup, framework and
dependency work done for the application, and any layout or paint that application code forces. An animation or
network request may last many frames; only each blocking piece of work has to fit the limit. The 10 ms
per-frame target leaves the rest of the frame for the browser to render
([rendering performance](https://web.dev/articles/rendering-performance)).

To meet the budget, first remove repeated work and allocation, then split expensive work where the behaviour
allows it. Keep the artwork, density, motion and interactions as they are; lowering quality or loosening a
threshold does not meet the budget.

## Measuring the budget

The tests check behaviour, not timing. Passing tests do not show that the budget is met. Calibrated measurement
at BenchmarkIndex 264 has not been done, so report the budget as unverified until it is.

1. Build and serve the static site. Use a foreground Chrome tab on a quiet machine at 375×812, 768×1024 and
   1440×900. Record the browser version, host hardware, viewport and device pixel ratio.
2. Calibrate CPU throttling to BenchmarkIndex 264 with DevTools' low-tier mobile preset, after checking that the
   preset still targets 264. Record the score reached and the multiplier. A fixed 4× or 6× slowdown gives
   different results on different machines, so do not use one instead
   ([calibration guidance](https://developer.chrome.com/blog/devtools-grounded-real-world)).
3. Record a trace of each scenario three times, for at least 10 seconds where it applies: cold load, idle
   animation, continuous pointer movement, touch and re-entry recovery, scrolling, orientation and viewport
   changes, reduced motion, navigation, and cleanup. Include the first interaction and first frame.
4. Read the longest application task and the application work per frame. One task over the limit fails the
   scenario; an average does not hide it. If you suspect the recording itself caused it, record again and keep
   the explanation. Report missed frames separately from JavaScript time.

An automated timing check belongs in its own calibrated CI job with a fixed runner and browser, apart from the
parallel test jobs, because shared runners make tight timings noisy. Measure through browser traces and the
existing interfaces, not a custom benchmark.

## Browsers

Safari is out of scope because it cannot run on the Windows development machines or the Linux CI runners. Do not
block Safari visitors or add browser detection because of this. Testing a WebKit build on Windows or Linux does
not test the Safari app or iOS, so do not describe it as Safari coverage. Whether to add experimental WebKit tests
is open in the [WebKit coverage issue (#2)](https://github.com/Stegi56/Portfolio/issues/2).

The browser floors come from identifiable numeric-version usage in
[StatCounter data](https://gs.statcounter.com/browser-version-market-share/desktop/worldwide/), normalised within
each browser family. They are planning targets, not a statistical guarantee: rounded shares and unversioned
entries limit the evidence ([methodology](https://gs.statcounter.com/faq)). Firefox 115 is the older end of an
estimated 115 to 120 range.

Chrome 109 is below Next.js's documented Chrome 111 minimum
([Next.js supported browsers](https://nextjs.org/docs/app/getting-started/installation#supported-browsers)).
Passing tests show how the site behaves there; do not describe it as framework support. A mobile viewport in a
desktop browser does not test a mobile browser.

The site does not yet have a basic version for when JavaScript fails or is turned off. That is open in the
[no-JavaScript fallback issue (#1)](https://github.com/Stegi56/Portfolio/issues/1). Keep the current appearance
and motion until the owner approves a fallback.

## Test toolchain and coverage

Cypress 14.5.4 and TypeScript 5.9.2 are pinned because newer versions fail before any test runs on the browser
floors:

- Cypress 16's own interface fails on Chrome 109 before the site loads, because Chrome 109 lacks
  `Promise.withResolvers`.
- Cypress 14's loader needs the compiler API that TypeScript 7 removed, and its preprocessor passes options that
  TypeScript 6 rejects.

Chrome 109 runs with `--headless=new`. In the older headless mode Cypress 14 picks by default, smooth scrolling in
the embedded site fails.

Edge 120 does not run yet. On the Windows test machine its default headless mode crashes with `0xC0000005` before
any test, and its old headless mode starts without the page Cypress needs. Linux Edge has not been tried. This is
a launch failure, not a failing test, and it does not justify raising the Edge version. Remove the CI allowance
for Edge in the [Edge launch issue (#4)](https://github.com/Stegi56/Portfolio/issues/4) once pinned Edge passes
the full browser suite and the three-size visual check.

Firefox runs every shared test except two native touch and media checks, which need Chromium's debugging protocol
and are marked pending. The shared synthetic input checks do not replace them.

Firefox 115's Windows headless screenshots leave out the navigation bar's backdrop blur. The cause is not known.
Report it as a limitation; do not change the site's styling or the graphics settings to get a matching
screenshot ([Firefox 115 graphics setup](https://github.com/mozilla/gecko-dev/blob/esr115/gfx/thebes/gfxPlatform.cpp)).

Local runs of the pinned browsers have been on Windows only; they do not show that the Linux CI jobs pass.
