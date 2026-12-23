// Ported from .maestro/flows/restore/restore-missing-seed.yaml
import { test } from '@e2e-dev/mobile'
import { expect } from 'e2e'
import {
  byId,
  deleteSeedPhrase,
  enterRecoveryPhrase,
  openSeedPhraseTools,
  openSettings,
  RECOVERY_PHRASE,
  recoverWallet,
  start,
  tapUntil,
} from '../support/flows.ts'
import { testIds } from '../support/testIds.ts'

const WRONG_PHRASE = 'purchase arrest rotate cave alone walk naive claim day tube pact soap'

test('restore-missing-seed', async ({ app, device, screen }) => {
  const text = (value: string) => screen.getByText(value, { visible: true })
  const next = byId(screen, testIds.Continue)

  await start({ app, device })
  await recoverWallet({ app, screen })
  await openSeedPhraseTools(screen)
  await deleteSeedPhrase(screen)

  await app.restart()
  await expect(text('Restore your wallet')).toBeVisible()
  await tapUntil(byId(screen, 'cancel'), async () => !(await text('Restore your wallet').isVisible()))
  await openSettings(screen)
  await byId(screen, 'wallet-settings-recovery-phrase').tap()
  await expect(text('Restore your wallet')).toBeVisible()
  await next.tap()
  await expect(text('Select how to restore your wallet')).toBeVisible()
  await expect(byId(screen, 'onboarding-import-seed-phrase')).toBeVisible()
  await expect(byId(screen, 'restore-from-cloud')).toBeVisible()
  await expect(byId(screen, 'onboarding-view-private-keys')).toBeVisible()

  await byId(screen, 'restore-from-cloud').tap()
  await expect(next).toBeVisible()
  await enterRecoveryPhrase(screen, WRONG_PHRASE)
  await next.tap()
  await expect(text('Wrong recovery phrase')).toBeVisible()
  await byId(screen, 'onboarding-header-back').tap()

  await byId(screen, 'onboarding-import-seed-phrase').tap()
  await enterRecoveryPhrase(screen, WRONG_PHRASE)
  await next.tap()
  await expect(text('Wrong recovery phrase')).toBeVisible()
  await enterRecoveryPhrase(screen, RECOVERY_PHRASE)
  await next.tap()
  await expect(byId(screen, testIds.AccountHeaderAvatar)).toBeVisible()

  await openSeedPhraseTools(screen)
  await deleteSeedPhrase(screen)
  await app.restart()
  await expect(text('Restore your wallet')).toBeVisible()
  await tapUntil(byId(screen, 'cancel'), async () => !(await text('Restore your wallet').isVisible()))
  await openSettings(screen)
  await expect(byId(screen, 'wallet-settings-recovery-phrase')).toBeVisible()
  await expect(byId(screen, 'wallet-settings-private-keys')).toBeHidden()
  await byId(screen, 'wallet-settings-recovery-phrase').tap()
  await next.tap()
  await byId(screen, 'onboarding-view-private-keys').tap()
  await next.tap()
  await expect(byId(screen, 'view-native-private-key')).toBeHidden()
  await next.tap()
  await expect(byId(screen, 'view-native-private-key')).toBeVisible()
  await byId(screen, 'view-native-private-keys-on-copied').tap()
})
