# digiKam Batch Queue Manager, Custom Script, PNG output. POSIX shell.
# Set the destination to a new filename in a separate album.
result=$(python3 -I "$HOME/PixelStudio/generate.py") || exit 1
[ -n "$result" ] && [ -f "$result" ] || exit 1
[ "$INPUT" != "$OUTPUT" ] || exit 1
python3 -I -c 'from PIL import Image; import sys; Image.open(sys.argv[1]).save(sys.argv[2], format="PNG")' "$result" "$OUTPUT"
