# Umrisse der Fotos, Sehstrahlen und Schnitt mit Ebenen
import cv2,numpy as np,json
import os; HIER=os.path.dirname(os.path.abspath(__file__))+'/'
from kalib import drehung
F=os.path.join(os.environ.get('FIGUR_FOTOS','.'),'IMG-20261224-WA00%s.jpg') # Fotos bleiben außerhalb des Projekts
D=json.load(open(HIER+'kameras.json')); f=D['f']
def kam(n): p=np.array(D['kam'][n]); R=drehung(*p[:3]); return R,p[3:],-R.T@p[3:]
def strahl(n,u):
    R,t,C=kam(n); u=np.atleast_2d(u); d=np.stack([(u[:,0]-1500)/f,(u[:,1]-2000)/f,np.ones(len(u))],1)@R; return C,d
def ebene(n,u,achse,wert):
    C,d=strahl(n,u); s=(wert-C[achse])/d[:,achse]; return C+d*s[:,None]
box={'41':(1190,560,520,640),'47':(1190,460,560,640),'19':(1190,360,720,760),'50':(1040,560,720,760),'43':(1200,540,520,640),'23':(1110,500,560,560)}
def maske(n,t=26,auf=9):
    x,y,b,h=box[n]; im=cv2.imread(F%n)[y:y+h,x:x+b]; lab=cv2.cvtColor(cv2.bilateralFilter(im,7,25,5),cv2.COLOR_BGR2LAB).astype('f4')
    # Wand: ebene Farbverteilung aus hellen, farblosen Pixeln schätzen
    yy,xx=np.mgrid[:h,:b]/500.; A=np.stack([np.ones_like(xx),xx,yy,xx*yy,xx**2,yy**2],-1)
    w=(np.abs(lab[...,1]-128)<6)&(np.abs(lab[...,2]-128)<8)&(lab[...,0]>150)
    for _ in range(6):
        c,*_=np.linalg.lstsq(A[w][::7],lab[w][::7],rcond=None); e=lab-A@c; dist=np.sqrt((e**2*np.array([1,4,4])).sum(-1)); w=dist<14
    m=(dist>t).astype('u1'); 
    fein=m.copy(); k=cv2.getStructuringElement(2,(auf,auf)); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(7,7))); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,k)
    l,lab_,st,_=cv2.connectedComponentsWithStats(m); m=(lab_==1+st[1:,4].argmax()).astype('u1'); m=1-m; l,lab_,st,_=cv2.connectedComponentsWithStats(m)
    for i in range(1,l):
        if st[i,4]<1500: m[lab_==i]=0
    return 1-m,dist,(x,y)
def kontur(n,**k):
    m,_,(x,y)=maske(n,**k); c=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len)[:,0]; r=(c[:,0]>1)&(c[:,1]>1)&(c[:,0]<m.shape[1]-2)&(c[:,1]<m.shape[0]-2); return c[r]+np.array([x,y]),m
