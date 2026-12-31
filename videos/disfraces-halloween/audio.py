"""Efectos del borrador (sin voz). uso: python3 audio.py tiempos.json salida.wav"""
import json, subprocess, sys
import numpy as np
SR = 44100
T, out = json.load(open(sys.argv[1])), sys.argv[2]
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
for k, v in T.items():
    if k != 'fin': put(S['zas'], v, .5)
nf = {'a0': 2, 'a1': 4, 'a2': 3, 'a3': 3, 'a4': 1}
for i in range(5):
    q = T[f'q{i}']
    for j in range(3): put(tone(880, .15, .35), q + .3 + j * .65)
    put(S['ding'], q + 2.25, .8)
    a = T[f'a{i}']; n = nf[f'a{i}']; d = T[f'q{i+1}'] - a if i < 4 else T['pregunta'] - a
    for j in range(n): put(S['pop'], a + .4 + j * .9 + .3 + .55, .9)
    put(S['zap'], a + d - 1.35, .6)
put(S['ding'], T['cierre'] + .6, .6)
mix /= max(1, np.abs(mix).max() / .9)
import wave
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix[:int(dur * SR)] * 32767).astype(np.int16).tobytes()); w.close()
