"""
colab-flux.py -- FALLBACK image route when the hosted Flux (NVIDIA) refuses / returns black images.
Added 2026-12-19 (storyworthy: flux.2-klein-4b + flux-3-image-klein returned CONTENT_FILTERED black PNGs for every
prompt, on 3 NVIDIA accounts; the open weights FLUX.2-klein-4B on a Google Colab GPU produced 14/14 real images).

It never calls a hosted API and never edits generate-assets.py: it only
  pack   -> writes ONE paste-ready Colab cell (the EXACT prompts generate-assets would send) for the jobs that
            still have no real image, and prints how the operator runs it;
  ingest -> takes the zip the cell downloads, REFUSES black / near-black images, places the PNGs under
            public/<outDir>/ with the names generate-assets expects (cutouts: .raw.png -> cutout.py -> .png).
generate-assets.py then finds the files + the matching sha in assets.report.json and prints [CACHE] for them.

  python scripts/antidote-v2-pilot/colab-flux.py pack   --prompts=books/<slug>/lookdev/prompts.lookdev.json [--all] [--only=id,id] [--out=<file>]
  python scripts/antidote-v2-pilot/colab-flux.py ingest --prompts=<same json> --zip=<downloaded zip> [--force]

"Needs a job" = no file, a file under 10 KB, or an (almost) black file. Overwriting such a file is the only overwrite.
"""
import importlib.util
import json
import os
import subprocess
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
opts = dict(a[2:].split("=", 1) if "=" in a else (a[2:], "1") for a in sys.argv[2:] if a.startswith("--"))
CMD = sys.argv[1] if len(sys.argv) > 1 else ""


def load_ga():
    os.environ.setdefault("FLUX_MOCK", "1")  # import only: no key needed to assemble prompts
    spec = importlib.util.spec_from_file_location("ga", os.path.join(HERE, "generate-assets.py"))
    m = importlib.util.module_from_spec(spec)
    old = sys.argv
    sys.argv = ["generate-assets.py"]
    try:
        spec.loader.exec_module(m)
    finally:
        sys.argv = old
    return m


def is_black(path):
    from PIL import Image
    try:
        return Image.open(path).convert("L").getextrema()[1] < 20
    except Exception:
        return True


def needs(path):
    return (not os.path.exists(path)) or os.path.getsize(path) < 10_000 or is_black(path)


def load(prompts_path):
    P = json.load(open(prompts_path, encoding="utf-8"))
    out_dir = P.get("outDir") or f"scenes/{P['slug']}"
    return P, os.path.join(ROOT, "public", out_dir)


def pack():
    ga = load_ga()
    P, OUT = load(opts["prompts"])
    only = set(opts["only"].split(",")) if opts.get("only") else None
    jobs = []
    for s in P["scenes"]:
        if only and s["id"] not in only:
            continue
        if not opts.get("all") and not needs(os.path.join(OUT, s["id"] + ".png")):
            continue
        sent, _, _ = ga.with_no_text(P, s)
        jobs.append((s["id"], bool(ga.is_cutout_scene(s)), sent))
    if not jobs:
        print("Nothing to do: every image already exists and is not black (use --all to redo).")
        return
    lines = [
        "# Paste into ONE Colab cell (Runtime > GPU). Needs the cell below it first:",
        "#   !pip -q install -U git+https://github.com/huggingface/diffusers transformers accelerate sentencepiece protobuf",
        "import torch, os, shutil",
        "from diffusers import DiffusionPipeline",
        "",
        "JOBS = [",
    ]
    for jid, cut, prompt in jobs:
        lines.append("    (%r, %r, %r)," % (jid, cut, prompt))
    lines += [
        "]",
        "",
        "cap = torch.cuda.get_device_capability()[0]",
        "dtype = torch.bfloat16 if cap >= 8 else torch.float16   # T4 has no bf16; if frames print BLACK? use an L4/A100",
        "print('GPU:', torch.cuda.get_device_name(0), dtype)",
        "pipe = DiffusionPipeline.from_pretrained('black-forest-labs/FLUX.2-klein-4B', torch_dtype=dtype)",
        "pipe.enable_model_cpu_offload()",
        "os.makedirs('out', exist_ok=True)",
        "for jid, cut, prompt in JOBS:",
        "    img = pipe(prompt=prompt, height=768, width=1344, num_inference_steps=4, guidance_scale=1.0,",
        "               generator=torch.Generator('cuda').manual_seed(7)).images[0]",
        "    ext = img.convert('L').getextrema()",
        "    img.save('out/' + jid + ('.raw.png' if cut else '.png'))",
        "    print(jid, ext, 'OK' if ext[1] > 20 else 'BLACK?')",
        "shutil.make_archive('flux-pack', 'zip', 'out')",
        "from google.colab import files",
        "files.download('flux-pack.zip')",
        "",
    ]
    out = opts.get("out") or os.path.join(os.path.dirname(os.path.abspath(opts["prompts"])), "colab-cell.py")
    open(out, "w", encoding="utf-8").write("\n".join(lines))
    print(f"{len(jobs)} image(s) -> {out}")
    print("Operator: colab.research.google.com -> new notebook -> Runtime > GPU -> cell 1: the !pip line above, "
          "cell 2: the file's content -> run -> flux-pack.zip downloads -> give it to the agent (ingest).")
    if len(jobs) > 60:
        print("NOTE: > 60 images: split with --only=... (free Colab sessions time out).")


