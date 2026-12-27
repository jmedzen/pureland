"""R513. Cut the recorded notes for the web: trim, tune, level, loop, encode, pack.

python3 -I prep.py <folder with the two libraries> <output folder>
"""
import sys,tempfile,subprocess,json,struct,numpy as np
from pathlib import Path
from multiprocessing import Pool
from scipy import signal
SRC,OUT=Path(sys.argv[1]),Path(sys.argv[2])
V='vcsl/';C='vsco-2-ce/'
HARP=V+'Chordophones/Composite Chordophones/Concert Harp/KSHarp_'
FOLK=V+'Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_'
TRANH=V+'Chordophones/Zithers/Dan Tranh/'
FLUTE=C+'Woodwinds/Flute/susvib/LDFlute_susvib_'
CHIME=V+'Idiophones/Struck Idiophones/Hand Chimes/sus_'
BOW=V+'Idiophones/Struck Idiophones/Vibraphone/Bowed/Vibes_bowed_'
REED=V+'Aerophones/Free Aerophones/Harmonica-Hohner-Special20-C/Sustains/Soft/Hohner-Special20_Soft_'
FRAME=V+'Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_'
HAND=C+'VSCO 1 Percussion/drums/other/ethnic/giant/hand/EthnicLargeHand_hit_'
NEP=C+'Miscellania Raw/Misc 2/NepaleseBells/'
WC=V+'Idiophones/Struck Idiophones/Mark Trees/Legacy/'
# instrument, layer, file, midi, pack (0 first, 1 soon, 2 rich), seconds, kind
rows=[]
def add(inst,v,f,m,pack,sec,**k):rows.append(dict(i=inst,v=v,f=f,m=m,p=pack,sec=sec,**k))
for n,m,s in [('G1',31,6.5),('B1',35,6.5),('D2',38,6.5),('F2',41,6.5),('A2',45,6.5),('C3',48,6.3),('E3',52,6.2),('G3',55,6),('B3',59,6),('D4',62,5.8),('F4',65,5.4),('A4',69,5),('C5',72,4.6),('E5',76,4.2),('G5',79,3.6),('B5',83,3),('D6',86,2.6),('F6',89,2.2),('A6',93,1.8),('B6',95,1.6)]:
    first=n in('D2','A2','E3','B3','D4','A4','E5','B5','F6')
    soft={'G1':None,'C3':'mf3'}.get(n,'mf1');loud={'C3':'f2'}.get(n,'f1')
    if soft:add('harp',0,HARP+f'{n}_{soft}.wav',m,0 if first else 1 if n=='A6' else 2,s)
    if n not in('G1',):add('harp',1,HARP+f'{n}_{loud}.wav',m,1 if n in('D2','B3','E5','B5') else 2,s)
for n,m,s in [('D1',38,5.5),('F#1',42,5.5),('A#1',46,5.5),('D2',50,5.2),('F#2',54,5),('A#2',58,4.8),('D3',62,4.5),('F#3',66,4.2),('A#3',70,3.8),('D4',74,3.8),('F#4',78,3),('A#4',82,2.4),('D5',86,2),('F#5',90,1.6),('G#5',92,1.4)]:
    add('konghou',1,FOLK+f'{n}_v3_RR1.wav',m,1 if n in('D1','A#1','F#2','D3','A#3','F#4','D5','G#5') else 2,s)
    add('konghou',0,FOLK+f'{n}_v2_RR1.wav',m,2,s) if n in('D1','A#1','F#2','D3','A#3','F#4','D5') else None
for n,m in [('B1',47),('D#2',51),('G#2',56),('C#3',61),('F#3',66),('B3',71),('D#4',75),('G#4',80),('B4',83)]:
    add('pipa',1,TRANH+f'Normal/{n}_f_1.wav',m,1 if n in('B1','G#2','C#3','F#3','B3','D#4','G#4') else 2,3.4,mono=1,sr=44100)
    if n in('G#2','C#3','F#3','B3','D#4','G#4'):add('pipa',0,TRANH+f'Normal/{n}_mf_1.wav',m,2,3.4,mono=1,sr=44100)
for n,m in [('C#3',61),('F#3',66),('B3',71),('D#4',75),('G#4',80)]:
    add('roll',1,TRANH+f'Tremolo/{n}_Trem_1.wav',m,2,3.6,mono=1,sr=44100)
for n,m,s in [('C3',60,5),('E3',64,5),('A3',69,5),('C4',72,5),('E4',76,5),('A4',81,5),('C5',84,5),('E5',88,4.6),('A5',93,4.2)]:
    add('flute',1,FLUTE+f'{n}_v1_1.wav',m,1 if n!='C3' else 2,s,sus=1,sr=44100)
