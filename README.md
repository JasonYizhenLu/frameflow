# Frameflow · Turn a recording into a process

Run `python3 serve.py` here and open http://127.0.0.1:8791/. Import a seekable, browser-decodable screen video (WebM recommended), tune the change threshold and extract. Edit step labels, remove false positives, add missed steps at the playhead and export JSON, Markdown or a standalone illustrated guide. Changing the threshold and rerunning replaces the draft.

The 13-second synthetic coding session has five annotated scenes. New files use real pixel comparisons on up to 480 samples and stop at 50 steps. This detects visual transitions, not intent or exact mouse actions. Short actions or low-contrast edits can be missed.

Optional local labels overwrite current labels. **Read text** requires Tesseract with English installed on PATH. **Local AI** needs Ollama with a local vision model, e.g. `ollama pull gemma3:4b`. Run Ollama on its default local port. Set VISION_MODEL to change the locally installed model. These buttons send selected frames to the local helper only. Inspect suggestions before use. No cloud inference, transcription or automatic PII removal. Use authorized, sanitized recordings only. Visual exports contain screenshots.

The static version supports sampling and export without the Python helper. Use the local server for OCR / vision. All demos use synthetic data.

## Preview

![Product screenshot](preview.png)

## Development

To reproduce the sample run `python3 make_sample.py` from this directory on Linux with Pillow, DejaVu fonts and FFmpeg with VP9 support. To run the browser smoke test install Python Playwright and Chromium, start serve.py, then run `python3 test_flow.py` in another terminal.
