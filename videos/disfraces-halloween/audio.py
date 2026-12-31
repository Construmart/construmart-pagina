"""Efectos del borrador (sin voz). uso: python3 audio.py tiempos.json salida.wav"""
import json, subprocess, sys
import numpy as np
SR = 44100
J, out = json.load(open(sys.argv[1])), sys.argv[2]
T, EV = J['T'], J['EV']
dur = T['fin']
def mp3(n):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'sfx/{n}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
S = {n: mp3(n) for n in ['zas', 'ding', 'pop', 'zap', 'buzzer']}
mix = np.zeros(int((dur + 1) * SR), np.float32)
def put(a, t, g=1.0):
    i = int(t * SR); a = a[:len(mix) - i]; mix[i:i + len(a)] += a * g
def tone(f, d, g=.3):
    t = np.arange(int(d * SR)) / SR; env = np.minimum(1, t / .005) * np.exp(-t * 9)
    return (np.sin(2 * np.pi * f * t) * env * g).astype(np.float32)
# fondo de Halloween: drone grave con trémolo y una melodía de órgano
t = np.arange(len(mix)) / SR
mix += (.05 * np.sin(2 * np.pi * 55 * t) * (.6 + .4 * np.sin(2 * np.pi * .5 * t))).astype(np.float32)
mel = [220, 261.6, 207.7, 196, 220, 311.1, 293.7, 246.9]
for k in range(int(dur / .5)):
    put(tone(mel[k % 8], .45, .05) + tone(mel[k % 8] * 2, .45, .02), k * .5)
rng = np.random.default_rng(3)
def puf():
    n = int(.35 * SR); tt = np.arange(n) / SR
    z = np.convolve(rng.standard_normal(n), np.ones(40) / 40, 'same')
    return (z * np.minimum(1, tt / .02) * np.exp(-tt * 9) * 1.2).astype(np.float32)
FX = dict(S, tick=tone(880, .15, 1), puf=puf())
for tt, fx, g in EV:
    put(FX[fx], tt, g)
mix /= max(1, np.abs(mix).max() / .9)
import wave
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix[:int(dur * SR)] * 32767).astype(np.int16).tobytes()); w.close()
