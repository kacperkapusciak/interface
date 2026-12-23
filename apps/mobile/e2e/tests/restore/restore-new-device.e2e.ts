// Ported from .maestro/flows/restore/restore-new-device.yaml
import { test } from '@e2e-dev/mobile'
import { expect } from 'e2e'
import {
  byId,
  deleteAndConfirm,
  deleteSeedPhrase,
  enterRecoveryPhrase,
  openSeedPhraseTools,
  phraseInput,
  RECOVERY_PHRASE,
  recoverWallet,
  start,
} from '../support/flows.ts'
import { testIds } from '../support/testIds.ts'

test('restore-new-device', async ({ app, device, screen }) => {
  const next = byId(screen, testIds.Continue)

  await start({ app, device })
  await recoverWallet({ app, screen })
  await openSeedPhraseTools(screen)
  await deleteSeedPhrase(screen)
  await deleteAndConfirm(screen, 'delete-private-keys-button')

  await app.restart()
  await expect(screen.getByText('Recover your wallet', { visible: true })).toBeVisible()
  await expect(next).toBeVisible()
  await expect(byId(screen, 'cancel')).toBeHidden()
  await next.tap()

  const manual = screen.getByText('Enter recovery phrase', { visible: true })
  await manual.or(phraseInput(screen)).first().waitFor()
  if (await manual.isVisible()) {
    await manual.tap()
  }
  await enterRecoveryPhrase(screen, RECOVERY_PHRASE)
  await next.tap()
  await expect(byId(screen, testIds.AccountHeaderAvatar)).toBeVisible()
})
