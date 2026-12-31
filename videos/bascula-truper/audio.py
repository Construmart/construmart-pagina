import numpy as np,subprocess,json,sys
SR=48000
T={"intro": 0, "precision": 3.4, "detalles": 6.4, "llamada": 9.8, "pesa": 14.2, "revela": 18.4, "risa": 21.8, "tuppers": 23.7, "pide": 27.3, "pregunta": 36.7, "cierre": 42, "fin": 46.2}
N=int(SR*(T['fin']+.2));out=np.zeros(N,np.float32)
def put(a,t,g=1.0):
    i=int(t*SR);n=min(len(a),N-i)
    if n>0:out[i:i+n]+=(a[:n]*g).astype(np.float32)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','sfx/'+f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32)
zas,ding,pop,buz,msg=[rd(f+'.mp3') for f in ['zas','ding','pop','buzzer','mensajes']]
hz=lambda n:440*2**((n-69)/12)
def env(n,a=.01,r=.2):
    e=np.ones(n);ka=max(1,int(a*SR));kr=max(1,int(r*SR));e[:ka]=np.linspace(0,1,ka);e[-kr:]*=np.linspace(1,0,kr);return e
def tone(f,d,vol,a=.005,r=.05,kind='sin'):
    n=int(d*SR);t=np.arange(n)/SR;y=np.sin(2*np.pi*f*t) if kind=='sin' else np.sign(np.sin(2*np.pi*f*t))*.5
    return y*vol*env(n,a,r)
# suspenso: drone grave + pulso de corazón (0 a revela)
a=0;b=T['revela'];n=int((b-a)*SR);t=np.arange(n)/SR
drone=(np.sin(2*np.pi*55*t)+.6*np.sin(2*np.pi*82.4*t)+.3*np.sin(2*np.pi*110*t*(1+.002*np.sin(t*3))))*.09*env(n,.6,.2)
put(drone,a)
def beat(t0,v=.5):
    k=int(.18*SR);tt=np.arange(k)/SR;y=np.sin(2*np.pi*55*tt)*np.exp(-tt*22)
    put(y*v,t0);put(y*v*.7,t0+.22)
bt=.4;rate=.9
while bt<T['revela']:
    beat(bt,.6 if bt>T['pesa'] else .45);rate=.62 if bt>T['pesa']+1.5 else (.75 if bt>T['pesa'] else .9);bt+=rate
# golpes de cuerda dramáticos
def stab(notes,d=1.0,vol=.3):
    n=int(d*SR);t=np.arange(n)/SR;y=np.zeros(n)
    for m in notes:
        for o in (0,12,-12):ph=2*np.pi*hz(m+o)*t;y+=np.sign(np.sin(ph))*.3+np.sin(ph)
    return y/len(notes)/3*vol*np.exp(-t*3)*env(n,.005,.1)
put(stab([38,41,45],1.2,.35),.05);put(zas,1.5,.35)
put(stab([38,41,45],1.0,.35),T['precision']+.2);put(stab([37,40,44],1.0,.4),T['precision']+1.3);put(buz,T['precision']+1.3,.25)
# montaje de detalles: golpe de bajo en cada corte + chasquido
for i in range(4):
    k=int(.35*SR);tt=np.arange(k)/SR;put(np.sin(2*np.pi*48*tt)*np.exp(-tt*9)*.8,T['detalles']+i*.85)
put(rd('pop.mp3'),T['detalles']+.12,.6)
for i in range(6):put(tone(1500,.06,.1,r=.02),T['detalles']+.95+i*.12)
for i in range(3):put(pop,T['detalles']+2.55+.25+i*.18,.35)
# llamada: tono de celular
for i in range(2):
    for j in range(2):put(tone(880,.18,.13)+0,T['llamada']+.05+i*.4+j*.2)
