#!/usr/bin/env bash
# Runs a script in headless Blender and waits for it. usage: run.sh script.py args...
# The Store build of Blender can only be started through its launcher, which returns early
# and hides output, so wait for a marker file and print the log.
B="${BLENDER:-$LOCALAPPDATA/Microsoft/WindowsApps/blender-launcher.exe}"
export BLENDER_DONE="$(cygpath -m "$(mktemp -u)")"
script="$(cygpath -m "$(realpath "$1")")"; shift
wrap="$(cygpath -m "$(mktemp --suffix=.py)")"
cat > "$wrap" <<PY
import sys, os, traceback, runpy
log = open(os.environ['BLENDER_DONE'] + '.log', 'w', buffering=1)
sys.stdout = sys.stderr = log
try: runpy.run_path(r'$script', run_name='__main__')
except BaseException: traceback.print_exc()
log.flush(); open(os.environ['BLENDER_DONE'], 'w').close(); os._exit(0)
PY
"$B" -b --factory-startup -P "$wrap" -- "$@" >/dev/null 2>&1
for _ in $(seq 1200); do [ -f "$BLENDER_DONE" ] && break; sleep .25; done
cat "$BLENDER_DONE.log"