def ingest():
    P, OUT = load(opts["prompts"])
    ids = {s["id"]: s for s in P["scenes"]}
    ga = load_ga()
    os.makedirs(OUT, exist_ok=True)
    tmp = os.path.join(OUT, "_colab_ingest")
    os.makedirs(tmp, exist_ok=True)
    REP = os.path.join(OUT, "assets.report.json")
    rep = json.load(open(REP, encoding="utf-8")) if os.path.exists(REP) else {"images": {}}
    rep.setdefault("images", {})
    zipfile.ZipFile(opts["zip"]).extractall(tmp)
    placed, refused = [], []
    for fn in sorted(os.listdir(tmp)):
        if not fn.endswith(".png"):
            continue
        raw = fn.endswith(".raw.png")
        jid = fn[: -len(".raw.png")] if raw else fn[: -len(".png")]
        src = os.path.join(tmp, fn)
        if jid not in ids:
            refused.append((fn, "not a job of this prompts file"))
            continue
        if is_black(src):
            refused.append((fn, "black / near-black"))
            continue
        cutout = bool(ga.is_cutout_scene(ids[jid]))
        if raw != cutout:
            refused.append((fn, "cutout flag mismatch"))
            continue
        dst = os.path.join(OUT, jid + ".png")
        if os.path.exists(dst) and not needs(dst) and not opts.get("force"):
            refused.append((fn, "a real image is already there (--force to replace)"))
            continue
        if cutout:
            rawdst = os.path.join(OUT, jid + ".raw.png")
            os.replace(src, rawdst)
            subprocess.check_call([sys.executable, os.path.join(HERE, "cutout.py"), rawdst, dst])
        else:
            os.replace(src, dst)
        placed.append(jid)
        # the report record must match the CURRENT prompt, or generate-assets would call the hosted model again and
        # overwrite this file (a changed prompt changes the sha).
        sent, ver, _ = ga.with_no_text(P, ids[jid])
        base = ga.full_prompt(P, ids[jid])
        prev = rep["images"].get(jid) or {}
        rec = {"sha": ga.prompt_sha(base), "attempts": [], "prompt": base, "suffixVersion": ver, "outcome": "ok",
               "source": "colab-FLUX.2-klein-4B", "sentPrompt": sent, "size": "1344x768"}
        if cutout:
            rec["cutout"] = True
        if prev:
            rec["history"] = list(prev.get("history") or []) + [{k: v for k, v in prev.items() if k != "history"}]
        rep["images"][jid] = rec
    if placed:
        json.dump(rep, open(REP, "w", encoding="utf-8"), indent=2)
    for fn in os.listdir(tmp):
        os.remove(os.path.join(tmp, fn))
    os.rmdir(tmp)
    print("placed:", ", ".join(placed) or "none")
    for fn, why in refused:
        print("REFUSED", fn, "-", why)
    print("next: generate-assets.py prints [CACHE] for these (sha in assets.report.json unchanged); re-run the preview step that needed them.")


if CMD == "pack":
    pack()
elif CMD == "ingest":
    ingest()
else:
    print(__doc__)
    sys.exit(1)
