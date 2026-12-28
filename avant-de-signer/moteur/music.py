import sys,json,numpy as np,soundfile as sf
O=sys.argv[1]+'/';SR=48000;v,sr=sf.read(O+'voix.wav');n=int(len(v)/sr*SR)+1
v=np.interp(np.arange(n)/SR,np.arange(len(v))/sr,v);t=np.arange(n)/SR;rng=np.random.default_rng(7)
sh=json.load(open(O+'plans.json'))['shots'];mus=np.zeros(n)
ch=[[110,130.81,164.81,220],[87.31,130.81,174.61,220],[98,123.47,146.83,196],[82.41,123.47,164.81,207.65]];bar=4.8
for i in range(int(t[-1]/bar)+1):
    a=int(i*bar*SR);b=min(n,int((i*bar+bar+1.2)*SR));k=np.arange(b-a)/SR;e=np.minimum(1,k/1.2)*np.clip((bar+1.2-k)/1.2,0,1)
    for f in ch[i%4]:
        for d in(-.4,.4):mus[a:b]+=.035*e*(np.sin(2*np.pi*(f+d)*k)+.35*np.sin(4*np.pi*(f+d)*k)+.12*np.sin(6*np.pi*(f+d)*k))
    for j in range(8): # pulsation feutrée et note pincée
        s=int((i*bar+j*bar/8)*SR)
        if s>=n:break
        m=min(n-s,int(.5*SR));k=np.arange(m)/SR;mus[s:s+m]+=.07*np.sin(2*np.pi*ch[i%4][0]/2*k)*np.exp(-k*11)*(1 if j%2==0 else .5)
        f=ch[i%4][[0,2,3,1,2,3,1,2][j]]*2;mus[s:s+m]+=.028*np.sin(2*np.pi*f*k)*np.exp(-k*7)
g=np.ones(n)
for a,b,_,_,h in sh:
    if h: g[(t>a-.5)&(t<b)]=.0
w=int(.12*SR);g=np.convolve(g,np.ones(w)/w,'same');mus*=g*np.minimum(1,(t[-1]-t)/.35).clip(0,1)
fx=np.zeros(n)
def put(a,x):
    s=max(0,int(a*SR));m=min(len(x),n-s);fx[s:s+m]+=x[:m]
k=np.arange(int(.09*SR))/SR;tick=.05*np.convolve(rng.standard_normal(len(k)),np.ones(6)/6,'same')*np.exp(-k*70)
k=np.arange(int(.9*SR))/SR;thud=.42*np.sin(2*np.pi*(48*k+9*(1-np.exp(-k*18))))*np.exp(-k*5.5)
for a,b,_,r,h in sh:put(a,thud if r or h else tick)
env=np.convolve(np.abs(v),np.ones(9600)/9600,'same');duck=1-.45*np.clip(env/.06,0,1)
y=v*.8+mus*1.0*duck+fx;sf.write(O+'mix.wav',np.stack([y,y],1)/max(1,np.abs(y).max()*1.02),SR)
