#!/usr/bin/env python3
"""
Image-story voiceover + timeline builder (see IMAGE_PIPELINE.md).

Usage:
  python3 scripts/image-story/voiceover.py <slug> <script.txt> [--voice en-US-AndrewNeural] [--rate +20%]

script.txt: one line per cut (8-10 lines), in cut order. Optional per-line tags at the end:
  [impact]  -> handheld shake + bass thud
  [twist]   -> ding/pop sting
  [cut]     -> hard cut into this scene instead of a whip-pan
Keywords to highlight in coral: wrap them in *asterisks* (stripped before TTS).

Outputs:
  public/scenes/<slug>/vo/cutNN.mp3   trimmed per-cut voiceover
  public/scenes/<slug>/timeline.json  frames, word timestamps, motion + sfx per cut
"""
import argparse
import asyncio
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import edge_tts

FPS = 30
MIN_FRAMES = 75  # 2.5 s
MAX_FRAMES = 105  # 3.5 s (warn above)
LEAD_FRAMES = 2  # voice starts 2 frames after the cut
TAIL_PAD = 0.10  # seconds kept after the last word
HEAD_PAD = 0.03  # seconds kept before the first word
MOTIONS = ["punchIn", "panLeft", "punchOut", "panUp", "punchIn", "panRight"]

ROOT = Path(__file__).resolve().parents[2]


def ffprobe_duration(p: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]
    )
    return float(out.strip())


async def synth(text: str, voice: str, rate: str, raw: Path):
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    words = []
    for attempt in range(6):
        try:
            words = []
            comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary", proxy=proxy)
            with open(raw, "wb") as f:
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        f.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        words.append(
                            {
                                "text": chunk["text"],
                                "start": chunk["offset"] / 1e7,
                                "end": (chunk["offset"] + chunk["duration"]) / 1e7,
                            }
                        )
            if words and raw.stat().st_size > 2000:
                return words
        except Exception as e:  # service drops connections now and then
            print(f"  retry {attempt + 1}: {e}", file=sys.stderr)
        await asyncio.sleep(3 + attempt * 2)
    raise SystemExit(f"edge-tts failed for: {text}")


def parse_line(line: str):
    tags = set(re.findall(r"\[(impact|twist|cut)\]", line))
    line = re.sub(r"\s*\[(impact|twist|cut)\]", "", line).strip()
    keywords = [k.lower() for k in re.findall(r"\*([^*]+)\*", line)]
    spoken = line.replace("*", "")
    return spoken, keywords, tags


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("script")
    ap.add_argument("--voice", default="en-US-AndrewNeural")
    ap.add_argument("--rate", default="+20%")
    args = ap.parse_args()

    lines = [l.strip() for l in Path(args.script).read_text().splitlines() if l.strip()]
    out_dir = ROOT / "public" / "scenes" / args.slug
    vo_dir = out_dir / "vo"
    vo_dir.mkdir(parents=True, exist_ok=True)

    cuts = []
    frame = 0
    all_keywords = []
    for i, line in enumerate(lines, start=1):
        spoken, keywords, tags = parse_line(line)
        all_keywords += keywords
        raw = vo_dir / f"raw{i:02d}.mp3"
        final = vo_dir / f"cut{i:02d}.mp3"
        print(f"cut{i:02d}: {spoken}")
        words = await synth(spoken, args.voice, args.rate, raw)

        # Trim dead air using the word timestamps (timing-safe silence removal).
        t0 = max(0.0, words[0]["start"] - HEAD_PAD)
        t1 = words[-1]["end"] + TAIL_PAD
        subprocess.check_call(
            [
                "ffmpeg", "-v", "error", "-y", "-i", str(raw), "-ss", f"{t0:.3f}", "-to", f"{t1:.3f}",
                "-af", "afade=t=out:st=%.3f:d=0.05" % max(0, t1 - t0 - 0.05), str(final),
            ]
        )
        raw.unlink()
        dur = ffprobe_duration(final)
        frames = max(MIN_FRAMES, round((dur + 0.12) * FPS) + LEAD_FRAMES)
        if frames > MAX_FRAMES:
            print(f"  WARNING cut{i:02d} runs {frames / FPS:.2f}s (> 3.5s). Consider a shorter line.")

        image = f"cut{i:02d}.png"
        for ext in ("png", "jpg", "jpeg", "webp"):
            if (out_dir / f"cut{i:02d}.{ext}").exists():
                image = f"cut{i:02d}.{ext}"
                break

        idx = i - 1
        sfx = []
        transition = "cut" if ("cut" in tags or idx == 0) else ("whip" if idx % 2 == 1 else "cut")
        if transition == "whip":
            sfx.append("whoosh")
        if "impact" in tags:
            sfx.append("thud")
        if "twist" in tags:
            sfx.append("ding")
        if not sfx and idx > 0:
            sfx.append("pop")

        cuts.append(
            {
                "image": image,
                "audio": f"vo/cut{i:02d}.mp3",
                "text": spoken,
                "startFrame": frame,
                "durationFrames": frames,
                "voiceOffsetFrames": LEAD_FRAMES,
                "motion": MOTIONS[idx % len(MOTIONS)],
                "impact": "impact" in tags,
                "transitionIn": transition,
                "sfx": sfx,
                "words": [
                    {
                        "text": w["text"],
                        "startMs": round((w["start"] - t0) * 1000 + LEAD_FRAMES * 1000 / FPS + frame * 1000 / FPS),
                        "endMs": round((w["end"] - t0) * 1000 + LEAD_FRAMES * 1000 / FPS + frame * 1000 / FPS),
                    }
                    for w in words
                ],
            }
        )
        frame += frames

    timeline = {
        "slug": args.slug,
        "fps": FPS,
        "totalFrames": frame,
        "voice": args.voice,
        "rate": args.rate,
        "keywords": all_keywords,
        "cuts": cuts,
    }
    (out_dir / "timeline.json").write_text(json.dumps(timeline, indent=2))
    print(f"\n{len(cuts)} cuts, {frame} frames ({frame / FPS:.1f}s) -> {out_dir / 'timeline.json'}")


if __name__ == "__main__":
    asyncio.run(main())
