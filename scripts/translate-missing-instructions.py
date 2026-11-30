"""Fill only missing source instruction strings with local neural translation.
No user data, API key, or third-party translation API is used.
Run from the repository root with torch, transformers<5, sentencepiece, sacremoses, opencc-python-reimplemented.
"""
import json
import os
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
def read(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))
def save(name, value):
    path = ROOT / name
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)

config = read("exercise-data.json")
url = f"https://raw.githubusercontent.com/{config['repository']}/{config['commit']}/{config['file']}"
with urllib.request.urlopen(url, timeout=60) as response:
    source = json.load(response)
source = [x for x in source if x.get("id") and x.get("name")]
if len(source) != config["expectedCount"]:
    raise RuntimeError("Unexpected upstream exercise count")
manual = read("translations/exercises-manual.zh-CN.json")
phrases = read("translations/instructions.zh-CN.json")
dest = "translations/instructions-machine.zh-CN.json"
cache = read(dest) if (ROOT / dest).exists() else {}
def valid(s):
    return isinstance(s, str) and bool(re.search(r"[\u3400-\u9fff]", s)) and not re.search(r"[A-Za-z]{4,}(?:\s+[A-Za-z]{3,}){3,}", s)
pending = set()
for exercise in source:
    lines = exercise.get("instructions") or []
    curated = manual.get(exercise["id"])
    if curated:
        if curated["sourceName"] != exercise["name"] or len(curated["instructions"]) != len(lines) or not all(valid(x) for x in curated["instructions"]):
            raise RuntimeError("Invalid curated translation: " + exercise["id"])
        continue
    for line in lines:
        if not valid(phrases.get(line)) and not valid(cache.get(line)):
            pending.add(line)
print(f"Unique missing source steps: {len(pending)}", flush=True)
if pending:
    import torch
    from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
    from opencc import OpenCC
    model_name = "Helsinki-NLP/opus-mt-en-zh"
    torch.set_num_threads(min(4, os.cpu_count() or 1))
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSeq2SeqLM.from_pretrained(model_name).eval()
    converter = OpenCC("t2s")
    device = "cuda" if torch.cuda.is_available() else "cpu"
    model.to(device)
    lines = sorted(pending, key=lambda x: (len(x), x))
    def translate(batch):
        encoded = tokenizer([">>cmn_Hans<< " + x for x in batch], return_tensors="pt", padding=True, truncation=False)
        if encoded["input_ids"].shape[1] > 512:
            raise RuntimeError("Source step too long; split explicitly rather than truncate")
        encoded = {k: v.to(device) for k, v in encoded.items()}
        with torch.inference_mode():
            result = model.generate(**encoded, num_beams=3, max_new_tokens=512, early_stopping=True)
        if result.shape[1] >= 512:
            raise RuntimeError("Translation may be truncated")
        return [converter.convert(x).strip() for x in tokenizer.batch_decode(result, skip_special_tokens=True)]
    for offset in range(0, len(lines), 16):
        batch = lines[offset:offset + 16]
        translated = translate(batch)
        for original, chinese in zip(batch, translated, strict=True):
            if not valid(chinese):
                raise RuntimeError("Invalid Chinese output for: " + original)
            cache[original] = chinese
        if offset % 160 == 0:
            print(f"Translated {min(offset+16,len(lines))}/{len(lines)}", flush=True)
            save(dest, dict(sorted(cache.items())))
    save(dest, dict(sorted(cache.items())))
else:
    save(dest, dict(sorted(cache.items())))
# Verify every instruction occurrence, not just distinct strings.
covered = total = 0
for exercise in source:
    lines = exercise.get("instructions") or []
    curated = manual.get(exercise["id"])
    translated = curated["instructions"] if curated else [phrases.get(x) or cache.get(x) for x in lines]
    total += len(lines)
    covered += sum(valid(x) for x in translated)
if total != covered:
    raise RuntimeError(f"Only {covered}/{total} steps are covered")
print(f"Verified full instruction coverage: {covered}/{total}", flush=True)
