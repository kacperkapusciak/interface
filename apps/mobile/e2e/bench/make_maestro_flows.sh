#!/usr/bin/env bash
# Copies .maestro to bench/maestro with the changes the race needs. The e2e tests carry the same ones.
#   1. Relaunch after the wallet import: until then Maestro reads the home screen as empty on iOS 27.
#   2. Deep links use E2E_WALLET_ADDRESS, not Uniswap's private test wallet.
#   3. The UNI search result is tapped by id; the row is one button, so the text "UNI" matches nothing.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf maestro && cp -R ../../.maestro maestro
printf '\n- launchApp\n- extendedWaitUntil:\n    visible:\n      id: ${output.testIds.AccountHeaderAvatar}\n    timeout: 30000\n- waitForAnimationToEnd\n' >> maestro/shared-flows/recover-fast.yaml
sed -i '' 's/0xEEf806b3Cae8fcecAe1793EE1e0B2c738F61C6bB/${E2E_WALLET_ADDRESS}/g' maestro/flows/deeplinks/deeplink-comprehensive.yaml
python3 - <<'P'
p = 'maestro/flows/explore/search.yaml'
s = open(p).read()
old = '- tapOn:\n    text: "UNI"\n    index: 0\n'
assert s.count(old) == 1
open(p, 'w').write(s.replace(old, '- tapOn:\n    id: "token-option-1-UNI"\n'))
P
diff -r ../../.maestro maestro || true
