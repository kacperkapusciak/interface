import { readFileSync } from 'node:fs'

// The same generated file the Maestro flows load with `runScript: ../scripts/dist/testIds.js`
// (`bun run .maestro/scripts/tooling/generateTestIds.ts`), so both suites read one source of ids.
const source = readFileSync(new URL('../../../.maestro/scripts/dist/testIds.js', import.meta.url), 'utf8')

export const testIds: Record<string, string> = JSON.parse(source.slice(source.indexOf('{'), source.lastIndexOf('}') + 1))