for n,m,s in [('C3',60,6),('E3',64,5.6),('G#3',68,5.2),('A#3',70,5),('C4',72,5),('E4',76,4.4),('F#4',78,3.6),('A4',81,4.4),('D5',86,4),('F#5',90,3.2),('A#5',94,2.6)]:
    add('chime',1,CHIME+f'{n}_r01_main.wav',m,0 if n in('C3','G#3','C4','F#4','D5','A#5') else 2,s)
for n,m in [('E3',64),('D4',74),('A4',81),('E5',88)]:
    add('halo',1,BOW+f'{n}_rr1_Main.wav',m,1 if n in('D4','A4') else 2,9,sus=1,swell=1)
for n,m in [('C3',60),('G3',67),('C4',72),('G4',79),('C5',84)]:
    add('sheng',1,REED+f'{n}.wav',m,1,4.4,mono=1,sus=1,loop=(1.3,2.0,.45))
for k,(f,p) in enumerate([(FRAME+'v2_rr1_Sum.wav',1),(FRAME+'v2_rr2_Sum.wav',1),(FRAME+'v3_rr1_Sum.wav',2),(FRAME+'v3_rr2_Sum.wav',2)]):
    add('drum',k//2,f,50,p,2.4,mono=1,notune=1)
for f,p in [('fx1_short_r06_main.wav',1),('fx3_short_r03_main.wav',2),('fx_med_main.wav',1)]:
    add('bell',1,NEP+f,86,p,4.5,notune=1,sr=44100)
add('breeze',1,WC+'windchimes_slowAsc1.wav',86,1,9.5,notune=1,sr=44100)
SR0=44100
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',str(p),'-f','f32le','-ac','2','-ar',str(SR0),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2).astype(np.float64)
def tune(x,sr,m0,sus=False):
    """Cents-accurate pitch from the partials near the expected note."""
    a,b=(.3,3.2) if sus else (.12,1.6);x=x[int(a*sr):int((a+b)*sr)];x=x*np.hanning(len(x));N=1<<19;S=np.abs(np.fft.rfft(x,N));w=[];c=[]
    f0=440*2**((m0-69)/12)
    for k in range(1,6):
        a,b=(int(f0*k*2**(d/12)*N/sr) for d in(-.7,.7))
        if b>=len(S)-2 or f0*k>5000:break
        i=a+int(np.argmax(S[a:b]))
        if i in(a,b-1):continue
        y=np.log(S[i-1:i+2]+1e-20);d=.5*(y[0]-y[2])/(y[0]-2*y[1]+y[2]);f=(i+d)*sr/N/k
        c.append(69+12*np.log2(f/440));w.append(S[i]/k**.5)
    c=np.array(c);w=np.array(w);med=c[np.argmax(w)];ok=abs(c-med)<.12
    return float((c[ok]*w[ok]).sum()/w[ok].sum())
def kweight(x,sr):
    # BS.1770 shelving and high pass, designed at this rate
    def bq(f0,g,q,kind):
        A=10**(g/40);w=2*np.pi*f0/sr;al=np.sin(w)/(2*q);c=np.cos(w)
        if kind=='hs':
            b=[A*((A+1)+(A-1)*c+2*A**.5*al),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-2*A**.5*al)];a=[(A+1)-(A-1)*c+2*A**.5*al,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-2*A**.5*al]
        else:b=[(1+c)/2,-(1+c),(1+c)/2];a=[1+al,-2*c,1-al]
        return np.array(b)/a[0],np.array(a)/a[0]
    for z in(bq(1681.97,4,.7072,'hs'),bq(38.1,0,.5003,'hp')):x=signal.lfilter(*z,x,axis=0)
    return x
def loud(x,sr,sus):
    e=(kweight(x,sr)**2).sum(1);n=int(.4*sr);c=np.convolve(e,np.ones(n)/n,'valid')[::256]
    return float(10*np.log10((np.median(c) if sus else c.max())+1e-14)-.691)
