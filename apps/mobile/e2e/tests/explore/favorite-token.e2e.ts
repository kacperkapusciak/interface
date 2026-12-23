// Ported from .maestro/flows/explore/favorite-token.yaml
import { test } from '@e2e-dev/mobile'
import { expect } from 'e2e'
import { byId, goToExplore, recoverWallet, start } from '../support/flows.ts'
import { testIds } from '../support/testIds.ts'

test('favorite-token', async ({ app, device, screen }) => {
  await start({ app, device })
  await recoverWallet({ app, screen })
  await goToExplore(screen)

  await byId(screen, testIds.ExploreSearchInput).tap()
  await byId(screen, testIds.ExploreSearchInput).fill('USDC')
  await byId(screen, 'token-option-1-USDC').tap()
  await expect(byId(screen, testIds.TokenDetailsHeaderText).first()).toBeVisible()

  await byId(screen, testIds.TokenDetailsFavoriteButton).tap()
  await byId(screen, testIds.Back).tap()
  await expect(byId(screen, testIds.TokenDetailsHeaderText).first()).toBeHidden()
  await byId(screen, testIds.Back).tap()

  const favorite = byId(screen, `${testIds.FavoriteTokenCardPrefix}USDC`)
  await expect(byId(screen, testIds.FavoriteTokensHeader)).toBeVisible()
  await expect(favorite).toBeVisible()

  await favorite.tap()
  await byId(screen, testIds.TokenDetailsFavoriteButton).tap()
  await byId(screen, testIds.Back).tap()
  await expect(byId(screen, testIds.ExploreSearchInput)).toBeVisible()
  await expect(favorite).toBeHidden()
})
