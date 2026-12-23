import type { E2EConfig } from 'e2e'
import { mobile } from '@e2e-dev/mobile'

// Ported from ../.maestro. The build is the `Dev` configuration with IS_E2E_TEST=true, the
// app id the Maestro flows use.
export default {
  tests: ['tests/**/*.e2e.ts'],
  targets: [
    {
      name: 'ios',
      engine: mobile({ platform: 'ios', device: process.env.IOS_DEVICE ?? 'uni-e2e' }),
      app: {
        bundleId: 'com.uniswap.mobile.dev',
        appPath: process.env.IOS_APP ?? '../../../.build/app/Uniswap.app',
        // start.yaml: `permissions: { contacts: unset, notifications: unset }`
        permissions: { contacts: 'reset' },
      },
    },
  ],
  workers: 1,
  timeout: 180_000,
  assertionTimeout: 15_000,
} satisfies E2EConfig
