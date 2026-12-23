// Ported from .maestro/flows/portfolio/portfolio-chart-happy-path.yaml
import { test } from '@e2e-dev/mobile'
import { expect } from 'e2e'
import { byId, openFirstLink, recoverWallet, start } from '../support/flows.ts'
import { testIds } from '../support/testIds.ts'

test('portfolio-chart-happy-path', async ({ app, device, screen }) => {
  const period = (name: string) => byId(screen, `${testIds.PortfolioChartPeriodPrefix}${name}`)
  const selected = (name: string) => byId(screen, `${testIds.PortfolioChartSelectedPeriodPrefix}${name}`)
  const collapsed = byId(screen, testIds.PortfolioChartCollapsed)
  const expanded = byId(screen, testIds.PortfolioChartExpanded)
  const details = byId(screen, testIds.PortfolioChartDetailsScreen)

  await start({ app, device })
  await recoverWallet({ app, screen })
  await openFirstLink({ device, screen }, 'uniswap://e2e/override-gates?gates=profit_loss', collapsed)
  await expect(collapsed).toBeVisible()
  await expect(expanded).toBeHidden()
  await expect(details).toBeHidden()
  await expect(period('1w')).toBeHidden()

  await byId(screen, testIds.PortfolioChartToggle).tap()
  await expect(details).toBeVisible()
  await expect(expanded).toBeVisible()
  await expect(collapsed).toBeHidden()
  await expect(byId(screen, testIds.PortfolioPerformance)).toBeVisible()
  await expect(byId(screen, testIds.PortfolioChartDetailsMoreButton)).toBeVisible()
  for (const name of ['1h', '1d', '1w', '1m', '1y', 'all']) {
    await expect(period(name)).toBeVisible()
  }
  await expect(selected('1d')).toBeVisible()

  for (const name of ['1h', '1w', '1m', '1y', 'all', '1d']) {
    await period(name).tap()
    await expect(selected(name)).toBeVisible()
  }

  await byId(screen, testIds.Back).tap()
  await expect(details).toBeHidden()
  await expect(collapsed).toBeVisible()
  await expect(expanded).toBeHidden()
  await expect(period('1w')).toBeHidden()
})
