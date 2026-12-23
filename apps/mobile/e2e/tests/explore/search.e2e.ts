// Ported from .maestro/flows/explore/search.yaml
import { test } from '@e2e-dev/mobile'
import { expect } from 'e2e'
import { byId, goToExplore, recoverWallet, start } from '../support/flows.ts'
import { testIds } from '../support/testIds.ts'

test('search', async ({ app, device, screen }) => {
  await start({ app, device })
  await recoverWallet({ app, screen })
  await goToExplore(screen)

  const input = byId(screen, testIds.ExploreSearchInput)
  await input.tap()
  await input.fill('Uniswap')
  await byId(screen, 'token-option-1-UNI').tap()
  await expect(byId(screen, testIds.TokenDetailsHeaderText).first()).toBeVisible()
  await expect(byId(screen, testIds.TokenDetailsBuyButton)).toBeVisible()
  await byId(screen, testIds.Back).tap()

  await input.tap()
  const wallets = byId(screen, 'Wallets')
  if (await wallets.isVisible()) {
    await wallets.tap()
  }
  await input.clear()
  await input.fill('test')
  await byId(screen, 'test.uni.eth').tap()
  await expect(screen.getByText(/test/i, { visible: true }).first()).toBeVisible()
  await expect(byId(screen, testIds.Send)).toBeVisible()
})
