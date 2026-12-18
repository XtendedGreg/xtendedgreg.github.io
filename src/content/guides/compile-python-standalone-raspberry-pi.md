---
title: "Compiling Python to Standalone Executables & VENV Workflows on Raspberry Pi"
description: "Package Python scripts into standalone executables with PyInstaller inside a clean virtual environment, handle bundled assets properly, and compare freezing tools like cx_Freeze and Nuitka."
pubDate: 2025-08-25
topic: raspberry-pi
tags: ["python", "pyinstaller", "venv", "packaging", "raspberry-pi", "nuitka", "cx-freeze"]
type: project-guide
difficulty: beginner
sourceType: github-repo
youtubeId: QvbASIvYSw8
githubRepo: XtendedGreg/Compile-Python
hardware: ["Raspberry Pi", "Desktop/Laptop (for target-OS builds)"]
---

When sharing a Python utility with someone who doesn't have Python or your dependencies installed, "compiling" (more accurately **freezing** or **bundling**) packs your script, libraries, and interpreter into a single runnable executable. This guide covers clean `venv` isolation, building with **PyInstaller**, handling asset paths safely, and comparing alternatives.

## Script vs. Standalone Executable

| Aspect | Running `.py` Script | Frozen Executable |
| :--- | :--- | :--- |
| **Ease for Users** | Requires Python + `pip install` | Double-click and run |
| **Dependencies** | Can drift across machines | Locked inside bundle |
| **File Size** | A few KB | Tens to hundreds of MB (bundles interpreter) |
| **Startup Speed** | Immediate | Slightly slower in `--onefile` (self-extracts to temp dir) |
| **Portability** | Cross-platform source | Must build on the target OS (Windows, macOS, or Linux) |
| **AV False Positives** | Rare | Possible; report false flags via VirusTotal |

## Step 1: Isolate in a Clean Virtual Environment

Always build inside a fresh `venv` so PyInstaller does not accidentally bundle unrelated global packages and bloat your binary:

```bash
python -m venv venv

# Linux / macOS / Raspberry Pi OS
source venv/bin/activate

# Windows PowerShell/CMD
# venv\Scripts\activate

pip install pyinstaller requests
```

## Step 2: Handle Bundled Assets with `resource_path()`

In `--onefile` mode, PyInstaller extracts bundled data assets into a temporary folder referenced by `sys._MEIPASS`. Wrap relative asset lookups in a helper so your code works both during development and when frozen (as shown in `quote_app.py` in the companion repo):

```python
import os
import sys

def resource_path(relative_path):
    """Get absolute path to resource, works for dev and for PyInstaller."""
    try:
        base_path = sys._MEIPASS
    except Exception:
        base_path = os.path.abspath(".")
    return os.path.join(base_path, relative_path)
```

## Step 3: Build with PyInstaller

Package your GUI script (`quote_app.py`) into a standalone binary inside `dist/`:

```bash
pyinstaller --onefile --windowed --icon="logo.ico" --add-data="logo.ico:." quote_app.py
```

- `--onefile` — bundles everything into a single executable.
- `--windowed` — suppresses the background console window for GUI apps.
- `--icon="logo.ico"` — sets the application icon.
- `--add-data="logo.ico:."` — bundles the icon asset alongside your app. *(Use `;` instead of `:` as the separator on older Windows PyInstaller syntax if needed.)*

## Optimization Tips & Alternatives

- **Smaller binaries:** Always start from a minimal `venv`, and optionally pass `--upx-dir` to compress bundled binaries with UPX.
- **Faster launches:** Drop `--onefile` to use default one-directory mode (`dist/app/`), avoiding temp-directory unpacking on every run.
- **Antivirus false positives:** Test builds on [VirusTotal](https://www.virustotal.com) and submit false-positive reports to affected vendors.
- **Other tools worth evaluating:**
  - **`cx_Freeze`** — often faster startup times than PyInstaller.
  - **`Nuitka`** — true Python-to-C compiler offering stronger source protection and potential speed gains.
  - **`auto-py-to-exe`** — friendly GUI wrapper around PyInstaller for quick one-off builds.

The companion repo also includes `Presentation.html` and the extended reference document `Python Script Compilation_ Pros, Cons, Example.md`.
