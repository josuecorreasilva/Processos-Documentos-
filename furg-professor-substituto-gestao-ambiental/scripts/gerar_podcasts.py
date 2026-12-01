#!/usr/bin/env python3
"""Gera os áudios longos de fixação, um episódio por ponto."""

import asyncio
import json
import subprocess
from pathlib import Path

import edge_tts

VOICE = "pt-BR-FranciscaNeural"
RATE = "-12%"
ROOT = Path(__file__).resolve().parents[1]
ROTEIROS = ROOT / "podcasts" / "roteiros"
OUT = ROOT / "plataforma-estudos" / "public" / "podcasts"
DATA = ROOT / "plataforma-estudos" / "src" / "data" / "podcasts.json"
WORK = Path("/tmp/furg-podcasts")
SILENCE = WORK / "silence.mp3"
SEM = asyncio.Semaphore(5)


def parse_roteiro(path: Path) -> dict:
    raw = path.read_text(encoding="utf-8")
    head, body = raw.split("\n---\n", 1)
    title = ""
    blurb = ""
    checks = []
    for line in head.splitlines():
        if line.startswith("TITLE:"):
            title = line.split(":", 1)[1].strip()
        elif line.startswith("BLURB:"):
            blurb = line.split(":", 1)[1].strip()
        elif line.startswith("CHECK:"):
            check_id, prompt = line.split(":", 1)[1].split("|", 1)
            checks.append({"id": check_id.strip(), "prompt": prompt.strip()})

    chapters = []
    current = None
    buffer: list[str] = []

    def flush() -> None:
        nonlocal buffer
        text = " ".join(part.strip() for part in buffer).strip()
        buffer = []
        if text and current is not None:
            current["paragraphs"].append(text)

    for line in body.splitlines():
        if line.startswith("## "):
            flush()
            current = {"title": line[3:].strip(), "paragraphs": []}
            chapters.append(current)
        elif not line.strip():
            flush()
        else:
            if current is None:
                current = {"title": "Aula", "paragraphs": []}
                chapters.append(current)
            buffer.append(line)
    flush()
    if not chapters:
        raise SystemExit(f"sem capítulos: {path}")
    return {
        "id": path.stem,
        "number": int(path.stem.split("-")[1]),
        "title": title,
        "blurb": blurb,
        "checks": checks,
        "chapters": chapters,
    }


def probe_duration(path: Path) -> float:
    result = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=nw=1:nk=1",
            str(path),
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    return float(result.stdout.strip())


def ensure_silence() -> float:
    WORK.mkdir(parents=True, exist_ok=True)
    if not SILENCE.exists():
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-f",
                "lavfi",
                "-i",
                "anullsrc=r=24000:cl=mono",
                "-t",
                "0.55",
                "-c:a",
                "libmp3lame",
                "-b:a",
                "48k",
                str(SILENCE),
            ],
            check=True,
            capture_output=True,
        )
    return probe_duration(SILENCE)


async def synth(text: str, target: Path) -> None:
    if target.exists() and target.stat().st_size > 800:
        return
    async with SEM:
        last_error = None
        for attempt in range(5):
            try:
                communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
                await communicate.save(str(target))
                if target.stat().st_size > 800:
                    return
            except Exception as exc:  # noqa: BLE001
                last_error = exc
                await asyncio.sleep(1.2 * (attempt + 1))
        raise RuntimeError(f"falha ao sintetizar {target}: {last_error}")


async def render_episode(episode: dict, gap: float) -> dict:
    folder = WORK / episode["id"]
    folder.mkdir(parents=True, exist_ok=True)
    jobs = []
    index = 0
    for chapter in episode["chapters"]:
        for paragraph in chapter["paragraphs"]:
            target = folder / f"{index:03d}.mp3"
            jobs.append(synth(paragraph, target))
            index += 1
    await asyncio.gather(*jobs)

    pieces: list[Path] = []
    cursor = 0.0
    flat_index = 0
    chapters_out = []
    for chapter in episode["chapters"]:
        chapter_start = cursor
        paragraphs_out = []
        for paragraph in chapter["paragraphs"]:
            piece = folder / f"{flat_index:03d}.mp3"
            duration = probe_duration(piece)
            paragraphs_out.append({"text": paragraph, "startSeconds": round(cursor, 3)})
            pieces.append(piece)
            cursor += duration
            if flat_index < index - 1:
                pieces.append(SILENCE)
                cursor += gap
            flat_index += 1
        chapters_out.append(
            {
                "title": chapter["title"],
                "startSeconds": round(chapter_start, 3),
                "paragraphs": paragraphs_out,
            }
        )

    list_path = folder / "concat.txt"
    list_path.write_text(
        "".join(f"file '{piece.resolve()}'\n" for piece in pieces),
        encoding="utf-8",
    )
    OUT.mkdir(parents=True, exist_ok=True)
    destination = OUT / f"{episode['id']}.mp3"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(list_path),
            "-c:a",
            "libmp3lame",
            "-b:a",
            "48k",
            str(destination),
        ],
        check=True,
        capture_output=True,
    )
    duration = probe_duration(destination)
    print(f"ok {destination.name} {duration:.1f}s", flush=True)
    return {
        "id": episode["id"],
        "number": episode["number"],
        "title": episode["title"],
        "blurb": episode["blurb"],
        "src": f"/podcasts/{episode['id']}.mp3",
        "durationSeconds": round(duration, 3),
        "checks": episode["checks"],
        "chapters": chapters_out,
    }


async def main() -> None:
    gap = ensure_silence()
    roteiros = sorted(ROTEIROS.glob("ponto-*.txt"))
    episodes = [parse_roteiro(path) for path in roteiros]
    rendered = await asyncio.gather(*(render_episode(episode, gap) for episode in episodes))
    rendered.sort(key=lambda item: item["number"])
    DATA.write_text(json.dumps(rendered, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    total = sum(item["durationSeconds"] for item in rendered)
    print(f"json {DATA} total {total / 60:.1f} min", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
