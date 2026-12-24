"""Reads sentences aloud with Kokoro, a free voice (Apache 2.0). Called by voice.mjs, with [{"text", "file"}] in stdin."""
import json
import os
import sys

import soundfile
from kokoro_onnx import Kokoro

folder = os.environ.get("KOKORO_DIR", "")
if not os.path.isfile(os.path.join(folder, "kokoro-v1.0.onnx")):
    sys.exit("KOKORO_DIR is missing. See videos/README.md")

kokoro = Kokoro(os.path.join(folder, "kokoro-v1.0.onnx"), os.path.join(folder, "voices-v1.0.bin"))
for sentence in json.load(sys.stdin):
    # The Spanish of Latin America
    samples, rate = kokoro.create(sentence["text"], voice="ef_dora", speed=1.0, lang="es-419")
    soundfile.write(sentence["file"], samples, rate)
