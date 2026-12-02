"""Tradutor do Jornal (sem Claude, sem serviço pago).

Uso: python traduzir.py entrada.json --motor argos|gemma
entrada.json = [{"id": "...", "de": "en", "texto": "..."}]
Saída (na tela): {"id": "texto em português", ...}

Motores:
  argos -> tradutor tradicional (Argos, modelo inglês -> português do Brasil). Leve e rápido.
  gemma -> IA pequena e gratuita do Google (Gemma 3 4B) rodando no próprio computador via llama.cpp. Mais natural, mais lento.
"""
import json
import os
import re
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
FERRAMENTAS = Path(os.environ.get("JORNAL_FERRAMENTAS", RAIZ / "ferramentas"))
MODELO_ARGOS = Path(os.environ.get("MODELO_ARGOS", FERRAMENTAS / "modelos" / "argos-en-pb" / "translate-en_pb-1_9"))
MODELO_GEMMA = Path(os.environ.get("MODELO_GEMMA", FERRAMENTAS / "modelos" / "gemma-3-4b-it-Q4_K_M.gguf"))
PASTA_LLAMA = Path(os.environ.get("PASTA_LLAMA", FERRAMENTAS / "llama"))


def avisar(msg):
    print(msg, file=sys.stderr, flush=True)


# ---------------- Argos ----------------
FIM_DE_FRASE = re.compile(r'(?<=[.!?])\s+(?=["“‘(]?[A-Z0-9])')


def motor_argos(itens):
    import ctranslate2
    import sentencepiece

    sp = sentencepiece.SentencePieceProcessor(model_file=str(MODELO_ARGOS / "sentencepiece.model"))
    tradutor = ctranslate2.Translator(str(MODELO_ARGOS / "model"), device="cpu", inter_threads=1, intra_threads=os.cpu_count() or 4)
    frases, dono = [], []
    for i, item in enumerate(itens):
        for f in FIM_DE_FRASE.split(item["texto"].strip()):
            if f:
                frases.append(f)
                dono.append(i)
    saida = tradutor.translate_batch([sp.encode(f, out_type=str) for f in frases], beam_size=4, max_batch_size=32, max_decoding_length=256)
    partes = [[] for _ in itens]
    for i, r in zip(dono, saida):
        partes[i].append("".join(r.hypotheses[0]).replace("▁", " ").strip())
    return {item["id"]: " ".join(p).strip() or None for item, p in zip(itens, partes)}


# ---------------- Gemma (llama.cpp) ----------------
PEDIDO = (
    "Traduza o texto abaixo do inglês para o português do Brasil.\n"
    "Regras: escreva de forma natural, como um jornal brasileiro escreveria; seja fiel, sem acrescentar nem tirar informação; "
    "mantenha nomes de pessoas, empresas, produtos e números; não use aspas extras; responda SOMENTE com a tradução.\n\n"
    "Texto:\n{texto}"
)


def motor_gemma(itens):
    exe = PASTA_LLAMA / ("llama-server.exe" if os.name == "nt" else "llama-server")
    porta = int(os.environ.get("PORTA_LLAMA", "8089"))
    servidor = subprocess.Popen(
        [str(exe), "-m", str(MODELO_GEMMA), "--port", str(porta), "-c", "4096", "-np", "1", "--log-disable"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    base = f"http://127.0.0.1:{porta}"
    try:
        for _ in range(180):  # espera a IA carregar (até 3 min)
            try:
                with urllib.request.urlopen(base + "/health", timeout=2) as r:
                    if r.status == 200:
                        break
            except Exception:
                time.sleep(1)
        else:
            raise RuntimeError("a IA nao carregou")
        prontos = {}
        for n, item in enumerate(itens, 1):
            corpo = json.dumps({
                "messages": [{"role": "user", "content": PEDIDO.format(texto=item["texto"])}],
                "temperature": 0.2, "max_tokens": 600,
            }).encode()
            req = urllib.request.Request(base + "/v1/chat/completions", data=corpo, headers={"Content-Type": "application/json"})
            try:
                with urllib.request.urlopen(req, timeout=300) as r:
                    texto = json.load(r)["choices"][0]["message"]["content"].strip()
                prontos[item["id"]] = texto.strip('"“”').strip() or None
            except Exception as e:
                avisar(f"  falhou um texto: {e}")
                prontos[item["id"]] = None
            if n % 10 == 0:
                avisar(f"  {n}/{len(itens)} traduzidos")
        return prontos
    finally:
        servidor.terminate()


MOTORES = {"argos": motor_argos, "gemma": motor_gemma}


def main():
    entrada = Path(sys.argv[1])
    motor = sys.argv[sys.argv.index("--motor") + 1] if "--motor" in sys.argv else "argos"
    itens = json.loads(entrada.read_text(encoding="utf-8"))
    ingles = [i for i in itens if i["de"] == "en"]  # por enquanto as fontes estrangeiras são todas em inglês
    inicio = time.time()
    avisar(f"Tradutor '{motor}': {len(ingles)} textos...")
    prontos = MOTORES[motor](ingles) if ingles else {}
    avisar(f"Tradutor '{motor}': pronto em {time.time() - inicio:.0f}s")
    sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps(prontos, ensure_ascii=False))


if __name__ == "__main__":
    main()
