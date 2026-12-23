// Ported from .maestro/shared-flows/*.yaml
import type { MobileFixtures } from '@e2e-dev/mobile'
import type { Locator, Screen, TestFixtures } from 'e2e'
import { expect } from 'e2e'
import { testIds } from './testIds.ts'

type App = TestFixtures['app']
type Device = MobileFixtures['device']

const phrase = process.env.E2E_RECOVERY_PHRASE
if (!phrase) {
  throw new Error('Set E2E_RECOVERY_PHRASE, the same variable the Maestro flows read')
}
export const RECOVERY_PHRASE = phrase

export const byId = (screen: Screen, id: string) => screen.getByTestId(id, { visible: true })

// The app drops taps while a sheet, alert or screen is still moving, though the control is already
// visible. Tap again until the outcome shows; the tap is skipped once it has.
export async function tapUntil(target: Locator, outcome: () => Promise<boolean>): Promise<void> {
  await expect(async () => {
    if (!(await outcome())) {
      await target.tap({ timeout: 2_000 })
    }
    await expect.poll(outcome, { timeout: 2_000 }).toBe(true)
  }).toPass({ timeout: 20_000 })
}

// start.yaml
export async function start({ app, device }: { app: App; device: Device }): Promise<void> {
  await device.clearKeychain()
  await app.clearState()
  await app.open()
}

// biometrics-confirm.yaml
export async function confirmSkippedBiometrics(screen: Screen): Promise<void> {
  await byId(screen, testIds.Confirm).tap({ timeout: 10_000 })
}

// The native SwiftUI field; its container carries the same test id.
export const phraseInput = (screen: Screen) => screen.getByRole('textbox', { visible: true }).first()

export async function enterRecoveryPhrase(screen: Screen, value: string): Promise<void> {
  await phraseInput(screen).fill(value)
}

// The three skippable onboarding screens (unitag or backup, notifications, Face ID) share one test
// id, which the button and its label both carry. Wait for each screen's own title, so a tap cannot
// land on the screen that is still sliding out.
export async function skipOnboardingScreens(screen: Screen): Promise<void> {
  const skip = byId(screen, testIds.Skip).first()
  await skip.tap()
  for (const title of ['Turn on notifications', 'Protect your wallet']) {
    await screen.getByText(title, { visible: true }).waitFor()
    await skip.tap()
  }
}

// recover-fast.yaml
// The relaunch at the end mirrors bench/make_maestro_flows.sh, so both suites do the same work.
export async function recoverWallet({ app, screen }: { app: App; screen: Screen }): Promise<void> {
  await byId(screen, testIds.ImportAccount).tap({ timeout: 30_000 })
  await byId(screen, testIds.OnboardingImportSeedPhrase).tap()
  await enterRecoveryPhrase(screen, RECOVERY_PHRASE)
  await byId(screen, testIds.Continue).tap()
  await screen.getByTestId(testIds.SelectWalletScreenLoaded).waitFor({ timeout: 60_000 })
  // The phrase screen's Continue is still there while this screen slides in.
  await expect(byId(screen, testIds.Continue)).toHaveCount(1)
  await byId(screen, testIds.Continue).tap()
  await skipOnboardingScreens(screen)
  await confirmSkippedBiometrics(screen)
  const home = byId(screen, testIds.AccountHeaderAvatar)
  await home.waitFor()
  await app.restart()
  await home.waitFor()
}

// navigate-to-explore.yaml
export async function goToExplore(screen: Screen): Promise<void> {
  await byId(screen, testIds.ExploreTab).tap()
  await byId(screen, testIds.ExploreSearchInput).waitFor()
}

export async function openSettings(screen: Screen): Promise<void> {
  const settings = byId(screen, testIds.AccountHeaderSettings)
  await tapUntil(settings, () => screen.getByText('Privacy and security', { visible: true }).first().isVisible())
}

// delete-seed-phrase.yaml, up to the open accordion
export async function openSeedPhraseTools(screen: Screen): Promise<void> {
  await openSettings(screen)
  const devModal = byId(screen, 'app-settings-dev-modal')
  await screen.scrollUntilVisible(devModal)
  await devModal.tap()
  await byId(screen, 'seed-phrase-private-keys-accordion').tap()
}

export async function deleteAndConfirm(screen: Screen, buttonId: string): Promise<void> {
  const confirm = screen.getByRole('button', 'Delete', { visible: true, exact: true })
  await tapUntil(byId(screen, buttonId), () => confirm.isVisible())
  await confirm.tap()
  await confirm.waitFor({ state: 'hidden' })
}

export async function deleteSeedPhrase(screen: Screen): Promise<void> {
  await deleteAndConfirm(screen, 'delete-seed-phrase-button')
}

// iOS asks before it lets a link open the app. The simulator remembers the answer, so the prompt
// shows for the first link only (`tapOn: { text: "Open", optional: true }` in the flows).
export async function openFirstLink(
  { device, screen }: { device: Device; screen: Screen },
  url: string,
  landed: Locator,
): Promise<void> {
  await device.openLink(url)
  const open = screen.getByRole('button', 'Open', { visible: true })
  await open.or(landed).first().waitFor()
  if (await open.isVisible()) {
    await open.tap()
  }
}
