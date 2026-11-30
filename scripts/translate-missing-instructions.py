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
resume = os.environ.get("TRANSLATION_RESUME_CACHE")
if resume and Path(resume).is_file():
    recovered = json.loads(Path(resume).read_text(encoding="utf-8"))
    cache = {**recovered, **cache}
    print(f"Restored {len(recovered)} cached source steps", flush=True)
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
    prefix = ">>cmn_Hans<< "
    def token_count(text):
        return len(tokenizer(prefix + text)["input_ids"])

    def translate(batch, beams=3):
        encoded = tokenizer([prefix + x for x in batch], return_tensors="pt", padding=True, truncation=False)
        longest = encoded["input_ids"].shape[1]
        if longest > 512:
            return [None] * len(batch)
        # Shorter generation bounds prevent a single looping output from stalling the batch.
        limit = min(512, max(80, longest * 4 + 24))
        encoded = {k: v.to(device) for k, v in encoded.items()}
        with torch.inference_mode():
            result = model.generate(**encoded, num_beams=beams, max_new_tokens=limit,
                                    early_stopping=True, no_repeat_ngram_size=4)
        outputs = []
        for row in result.tolist():
            tokens = row[1:]
            if tokenizer.eos_token_id not in tokens:
                outputs.append(None)
                continue
            length = tokens.index(tokenizer.eos_token_id) + 1
            if length >= limit:
                outputs.append(None)
                continue
            chinese = converter.convert(tokenizer.decode(row, skip_special_tokens=True)).strip()
            outputs.append(chinese if valid(chinese) else None)
        return outputs

    def split_source(text):
        # Prefer complete sentences, then clauses, then a whitespace boundary.
        # Preserve every source character except insignificant boundary whitespace.
        for pattern in [r"(?<=[.!?])\s+", r"(?<=[;,:])\s+", r"\s+"]:
            boundaries = [m.start() for m in re.finditer(pattern, text)]
            boundaries = [i for i in boundaries if len(text)*0.2 <= i <= len(text)*0.8]
            if boundaries:
                i = min(boundaries, key=lambda x: abs(x-len(text)/2))
                return text[:i].strip(), text[i:].strip()
        return None

    def recover(text, depth=0):
        if token_count(text) <= 512:
            value = translate([text], beams=1)[0]
            if value:
                return value
        parts = split_source(text)
        if depth >= 8 or not parts or min(map(len, parts)) < 2:
            raise RuntimeError("Unable to translate without truncation: " + text)
        print("Retrying source step as smaller clauses:", repr(text[:100]), flush=True)
        return "".join(recover(part, depth+1) for part in parts)

    failures = []
    for offset in range(0, len(lines), 16):
        batch = lines[offset:offset + 16]
        translated = translate(batch)
        for original, chinese in zip(batch, translated, strict=True):
            try:
                if not chinese:
                    chinese = recover(original)
                if not valid(chinese):
                    raise RuntimeError("Invalid Chinese output")
                cache[original] = chinese
            except RuntimeError as error:
                failures.append(original)
                print("Unresolved source step:", repr(original), str(error), flush=True)
        # Persist every batch, even when one individual translation fails.
        save(dest, dict(sorted(cache.items())))
        if offset % 160 == 0 or offset + 16 >= len(lines):
            print(f"Processed {min(offset+16,len(lines))}/{len(lines)}; unresolved: {len(failures)}", flush=True)
    if failures:
        save("translations/instructions-unresolved.json", failures)
        raise RuntimeError(f"{len(failures)} source steps still need review; cache saved")
else:
    save(dest, dict(sorted(cache.items())))
# Verify every instruction occurrence, not just distinct strings.
covered = total = 0
for exercise in source:
    lines = exercise.get("instructions") or []
    curated = manual.get(exercise["id"])
    translated = curated["instructions"] if curated else [phrases.get(x) if valid(phrases.get(x)) else cache.get(x) for x in lines]
    total += len(lines)
    covered += sum(valid(x) for x in translated)
if total != covered:
    raise RuntimeError(f"Only {covered}/{total} steps are covered")
print(f"Verified full instruction coverage: {covered}/{total}", flush=True)
