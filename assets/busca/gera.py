"""Lista completa dos programas para a busca do site: python assets/busca/gera.py
Lê só os títulos das playlists públicas (yt-dlp, sem baixar vídeo). O site soma sozinho os episódios que saírem depois."""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
R = Path(__file__).resolve().parents[2]
canais = re.findall(r'nome: "([^"]+)".*?feed: "(PL[\w-]+)"', (R / "site/lib/dados.ts").read_text(encoding="utf8"))
def le(c):
    r = subprocess.run(["uvx", "yt-dlp", "--flat-playlist", "--extractor-args", "youtube:lang=pt", "-J", f"https://www.youtube.com/playlist?list={c[1]}"], capture_output=True)
    if r.returncode: sys.exit(f"{c[0]}: {r.stderr.decode('utf8', 'replace')[-300:]}")
    return c[0], [e for e in json.loads(r.stdout.decode("utf8"))["entries"] if e.get("title") and e["title"] not in ("[Private video]", "[Deleted video]")]
subprocess.run(["uvx", "yt-dlp", "--version"], check=True)
with ThreadPoolExecutor(3) as t: listas = list(t.map(le, canais))
saida = {n: [[e["id"], " ".join(e["title"].split())] for e in es] for n, es in listas}
(R / "site/public/busca.json").write_text(json.dumps(saida, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
print({n: len(v) for n, v in saida.items()}, sum(map(len, saida.values())))
