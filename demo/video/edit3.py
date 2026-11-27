"""시연 영상 v3: raw3/*.mov → 핵심 장면만, 화면 전체(아래 잘림 없음) + 아래 자막 띠 + 장면 사이 부드러운 전환"""
import subprocess, os
V='/Users/jun/aigen/rubrix/demo/video/'; R=V+'raw3/'; C=V+'cap3/'; O=V+'cut3/'
os.makedirs(O,exist_ok=True)
SP=1.45
# (클립, 시작, 끝, 자막)
SEG=[('R1b',0,3.2,1,0.55),('R1b',3.2,11,2,0.75),('R1b',11,13,2,1.0),
     ('R2',1.5,12.5,3,1.3),('R2',13.3,17,3,1.0),
     ('R3',1.5,6,4,1.0),('R3',37,43,4,1.0),
     ('R3',46,62,5,1.5),
     ('R3',66.5,69.5,5,1.45),('R3',71.3,79,6,1.5),('R3',81.5,86,6,1.1),
     ('R5',2.5,17,7,1.6),
     ('R5',17,21,8,1.0),('R5',38.5,44,8,1.0),('R5',44,56,8,1.3),('R5',57,70,8,1.4),
     ('R6b',1,8,9,1.0),('R6b',22.5,26.5,9,1.0),('R6b',88.5,93,9,1.0),('R6b',97,105,9,1.0),('R6b',111,120,9,1.15),
     ('R7',2.5,24,11,1.4),
     ('R9',0.3,4.2,12,0.75),('R9',4.2,5.8,12,0.8),('R9',5.8,10.5,12,1.0)]
XF=0.35
def run(a): subprocess.run(a,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
def dur(f): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
files=[]
def card(name,img,t):
    out=O+name+'.mp4';run(['ffmpeg','-y','-loop','1','-t',str(t),'-i',img,'-vf','scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:white,fps=30,format=yuv420p','-c:v','libx264','-crf','18',out]);return out
files.append(card('00_title','/Users/jun/aigen/rubrix/demo/rubrix_핵심.png',5.0))
for i,seg in enumerate(SEG,1):
    clip,s,e,cap=seg[:4];sp=seg[4] if len(seg)>4 else SP
    out=O+f'{i:02d}.mp4'
    fc=(f"[0:v]crop=2640:1490:168:26,scale=1920:-2:flags=lanczos,crop=1920:1080,setpts=PTS/{sp},fps=30[v];[v][1:v]overlay=0:880,format=yuv420p[o]")
    run(['ffmpeg','-y','-ss',str(s),'-to',str(e),'-i',R+clip+'.mov','-i',C+f'o{cap:02d}.png','-filter_complex',fc,'-map','[o]','-an','-c:v','libx264','-crf','18','-preset','medium',out])
    files.append(out)
files.append(card('99_end','/Users/jun/aigen/rubrix/demo/rubrix_흐름도.png',3.5))
ds=[dur(f) for f in files];args=['ffmpeg','-y']
for f in files: args+=['-i',f]
fc=[];prev='[0:v]';acc=ds[0]
for i in range(1,len(files)):
    off=acc-XF;lab=f'[x{i}]';fc.append(f"{prev}[{i}:v]xfade=transition=fade:duration={XF}:offset={off:.3f}{lab}");prev=lab;acc+=ds[i]-XF
args+=['-filter_complex',';'.join(fc),'-map',prev,'-c:v','libx264','-crf','19','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart',V+'rubrix_시연영상.mp4']
run(args);print('done',round(acc,1))