M=3000
def looped(x,sr,at,length,xf):
    # The seam is put where the wave before the end best matches the wave before the start.
    # A breath that swells would come round as a pulse, so the level is evened out first.
    e=np.sqrt(np.convolve(x.mean(1)**2,np.hanning(int(.3*sr))/np.hanning(int(.3*sr)).sum(),'same')+1e-9);k=int((at-.6)*sr);g=np.median(e[k:int((at+length)*sr)])/e;g[:k]=1;w=int(.25*sr);g[k:k+w]=1+(g[k:k+w]-1)*np.linspace(0,1,w);x=x*np.clip(g,.3,3)[:,None]
    A=int(at*sr);X=int(xf*sr);m=x.mean(1);w=m[A-X:A];lo=int(length*sr);hi=min(int((length+.9)*sr),len(m)-A-1)
    seg=m[A+lo-X:A+hi];c=signal.fftconvolve(seg,w[::-1],'valid');e=np.cumsum(np.r_[0,seg**2]);e=e[X:]-e[:-X]
    rr=c/np.sqrt(e*(w@w)+1e-20);k=int(np.argmax(rr));best=(float(rr[k]),lo+k)
    r,L=best;t=(np.arange(X)+.5)/X;a=np.cos(t*np.pi/2);b=np.sin(t*np.pi/2);n=np.sqrt(1+2*a*b*max(-.5,min(1,r)))
    # equal loudness on both sides of the seam
    y=x[:A+L].copy();ga=np.sqrt((x[A-X:A]**2).mean()/(x[A+L-X:A+L]**2).mean());ramp=1+(ga-1)*np.clip((np.arange(A,A+L)-A)/L,0,1)
    y[A:A+L]*=ramp[:,None];y[A+L-X:A+L]=(y[A+L-X:A+L]*a[:,None]+x[A-X:A]*b[:,None])/n[:,None]
    y=np.concatenate([y,y[A:A+2*M+1200]])
    return y,(A+M)/sr,(A+M+L)/sr,r
def one(r):
    x=load(SRC/r['f']);sos=signal.butter(2,28,'hp',fs=SR0,output='sos');x=signal.sosfilt(sos,x,axis=0)
    e=np.abs(x).max(1);pk=e[:int(SR0*8)].max();sus=r.get('sus')
    th=pk*(.02 if sus else .012);on=int(np.argmax(e>th));on=max(0,on-int(.004*SR0))
    if sus and not r.get('swell'):on+=0
    x=x[on:];floor=0
    n=min(len(x),int((r['sec']+(2 if r.get('loop') else 0))*SR0));x=x[:n]
    if r.get('mono'):x=x.mean(1,keepdims=True)
    m=r['m'] if r.get('notune') else tune(x.mean(1),SR0,r['m'],sus)
    sr=r.get('sr',32000)
    if sr!=SR0:x=signal.resample_poly(x,320,441,axis=0,window=('kaiser',9))
    lp=None;corr=None
    if r.get('loop'):x,a,b,corr=looped(x,sr,*r['loop']);lp=(a,b)
    k=int(.002*sr);x[:k]*=np.linspace(0,1,k)[:,None]
    if not lp:
        k=int(len(x)*(.3 if sus else .42));x[-k:]*=(np.cos(np.linspace(0,np.pi,k))*.5+.5)[:,None]**1.3
    p=np.abs(x).max();x*=10**(-3/20)/p
    L=loud(x[:,:] if x.shape[1]==2 else np.repeat(x,2,1),sr,sus)
    rate='96k' if r.get('mono') else ('160k' if sr==44100 else '128k')
    raw=x.astype(np.float32).tobytes();ch=x.shape[1]
    with tempfile.TemporaryDirectory() as td:
        t=Path(td)/'a.mp3' # a real file, so that the encoder can go back and note its delay
        subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(sr),'-ac',str(ch),'-i','-','-c:a','libmp3lame','-b:a',rate,'-compression_level','0','-map_metadata','-1','-id3v2_version','0',str(t)],input=raw,check=True)
        mp3=t.read_bytes();back=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(t),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,ch)
    q=min(len(back),len(x));err=10*np.log10(((back[:q]-x[:q])**2).mean()/(x[:q]**2).mean())
    return dict(i=r['i'],v=r['v'],m=round(m,3),want=r['m'],g=round(10**((-23-L)/20),4),sr=sr,ch=ch,d=round(len(x)/sr,3),loop=lp and [round(v,5) for v in lp],p=r['p'],f=r['f'],corr=corr,err=float(err),pk=float(np.abs(back).max())),mp3
if __name__=='__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    with Pool(4) as q:done=q.map(one,rows,2)
    for pack in(0,1,2):
        head=[];blob=b''
        for d,b in done:
            if d['p']!=pack:continue
            e={k:d[k] for k in('i','v','m','g','sr','d')};e['n']=len(b)
            if d['loop']:e['loop']=d['loop']
            head.append(e);blob+=b
        h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
        (OUT/f'music-{pack}.bin').write_bytes(b'M513'+struct.pack('<I',len(h))+h+blob)
        dec=sum(d['d']*d['sr']*d['ch']*4 for d,_ in done if d['p']==pack)
        print(pack,len(head),'samples',(OUT/f'music-{pack}.bin').stat().st_size,'bytes, decoded MB',round(dec/1e6,1))
    json.dump([d for d,_ in done],open(OUT/'samples.json','w'),indent=0)
