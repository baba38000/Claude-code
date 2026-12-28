import os,sys,json,re,numpy as np,soundfile as sf,sherpa_onnx as so,onnxruntime as ort,espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper as W
W.set_library(espeakng_loader.get_library_path());W.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
D=os.environ['MODELES']+'/';k=D+'kokoro-multi-lang-v1_0/'
FILS=int(os.environ.get('FILS',4));ep=json.load(open(sys.argv[1]));O=sys.argv[2]+'/';sp=float(ep.get('vitesse',1.04))
o=ort.SessionOptions();o.intra_op_num_threads=FILS;S=ort.InferenceSession(k+'model.onnx',o)
tok={}
for l in open(k+'tokens.txt',encoding='utf8'):
    a=l.rstrip('\n').rsplit(' ',1);tok[a[0] if a[0] else ' ']=int(a[1])
V=np.fromfile(k+'voices.bin',np.float32).reshape(-1,510,1,256)[30]
names=[i.name for i in S.get_inputs()]
def gen(s):
    p=phonemize(s,'fr-fr','espeak',preserve_punctuation=True,with_stress=True,language_switch='remove-flags').strip().replace('\u0303','̃').replace('-','')
    miss={c for c in p if c not in tok}
    if miss:print('MISSING',miss,p)
    t=[tok[c] for c in p if c in tok]
    return S.run(None,{names[0]:np.array([[0]+t+[0]],np.int64),names[1]:V[len(t)],names[2]:np.array([sp],np.float32)})[0].squeeze()
VOIX=str(ep.get('voix') or open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'voix.txt')).read().strip())
if VOIX.isdigit(): # Supertonic 3, voix 0 à 9
    import glob
    d=glob.glob(D+'sherpa-onnx-supertonic-3*/')[0]
    STONIC=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(*[d+f for f in('duration_predictor.int8.onnx','text_encoder.int8.onnx','vector_estimator.int8.onnx','vocoder.int8.onnx','tts.json','unicode_indexer.bin','voice.bin')]),num_threads=FILS)))
    def gen(s):
        g=so.GenerationConfig();g.sid=int(VOIX);g.speed=sp;g.num_steps=16;g.extra={'lang':'fr'}
        r=STONIC.generate(s,g);y=np.array(r.samples,np.float32);n=int(len(y)*24000/r.sample_rate)
        F=np.fft.rfft(y);F=F[:n//2+1] if n<len(y) else F # rééchantillonnage à 24 kHz
        return (np.fft.irfft(F,n)*n/len(y)).astype(np.float32)
if not VOIX.isdigit() and VOIX!='kokoro': # Pocket TTS (Kyutai, CC BY 4.0)
    import torch;torch.set_num_threads(FILS)
    from pocket_tts import TTSModel
    PK=TTSModel.load_model(language='french');ETAT=PK.get_state_for_audio_prompt(VOIX);assert PK.sample_rate==24000
    def gen(s):return PK.generate_audio(ETAT,s).numpy().astype(np.float32)
w=D+'asr/sherpa-onnx-whisper-small/small-'
asr=so.OfflineRecognizer.from_whisper(encoder=w+'encoder.int8.onnx',decoder=w+'decoder.int8.onnx',tokens=w+'tokens.txt',language='fr',num_threads=FILS)
SR=24000;out=[];T=0;L=[]
from num2words import num2words
def lettres(s): # nombres, %, € en toutes lettres
    s=re.sub(r'\b1er\b','premier',s)
    s=re.sub(r'(?<=\d)[ \u00a0\u202f](?=\d{3}\b)','',s)
    s=re.sub(r'(\d+),(\d+)',lambda m:num2words(int(m[1]),lang='fr')+' virgule '+('zéro '*(len(m[2])-len(m[2].lstrip('0'))) if m[2].strip('0') else '')+num2words(int(m[2]),lang='fr'),s)
    s=re.sub(r'\d+',lambda m:num2words(int(m[0]),lang='fr'),s)
    return s.replace('%','pour cent').replace('€','euros')
def trim(x):
    i=np.where(np.abs(x)>.004)[0];return x[max(0,i[0]-480):i[-1]+2600]
import unicodedata,difflib
def norme(s):
    s=unicodedata.normalize('NFD',lettres(s).lower());return re.sub(r'[^a-z]','',s)
def entendre(x):
    st=asr.create_stream();st.accept_waveform(SR,np.concatenate([x,np.zeros(12000,np.float32)]));asr.decode_stream(st);return st.result.text.strip()
ESSAIS=1 if VOIX.isdigit() or VOIX=='kokoro' else 5
for l in ep['lignes']:
    s,p=l['dit'],l.get('pause',.2);best=None
    for k in range(ESSAIS): # garder la prise la mieux comprise
        x=trim(gen(lettres(s)));h=entendre(x);r=difflib.SequenceMatcher(None,norme(s),norme(h),autojunk=False).ratio()
        if best is None or r>best[0]:best=(r,x,h)
        if r>.985:break
    r,x,h=best
    L.append(dict(text=s,start=round(T,3),end=round(T+len(x)/SR,3)))
    print(f"{T:5.1f} {len(x)/SR:4.1f} | {s}\n              > {h}"+('' if r>.93 else f'   << A VERIFIER ({r:.2f})'),flush=True)
    out+=[x,np.zeros(int(p*SR),np.float32)];T+=len(x)/SR+p
y=np.concatenate(out);sf.write(O+'voix.wav',y/np.abs(y).max()*.9,SR);json.dump(dict(dur=len(y)/SR,lines=L),open(O+'voix.json','w'),ensure_ascii=False);print(f'DUREE {len(y)/SR:.1f} s')
