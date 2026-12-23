// Ported from .maestro/flows/onboarding/new-wallet.yaml
import { test } from '@e2e-dev/mobile'
import { expect } from 'e2e'
import { byId, confirmSkippedBiometrics, skipOnboardingScreens, start } from '../support/flows.ts'
import { testIds } from '../support/testIds.ts'

test('new-wallet', async ({ app, device, screen }) => {
  await start({ app, device })
  await byId(screen, testIds.CreateAccount).tap()
  // Skip is tappable before the username screen has finished sliding in; its field takes focus last.
  await expect(byId(screen, 'wallet-name-input')).toBeFocused()
  await skipOnboardingScreens(screen)
  await confirmSkippedBiometrics(screen)
  await expect(byId(screen, testIds.AccountHeaderAvatar)).toBeVisible()
})
