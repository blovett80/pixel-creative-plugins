#!/bin/sh
# POSIX external editor. The supplied source TIFF is intentionally left untouched.
result=$(python3 -I "$HOME/PixelStudio/generate.py") || exit 1
[ -n "$result" ] || exit 0
exec rawtherapee "$result"
