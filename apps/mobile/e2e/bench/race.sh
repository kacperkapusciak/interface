#!/usr/bin/env bash
# Records Maestro and e2e running the same Maestro flows at the same moment, each on its own identical
# device, for a side-by-side video.
#
# Usage: bench/race.sh ios <maestro-sim-udid> <e2e-sim-udid>
#        bench/race.sh android <maestro-emulator-serial> <e2e-emulator-serial>
#        bench/race.sh android <emulator-serial> <emulator-serial> --sequential
#
# --sequential records one run after the other instead of both at once (the same device may serve
# both). Two Android emulators at once roughly halve each other's speed, which skews the race;
# each run then gets the machine to itself, as in bench/run.sh, and the video lines them up at
# their starts.
#
# Writes bench/race/<platform>/{maestro,e2e}.mov (.webm on Android), their logs, rec-*.log (recorder start times), and
# times.json.
set -uo pipefail

platform="$1"
maestro_dev="$2"
e2e_dev="$3"
app=com.uniswap.mobile.dev
: "${E2E_RECOVERY_PHRASE:?set E2E_RECOVERY_PHRASE}" "${E2E_WALLET_ADDRESS:?set E2E_WALLET_ADDRESS}"
# Both tools run exactly these flows; Maestro in this order, e2e sorted by path.
flows=(${RACE_FLOWS:-onboarding/new-wallet explore/favorite-token explore/filters-and-sorts explore/search restore/restore-missing-seed restore/restore-new-device})
out="bench/race/$platform"
# RACE_ONLY=<tool> re-records only that tool in a --sequential race and keeps the other's files.
if [[ -z "${RACE_ONLY:-}" ]]; then rm -rf "$out"; fi
mkdir -p "$out"
now() { perl -MTime::HiRes=time -e 'printf "%.3f", time'; }

# Each recorder's start gets a timestamp. It only narrows where the sync mark below is in the
# video: a recorder writes frames only when the screen changes and starts a moment after it says.
stamp() { while IFS= read -r line; do echo "$(now) $line"; done; }
record() { # <device> <tool>
  if [[ "$platform" == ios ]]; then
    xcrun simctl io "$1" recordVideo --codec=h264 --force "$out/$2.mov" 2> >(stamp > "$out/rec-$2.log") &
  else
    # The emulator records its display on the host; `adb shell screenrecord` would encode inside
    # the device and slow down the app and both test runners.
    echo "$(now) Recording started" > "$out/rec-$2.log"
    adb -s "$1" emu screenrecord start --time-limit 1800 --fps 30 --bit-rate 8M "$PWD/$out/$2.webm" > /dev/null
    sleep 0.1 &
  fi
}
stop_recording() { # <device> <tool> <pid>
  if [[ "$platform" == ios ]]; then
    kill -INT "$3"
    wait "$3" 2> /dev/null
  else
    adb -s "$1" emu screenrecord stop > /dev/null
    sleep 2
  fi
}
close_app() {
  if [[ "$platform" == ios ]]; then xcrun simctl terminate "$1" "$app" 2> /dev/null
  else adb -s "$1" shell am force-stop "$app"; fi
}
open_app() {
  if [[ "$platform" == ios ]]; then xcrun simctl launch "$1" "$app" > /dev/null
  else adb -s "$1" shell am start -n "$app/.MainActivity" > /dev/null; fi
}

if [[ "$platform" == ios ]]; then e2e_env=IOS_DEVICE; else e2e_env=ANDROID_DEVICE; fi
if [[ "$platform" == android ]]; then
  # A plain emulator has no display cutout, so apps draw under the Pixel frame's camera hole.
  # Emulate a hole cutout, as a real Pixel has, so content stays clear of it.
  for dev in "$maestro_dev" "$e2e_dev"; do
    adb -s "$dev" shell cmd overlay enable-exclusive --category com.android.internal.display.cutout.emulation.hole
  done
fi
maestro_flows=(); e2e_files=()
for f in "${flows[@]}"; do
  maestro_flows+=("bench/maestro/flows/$f.yaml")
  e2e_files+=("tests/$f.e2e.ts")
done
run_tool() { # <tool> <device>
  if [[ "$1" == maestro ]]; then
    "${MAESTRO_BIN:-$HOME/.maestro/bin/maestro}" --udid "$2" --platform "$platform" test -e CI=true -e PLATFORM="$platform" -e E2E_RECOVERY_PHRASE="$E2E_RECOVERY_PHRASE" -e E2E_WALLET_ADDRESS="$E2E_WALLET_ADDRESS" "${maestro_flows[@]}" > "$out/maestro.log" 2>&1
  else
    env "$e2e_env=$2" node_modules/.bin/e2e run "${e2e_files[@]}" --target "$platform" \
      --workers 1 --retries 0 > "$out/e2e.log" 2>&1
  fi
  echo "$? $(now)" > "$out/$1.done"
}

if [[ "${4:-}" == --sequential ]]; then
  for tool in ${RACE_ONLY:-maestro e2e}; do
    if [[ "$tool" == maestro ]]; then dev="$maestro_dev"; else dev="$e2e_dev"; fi
    record "$dev" "$tool"
    rec=$!
    sleep 2
    # Sync mark: the app closes, then opens again at a recorded moment; the launch is a sharp
    # scene change in the video to align the two videos on.
    close_app "$dev"
    sleep 4
    echo "$(now)" > "$out/$tool.sync"
    open_app "$dev"
    sleep 4
    echo "$(now)" > "$out/$tool.start"
    run_tool "$tool" "$dev"
    # The emulator's recording can trail the device by several seconds; keep recording until the
    # run's last screens are in it.
    if [[ "$platform" == android ]]; then sleep 15; else sleep 2; fi
    stop_recording "$dev" "$tool" "$rec"
  done
  sync_m=$(cat "$out/maestro.sync")
  sync_e=$(cat "$out/e2e.sync")
  start_json="{ \"maestro\": $(cat "$out/maestro.start"), \"e2e\": $(cat "$out/e2e.start") }"
else
  record "$maestro_dev" maestro
  rec_m=$!
  record "$e2e_dev" e2e
  rec_e=$!
  sleep 2

  # Sync mark: the app closes on both devices, then opens again at a recorded moment. The launch
  # is a sharp scene change in each video to align the two videos on.
  close_app "$maestro_dev"
  close_app "$e2e_dev"
  sleep 4
  sync_m=$(now)
  open_app "$maestro_dev" &
  launch_m=$!
  sync_e=$(now)
  open_app "$e2e_dev" &
  launch_e=$!
  wait "$launch_m" "$launch_e"
  sleep 4

  start_json=$(now)
  run_tool maestro "$maestro_dev" &
  run_m=$!
  run_tool e2e "$e2e_dev" &
  run_e=$!
  wait "$run_m" "$run_e"

  sleep 2
  stop_recording "$maestro_dev" maestro "$rec_m"
  stop_recording "$e2e_dev" e2e "$rec_e"
fi

cp .e2e/report.json "$out/e2e-report.json"
read -r m_exit m_end < "$out/maestro.done"
read -r e_exit e_end < "$out/e2e.done"
cat > "$out/times.json" << EOF
{
  "platform": "$platform",
  "start": $start_json,
  "sync": { "maestro": $sync_m, "e2e": $sync_e },
  "maestro": { "end": $m_end, "exit": $m_exit },
  "e2e": { "end": $e_end, "exit": $e_exit }
}
EOF
cat "$out/times.json"
