#!/usr/bin/env python3
"""Download Python's in-browser runtime (Pyodide) into vendor/pyodide/.

The website loads Pyodide from the jsDelivr CDN, so it doesn't need these files.
The Claude artifact does: its pages may only fetch their own files, so Python
can run there only when these files are published with the page.
The app uses vendor/pyodide/ whenever it's there (see pyBase() in js/app.js).

Artifacts don't serve archives, so the standard library (python_stdlib.zip, plain
.py sources) is written out as stdlib.json, {path: source}, and the worker builds
the zip in memory. The zip itself is not kept.

    python3 tools/fetch_pyodide.py
"""
import io, json, pathlib, urllib.request, zipfile

VERSION = "0.26.4"  # keep in step with PYURL in js/app.js
BASE = f"https://cdn.jsdelivr.net/pyodide/v{VERSION}/full/"
CORE = ["pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm", "pyodide-lock.json"]

out = pathlib.Path(__file__).resolve().parent.parent / "vendor" / "pyodide"
out.mkdir(parents=True, exist_ok=True)

def fetch(name):
    with urllib.request.urlopen(BASE + name) as r:
        return r.read()

def show(name):
    print(f"{(out / name).stat().st_size:>10,}  vendor/pyodide/{name}")

for name in CORE:
    if not (out / name).exists():
        (out / name).write_bytes(fetch(name))
    show(name)

if not (out / "stdlib.json").exists():
    z = zipfile.ZipFile(io.BytesIO(fetch("python_stdlib.zip")))
    files = {i.filename: z.read(i).decode("utf-8") for i in z.infolist() if not i.is_dir()}
    # sqlite3 is a separate Pyodide package: its Python files join the standard library,
    # and its compiled module (WebAssembly) is kept beside them as _sqlite3.wasm
    lock = json.loads((out / "pyodide-lock.json").read_text())
    pkg = zipfile.ZipFile(io.BytesIO(fetch(lock["packages"]["sqlite3"]["file_name"])))
    for i in pkg.infolist():
        if i.filename.endswith(".py"):
            files[i.filename] = pkg.read(i).decode("utf-8")
        elif i.filename == "_sqlite3.so":
            (out / "_sqlite3.wasm").write_bytes(pkg.read(i))  # a WebAssembly module, named for what it is
    (out / "stdlib.json").write_text(json.dumps(files, sort_keys=True, ensure_ascii=False))
show("stdlib.json")
show("_sqlite3.wasm")
