// Ported from .maestro/flows/explore/filters-and-sorts.yaml
import { test } from '@e2e-dev/mobile'
import { expect } from 'e2e'
import { byId, goToExplore, recoverWallet, start } from '../support/flows.ts'

test('filters-and-sorts', async ({ app, device, screen }) => {
  await start({ app, device })
  await recoverWallet({ app, screen })
  await goToExplore(screen)

  const all = byId(screen, 'explore-filter-chain-all')
  const ethereum = byId(screen, 'explore-filter-chain-1')
  await screen.scrollUntilVisible(all)
  await ethereum.tap()
  await expect(ethereum).toBeSelected()
  await all.tap()
})
