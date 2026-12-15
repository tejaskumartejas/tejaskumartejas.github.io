"""Render an offline fallback using the Hindi rules of eSpeak NG."""
from ctypes import CDLL, c_short, c_void_p, c_int, POINTER, CFUNCTYPE, string_at, c_char_p, byref
from pathlib import Path
import json, espeakng_loader, lameenc
lib=CDLL(str(espeakng_loader.get_library_path()))
path=Path(espeakng_loader.get_data_path())
if path.name=='espeak-ng-data': path=path.parent
rate=lib.espeak_Initialize(2,0,str(path).encode(),0)
assert rate>0 and lib.espeak_SetVoiceByName(b'hi')==0
lib.espeak_SetParameter(1,145,0)
lib.espeak_TextToPhonemes.restype=c_char_p
for word in 'हनुमान शिव गणेश चालीसा ओम लक्ष्मी श्री ज्ञान विष्णु श्रीगुरु दुर्गा व्रत'.split():
    s=c_char_p(word.encode())
    print(word,lib.espeak_TextToPhonemes(byref(s),1,2).decode())
@CFUNCTYPE(c_int,POINTER(c_short),c_int,c_void_p)
def callback(ptr,count,events):
    if ptr and count: pcm.extend(string_at(ptr,count*2))
    return 0
lib.espeak_SetSynthCallback(callback)
out=Path('dist/audio')
out.mkdir(exist_ok=True)
for name,line in json.loads(Path('lines.json').read_text()).items():
    pcm=bytearray()
    encoded=line.encode()
    assert lib.espeak_Synth(encoded,len(encoded)+1,0,1,0,1,None,None)==0 and len(pcm)>2000,name
    enc=lameenc.Encoder()
    enc.set_in_sample_rate(rate)
    enc.set_channels(1)
    enc.set_bit_rate(48)
    enc.set_quality(5)
    (out/(name+'.mp3')).write_bytes(enc.encode(bytes(pcm))+enc.flush())
print('Speech files',len(list(out.glob('*.mp3'))))
