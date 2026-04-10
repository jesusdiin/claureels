"""Pista lo-fi cálida, 100 % original (generada por código, sin samples de terceros).
Uso: python3 scripts/musica_suave.py public/audio/musica-suave.wav 32 [semilla]
"""
import sys, wave
import numpy as np

SR = 48000
out = sys.argv[1] if len(sys.argv) > 1 else "musica-suave.wav"
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 32.0
rng = np.random.default_rng(int(sys.argv[3]) if len(sys.argv) > 3 else 7)

BPM = 78
beat = 60 / BPM
bar = beat * 4
N = int(DUR * SR)
L = np.zeros(N); R = np.zeros(N)

def midi(n): return 440 * 2 ** ((n - 69) / 12)

def ep(freq, dur, vel=0.18):
    """Piano eléctrico suave: parciales con caída + trémolo lento."""
    n = int(dur * SR); t = np.arange(n) / SR
    env = (1 - np.exp(-t * 60)) * np.exp(-t * 1.1)
    s = (np.sin(2*np.pi*freq*t) + 0.35*np.sin(2*np.pi*2*freq*t)*np.exp(-t*3)
         + 0.12*np.sin(2*np.pi*3.01*freq*t)*np.exp(-t*6))
    return s * env * vel * (1 + 0.08*np.sin(2*np.pi*4.2*t))

def add(buf, start, sig, pan=0.0):
    i = int(start * SR); j = min(N, i + len(sig))
    if i >= N: return
    L[i:j] += sig[:j-i] * (1 - pan) ; R[i:j] += sig[:j-i] * (1 + pan)

# Fmaj9 – Em7 – Dm9 – Cmaj7 (voicings cerrados, registro medio)
chords = [[53, 57, 60, 64, 67], [52, 55, 59, 62], [50, 53, 57, 60, 64], [48, 52, 55, 59]]
roots = [41, 40, 38, 36]
nbars = int(np.ceil(DUR / bar))
for b in range(nbars):
    c = chords[b % 4]; t0 = b * bar
    for k, n in enumerate(c):  # rasgueo ligero
        add(L, t0 + k * 0.025, ep(midi(n), bar * 1.1, 0.09), pan=(k - 2) * 0.12)
    add(L, t0 + beat * 2.5, ep(midi(c[-1] + 12), beat * 1.5, 0.035), pan=0.3)
    # bajo
    n = int(bar * SR); t = np.arange(n) / SR
    bass = np.sin(2*np.pi*midi(roots[b % 4])*t) * np.exp(-t*0.9) * (1-np.exp(-t*80)) * 0.16
    add(L, t0, bass)
    for q in range(4):
        tb = t0 + q * beat
        if q in (0, 2):  # bombo suave
            n = int(0.35 * SR); t = np.arange(n) / SR
            f = 52 + 60 * np.exp(-t * 30)
            k = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 9) * 0.22
            add(L, tb, k)
        if q in (1, 3):  # rim/brush
            n = int(0.18 * SR); nz = rng.standard_normal(n)
            nz = np.convolve(nz, np.ones(6)/6, 'same') * np.exp(-np.arange(n)/SR*28) * 0.035
            add(L, tb, nz, pan=-0.2)
        for e in (0, 0.5):  # shaker en corcheas, con swing
            sw = 0.06 if e else 0
            n = int(0.06 * SR); nz = rng.standard_normal(n)
            nz = (nz - np.convolve(nz, np.ones(3)/3, 'same')) * np.exp(-np.arange(n)/SR*60) * 0.018
            add(L, tb + (e + sw) * beat, nz, pan=0.35)

# vinilo muy bajo
crackle = (rng.random(N) > 0.9993) * rng.standard_normal(N) * 0.05
hiss = np.convolve(rng.standard_normal(N), np.ones(30)/30, 'same') * 0.004
L += crackle + hiss; R += np.roll(crackle, 37) + hiss

def lowpass(x, a=0.32):
    y = np.empty_like(x); acc = 0.0
    # filtro de un polo vectorizado aproximado con scipy si existe
    try:
        from scipy.signal import lfilter
        return lfilter([a], [1, a - 1], x)
    except Exception:
        for i, v in enumerate(x): acc += a * (v - acc); y[i] = acc
        return y

L, R = lowpass(L), lowpass(R)
t = np.arange(N) / SR
fade = np.clip(t / 0.6, 0, 1) * np.clip((DUR - t) / 2.5, 0, 1)
st = np.stack([L * fade, R * fade], 1)
st = st / np.max(np.abs(st)) * 0.5  # pico ≈ -6 dBFS
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print("ok", out, DUR)
