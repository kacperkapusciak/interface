# Maestro to e2e: Uniswap Wallet (iOS)

Ported for a side-by-side comparison. The original flows in `../.maestro` are unchanged and stay.

## Ported and raced

| Flow | Maestro 2.14.0 | e2e 0.26.1 |
| --- | --- | --- |
| onboarding/new-wallet | 32s | 11.8s |
| explore/favorite-token | 1m 18s | 37.7s |
| explore/filters-and-sorts | 56s | 26.1s |
| explore/search | 1m 6s | 34.4s |
| restore/restore-missing-seed | 2m 5s | 66.6s |
| restore/restore-new-device | 1m 19s | 41.6s |
| **Whole run, wall clock** | **7m 28s** | **3m 40s** |

One race on 2026-12-23: both tools at once on one Mac, two iPhone 17 simulators, iOS 27.2, no retries.

## Not raced

| Flow | Why |
| --- | --- |
| deeplinks/deeplink-comprehensive | Deep links do nothing in this keyless build, even when opened by hand. Ported, never passed. |
| portfolio/portfolio-chart-happy-path | An empty wallet has no chart. Ported, never passed. |
| portfolio/view-token-details, swap/swap-base | Need a funded wallet. Not ported. |

## Changes to the raced flows

`bench/make_maestro_flows.sh` writes an edited copy of the Maestro flows; the e2e tests do the same.

- The app relaunches after the wallet import. Before that, Maestro reads the home screen as empty on
  iOS 27.2 and every flow past onboarding fails. e2e reads it without the relaunch.
- The UNI search result is tapped by id. The text tap finds nothing in either tool.

e2e waits on specific elements where the flows use `waitForAnimationToEnd` and fixed pauses.

## Reproduce

macOS with Xcode 27.3, Node 22.23.4 for the app and Node 24 for e2e.

1. Install the monorepo with `bun install`. The public mirror lacks `tools/uniswap-nx`, so this branch
   drops it from the workspaces and from `nx.json`.
2. `cp e2e/bench/placeholder.env .env` in `apps/mobile`. Every key in it is fake. The app still loads
   prices and token search with them.
3. Run the repo's codegen (the `prepare` targets) and `pod install` in `apps/mobile/ios`. Do not run
   `nx run mobile:e2e:prepare`: it starts the whole Maestro suite on whichever simulator is booted.
4. `bench/build_ios.sh` builds the app to `.build/app/Uniswap.app` at the repo root.
5. Create two identical simulators and install the app on both.
6. In `apps/mobile/e2e`: `npm ci`, then `bench/make_maestro_flows.sh`.
7. Export `E2E_RECOVERY_PHRASE` and `E2E_WALLET_ADDRESS` for a new, empty wallet. The well-known test
   phrases do not work: their accounts are delegated, and a smart wallet sheet covers the home screen.
8. `MAESTRO_BIN=<maestro 2.14.0> bench/race.sh ios <maestro-udid> <e2e-udid>`.

The logs and timestamps of the published race are in `bench/results`.

`build_ios.sh` and these steps collect commands that were run by hand. They have not been run from a
clean checkout.

## iOS 27 crash

The app crashes on iOS 27 when linked against SDK 27 (no scene lifecycle), so `build_ios.sh` sets the
binary's SDK version to 26.4 with `vtool`. Both simulators run that same build.
