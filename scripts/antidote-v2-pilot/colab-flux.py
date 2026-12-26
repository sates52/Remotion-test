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

  python scripts/antidote-v2-pilot/colab-flux.py pack   --prompts=books/<slug>/lookdev/prompts.lookdev.json [--all] [--only=id,id] [--out=<file>] [--model=flux2-dev|flux1-dev|klein-4b]
  python scripts/antidote-v2-pilot/colab-flux.py ingest --prompts=<same json> --zip=<downloaded zip> [--force]

"Needs a job" = no file, a file under 10 KB, or an (almost) black file. Overwriting such a file is the only overwrite.

MODEL (2026-12-23, ninth-house: klein-4B at 4 steps / guidance 1.0 drew PHOTOS tinted teal for a "Swiss risograph print"
book; 24/24 photoreal, 6 with gibberish lettering). The cell now tries, in order, the best model the GPU can hold:
  flux2-dev  diffusers/FLUX.2-dev-bnb-4bit (Flux2Pipeline, 28 steps, guidance 4)  -- A100 / L4 (bf16 GPUs)
  flux1-dev  black-forest-labs/FLUX.1-dev   (FluxPipeline, 28 steps, guidance 3.5) -- A100 / L4
  klein-4b   black-forest-labs/FLUX.2-klein-4B (4 steps, guidance 1.0)             -- any GPU, the old route
--model picks where the chain STARTS. flux2-dev / flux1-dev are gated on Hugging Face: accept their licence pages once
and put a token in the Colab secret HF_TOKEN. The model actually used is written to the zip (_model.txt) and recorded
by ingest as the image's source. The sent prompt puts the book's medium FIRST ("<artLock>, a printed illustration, not
a photograph. <scene>"): at the end of a long camera-language scene it lost to the photographic words.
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


MODELS = ["flux2-dev", "flux1-dev", "klein-4b"]
NOT_PHOTO = "a printed illustration, not a photograph"


def style_first(sent, art_lock):
    """The book's medium leads the prompt; the scene follows. A sent prompt without the artLock is left as it is."""
    a = (art_lock or "").strip().rstrip(".")
    if not a or a not in sent:
        return sent
    rest = sent.replace(a, "", 1).strip()
    rest = rest.replace(" ,", ",").replace("..", ".").strip(" .,")
    return f"{a}, {NOT_PHOTO}. {rest}"


def pack():
    start = opts.get("model") or MODELS[0]
    if start not in MODELS:
        sys.exit(f"--model must be one of {', '.join(MODELS)}")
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
        jobs.append((s["id"], bool(ga.is_cutout_scene(s)), style_first(sent, P.get("artLock"))))
    if not jobs:
        print("Nothing to do: every image already exists and is not black (use --all to redo).")
        return
    lines = [
        "# Paste into ONE Colab cell. Runtime > Change runtime type > A100 GPU (or L4). Needs the cell below it first:",
        "#   !pip -q install -U git+https://github.com/huggingface/diffusers transformers accelerate sentencepiece protobuf bitsandbytes",
        "# FLUX.2-dev / FLUX.1-dev are gated: accept the licence on huggingface.co/black-forest-labs/FLUX.2-dev (and FLUX.1-dev)",
        "# once, then Colab (key icon, left) > Secrets > HF_TOKEN = a Hugging Face read token, notebook access ON.",
        "import torch, os, shutil, gc",
        "",
        "JOBS = [",
    ]
    for jid, cut, prompt in jobs:
        lines.append("    (%r, %r, %r)," % (jid, cut, prompt))
    lines += [
        "]",
        "START = %r" % start,
        "",
        "try:",
        "    from google.colab import userdata",
        "    tok = userdata.get('HF_TOKEN')",
        "    if tok:",
        "        from huggingface_hub import login; login(token=tok)",
        "except Exception as e:",
        "    print('no HF_TOKEN secret (gated models will fail, klein-4b still works):', e)",
        "",
        "cap = torch.cuda.get_device_capability()[0]",
        "bf16 = cap >= 8",
        "print('GPU:', torch.cuda.get_device_name(0), 'bf16' if bf16 else 'fp16 (T4: only klein-4b)')",
        "",
        "def load(name):",
        "    if name == 'flux2-dev':",
        "        from diffusers import Flux2Pipeline",
        "        return Flux2Pipeline.from_pretrained('diffusers/FLUX.2-dev-bnb-4bit', torch_dtype=torch.bfloat16), 28, 4.0",
        "    if name == 'flux1-dev':",
        "        from diffusers import FluxPipeline",
        "        return FluxPipeline.from_pretrained('black-forest-labs/FLUX.1-dev', torch_dtype=torch.bfloat16), 28, 3.5",
        "    from diffusers import DiffusionPipeline",
        "    return DiffusionPipeline.from_pretrained('black-forest-labs/FLUX.2-klein-4B', torch_dtype=torch.bfloat16 if bf16 else torch.float16), 4, 1.0",
        "",
        "CHAIN = ['flux2-dev', 'flux1-dev', 'klein-4b']",
        "CHAIN = CHAIN[CHAIN.index(START):]",
        "if not bf16: CHAIN = ['klein-4b']",
        "pipe = None",
        "for name in CHAIN:",
        "    try:",
        "        pipe, STEPS, GUIDE = load(name); MODEL = name; break",
        "    except Exception as e:",
        "        print('could not load', name, '->', str(e)[:300]); pipe = None; gc.collect(); torch.cuda.empty_cache()",
        "if pipe is None: raise SystemExit('no model could be loaded (HF_TOKEN / licence / GPU?)')",
        "pipe.enable_model_cpu_offload()",
        "print('MODEL:', MODEL, STEPS, 'steps, guidance', GUIDE)",
        "os.makedirs('out', exist_ok=True)",
        "open('out/_model.txt', 'w').write(MODEL)",
        "for jid, cut, prompt in JOBS:",
        "    img = pipe(prompt=prompt, height=768, width=1344, num_inference_steps=STEPS, guidance_scale=GUIDE,",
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
    print(f"{len(jobs)} image(s) -> {out}  (model chain starts at {start})")
    print("Operator: colab.research.google.com -> new notebook -> Runtime > A100 GPU -> cell 1: the !pip line above, "
          "cell 2: the file's content -> run -> flux-pack.zip downloads -> give it to the agent (ingest).")
    if start != "klein-4b":
        print(f"  ~{max(1, round(len(jobs) * 50 / 60))} min on an A100 (28 steps); the first run also downloads the model (~10 min).")
    if len(jobs) > 60:
        print("NOTE: > 60 images: split with --only=... (Colab sessions time out).")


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
    mf = os.path.join(tmp, "_model.txt")
    model = open(mf, encoding="utf-8").read().strip() if os.path.exists(mf) else "klein-4b"  # a zip from the old cell
    source = {"flux2-dev": "colab-FLUX.2-dev", "flux1-dev": "colab-FLUX.1-dev"}.get(model, "colab-FLUX.2-klein-4B")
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
               "source": source, "sentPrompt": style_first(sent, P.get("artLock")), "size": "1344x768"}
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