put(pop,T['llamada']+.8,.4)
# bips de la báscula al subir
k=0;tb=T['pesa']+.7
while tb<T['pesa']+3.2:put(tone(1900,.05,.12),tb);tb+=.18-.08*min(1,(tb-T['pesa'])/3)
for i in range(3):put(tone(1900,.06,.16),T['pesa']+2.6+i*.3)
put(tone(2300,.35,.2),T['pesa']+3.2);put(stab([38,42,45],1.3,.45),T['pesa']+3.22)
# revelación: whoosh y cambio a algo cómico
put(zas,T['revela'],.6);put(ding,T['revela']+.55,.5)
for i,m in enumerate([72,76,79]):put(tone(hz(m),.18,.18,r=.08),T['revela']+.6+i*.12)
put(pop,T['revela']+1.3,.5)
# "womp womp" tuba
for i,(f,d) in enumerate([(hz(46),.35),(hz(45),.6)]):
    n=int(d*SR);t=np.arange(n)/SR;ff=f*(1-.04*t/d);y=np.sign(np.sin(2*np.pi*np.cumsum(ff)/SR))*.25+np.sin(2*np.pi*np.cumsum(ff)/SR)
    put(y*.12*env(n,.02,.15),T['revela']+1.9+i*.42)
# risa: golpes de ritmo
put(zas,T['risa'],.4)
for i in range(3):put(pop,T['risa']+.1+i*.15,.5)
for i,m in enumerate([67,71,74,71,67,71,74,79]):put(tone(hz(m),.12,.12,r=.06,kind='sq'),T['risa']+.2+i*.2)
# tuppers: ritmo intenso y un golpe por tupper
a=T['tuppers'];put(zas,a,.4)
for i in range(7):put(pop,a+.1+i*.18+.1,.45);k=int(.25*SR);tt=np.arange(k)/SR;put(np.sin(2*np.pi*55*tt)*np.exp(-tt*10)*.6,a+.1+i*.18)
put(stab([45,48,52],1.4,.35),a+1.3);put(ding,a+1.35,.4)
for i,m in enumerate([60,63,67,70,72,70,67,63]):put(tone(hz(m),.2,.08,r=.1,kind='sq'),a+1.8+i*.22)
# pide: música ligera + clics y pum
a=T['pide'];put(zas,a,.35)
for i in range(38):m=[60,64,67,72][i%4];put(tone(hz(m),.12,.07,r=.08),a+.1+i*.24)
for s0 in [.5,1.5,4.3,6.4]:put(rd('pop.mp3'),a+s0,.35);put(pop,a+s0+.3+.55,.6);put(ding,a+s0+.3+.6,.4);put(msg,a+s0+.05,.2)
put(pop,a+.3,.3)
# pregunta
a=T['pregunta'];put(zas,a,.4);put(ding,a+.8,.4);put(pop,a+1.2,.5)
for i,m in enumerate([72,74,76,79,76,79,84]):put(tone(hz(m),.16,.1,r=.08),a+.2+i*.4)
# cierre
a=T['cierre'];put(zas,a,.35);put(ding,a+.6,.45);put(pop,a+.9,.35);put(pop,a+1.2,.35)
for i,m in enumerate([72,76,79,84,79,84]):put(tone(hz(m),.2,.1,r=.1),a+.3+i*.55)
out=out/max(1e-6,np.abs(out).max())*.7
# voz (gratis) con la música más bajita debajo
L=json.load(open('voz/lineas.json'));duck=np.ones(N)
for k,off,txt,f,d in L:
    i=int((T[k]+off)*SR);duck[max(0,i-2400):i+int(d*SR)+4800]=.4
duck=np.convolve(duck,np.ones(4800)/4800,'same');out*=duck
for k,off,txt,f,d in L:
    v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32)
    v=v/max(1e-6,np.abs(v).max())*.8
    if k=='llamada':v=v*.8
    put(v,T[k]+off)
out=out/max(1e-6,np.abs(out).max())*.9
np.save('/tmp/bas_sfx.npy',out)
