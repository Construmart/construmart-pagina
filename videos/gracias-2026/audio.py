"""Música alegre + efectos del video de gracias. uso: python3 audio.py tiempos.json salida.wav"""
import json, subprocess, sys, wave
import numpy as np
SR = 44100
J, out = json.load(open(sys.argv[1])), sys.argv[2]
T, EV = J['T'], J['EV']; dur = T['fin']
def mp3(n):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'sfx/{n}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
S = {n: mp3(n) for n in ['zas', 'ding', 'pop', 'zap']}
mix = np.zeros(int((dur + 1) * SR), np.float32)
def put(a, t, g=1.0):
    i = int(t * SR); a = a[:max(0, len(mix) - i)]; mix[i:i + len(a)] += a * g
def tone(f, d, g=.3, dec=6):
    t = np.arange(int(d * SR)) / SR; env = np.minimum(1, t / .006) * np.exp(-t * dec)
    return ((np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t)) * env * g).astype(np.float32)
rng = np.random.default_rng(1)
def noise(d, dec, g):
    t = np.arange(int(d * SR)) / SR; return (rng.standard_normal(len(t)) * np.exp(-t * dec) * g).astype(np.float32)
# música: progresión I–V–vi–IV en Do, arpegio + bajo + palmas, 120 bpm; más calmada en la cuenta regresiva
B = .5; chords = [[261.6, 329.6, 392], [196, 246.9, 293.7], [220, 261.6, 329.6], [174.6, 220, 261.6]]
cuenta0, cuenta1 = T['cuenta'], T['cuenta'] + 2.7
k = 0; t0 = 0
while t0 < dur:
    ch = chords[(k // 8) % 4]; calma = cuenta0 <= t0 < cuenta1
    if not calma:
        put(tone(ch[k % 3] * 2, .4, .07), t0); put(tone(ch[(k+1) % 3] * 2, .3, .05), t0 + B/2)
        if k % 2 == 0: put(tone(ch[0] / 2, .45, .16, 4), t0)
        if k % 2 == 1: put(noise(.12, 30, .12), t0)
    t0 += B; k += 1
FX = dict(S, tick=tone(880, .25, .8, 8), boom=noise(1.2, 3.5, .5) + tone(70, 1.2, .6, 4))
for tt, fx, g in EV: put(FX[fx], tt, g)
# chispas de los fuegos
for tt in [T['cuenta'] + 2.9, T['cuenta'] + 3.1, T['feliz'] + .5, T['feliz'] + 1.5]:
    for j in range(12): put(noise(.05, 60, .25), tt + rng.random() * .8)
mix /= max(1, np.abs(mix).max() / .9)
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix[:int(dur * SR)] * 32767).astype(np.int16).tobytes()); w.close()
