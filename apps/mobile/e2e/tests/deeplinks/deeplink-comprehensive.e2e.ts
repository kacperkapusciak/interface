// Ported from .maestro/flows/deeplinks/deeplink-comprehensive.yaml
import { test } from '@e2e-dev/mobile'
import { expect } from 'e2e'
import { byId, openFirstLink, recoverWallet, start } from '../support/flows.ts'
import { testIds } from '../support/testIds.ts'

const WALLET = process.env.E2E_WALLET_ADDRESS
if (!WALLET) {
  throw new Error('Set E2E_WALLET_ADDRESS to the address of E2E_RECOVERY_PHRASE')
}

const LINKS = {
  onramp:
    `uniswap://app/fiatonramp?userAddress=${WALLET}&source=push`,
  widget:
    'uniswap://widget/#/tokens/ethereum/0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
  swap:
    `uniswap://redirect?screen=swap&userAddress=${WALLET}&inputCurrencyId=1-0x6B175474E89094C44Da98b954EedeAC495271d0F&outputCurrencyId=1-0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984&currencyField=input&amount=100`,
  tokenDetails:
    'uniswap://app/tokendetails?currencyId=10-0x6fd9d7ad17242c41f7131d257212c54a0e816691&source=push',
  transactionHistory:
    `uniswap://redirect?screen=transaction&fiatOnRamp=true&userAddress=${WALLET}`,
  invalid:
    'uniswap://invalid-path',
  moonpayOnramp:
    'uniswap://app/fiatonramp?source=push&moonpayOnly=true&moonpayCurrencyCode=usdc&amount=200',
  scantastic:
    'uniswap://scantastic?pubKey=%7B%22alg%22%3A%22RSA-OAEP-256%22%2C%22kty%22%3A%22RSA%22%2C%22n%22%3A%224X4nRAEZ8FWoVmoQ5KrxcssIR7XpdcVo_y7yD1SgmYuXekvHMIYuLxxkxVTjsyxj2s9jctIHOhZ-g96w4oM8-HXjCJG_v55w6FZyDskllcmaGeUlZFwWkiqZ-PKkHCWxCe_dZGvL33sazS_L8P3eAxXEPEJMG9p9lxsIlPp7ki0GSyVjq4rrHgW0lIz6qy6WqHbnyJWQAMSPnZTGM697ZCdkW_GTD3MyqitBwK5xNQN8Pxgbu6S7xbQglanYNBbeMYpJ3X1PDl37sp16YwPm6ryGaX1ESDPHa3M7-_we_yQEUQvtU5t2dd8chISJX8L1D7s8iNxM1LxG_nZTwKnccRPtrzKj-osBMbfCoU4fiNS2LC7q6zsyHxgDpeFlrV--iboQ9TsaQ7RGaFOSKs0l74_dt8GvX2JtNJ0ah8K__eNg9q0xBD8DTdeY2duMTEKJZIKgEyX0KUiRpsbsNmm_76iqhhZyYvcb6mwvNnVcXPg_TabX7lQEEippd7JTWVnF2LKzldlUonchQSsbLEUlN_ALa0Nuq6GG1MVJ0JjSsNMcpin6rH9fPzmDKkqzM2qvhdyuV66vkS82Wj9tQpqXL_jkRk7bQsDlB-HiVbzM2oNPk6or5u6p5tJni0th6BZm4z-sYgmMj3D5xHeusyap-8dmS9J4mXDxGLL_NloaHY8%22%2C%22e%22%3A%22AQAB%22%7D&uuid=28c01911-8e69-46e9-b2f0-f5e719bb714b&vendor=Apple&model=Macintosh&browser=Chrome',
}

test('deeplink-comprehensive', async ({ app, device, screen }) => {
  await start({ app, device })
  await recoverWallet({ app, screen })

  await openFirstLink({ device, screen }, LINKS.onramp, byId(screen, testIds.ForFormTokenSelected))
  await expect(byId(screen, testIds.ForFormTokenSelected)).toBeVisible()
  await expect(byId(screen, testIds.BuyFormAmountInput)).toBeVisible()
  await device.closeApp()

  await device.openLink(LINKS.widget)
  await expect(byId(screen, testIds.TokenDetailsHeaderText).first()).toHaveText(/^uniswap$/i)
  await device.closeApp()

  await device.openLink(LINKS.swap)
  await expect(byId(screen, testIds.SwapFormHeader)).toBeVisible()
  await expect(byId(screen, testIds.AmountInputIn)).toBeVisible()
  await expect(byId(screen, testIds.ChooseInputToken)).toBeVisible()
  await expect(byId(screen, testIds.ChooseOutputToken)).toBeVisible()
  await device.closeApp()

  await device.openLink(LINKS.tokenDetails)
  await expect(byId(screen, testIds.TokenDetailsHeaderText).first()).toBeVisible()
  await expect(byId(screen, testIds.TokenDetailsBuyButton)).toBeVisible()
  await device.closeApp()

  await device.openLink(LINKS.transactionHistory)
  await expect(byId(screen, testIds.ActivityContent)).toBeVisible()
  await device.closeApp()

  await device.openLink(LINKS.invalid)
  await expect(byId(screen, testIds.AccountHeaderAvatar)).toBeVisible()
  await device.closeApp()

  await device.openLink(LINKS.moonpayOnramp)
  await expect(byId(screen, testIds.ForFormTokenSelected)).toHaveText(/^usd coin$/i)
  await expect(byId(screen, testIds.BuyFormAmountInput)).toHaveText('200')
  await device.closeApp()

  await device.openLink(LINKS.scantastic)
  await expect(byId(screen, testIds.ScantasticConfirmationTitle)).toBeVisible()
  await expect(byId(screen, testIds.ScantasticDevice)).toHaveText(/^apple macintosh$/i)
  await expect(byId(screen, testIds.ScantasticBrowser)).toHaveText(/^chrome$/i)
  await device.closeApp()
})
