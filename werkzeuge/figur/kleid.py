# Oberkörper: T-Shirt, offenes Sakko mit Kragen und Revers. Maße in mm im Rundgang (y ab Boden, Mitte des Schemels = 0)
import numpy as np,cv2
from stereo import BILD
from misch import mische,sm
KOPF=np.array([0,1386.,62.]) # Ort des Kopfursprungs (zwischen den Pupillen in der Höhe, Ohrachse in der Tiefe)
e=2/2.5; sp=lambda a:np.sign(a)*np.abs(a)**e
def cr(tab,t): # glatte Zwischenwerte (monoton, PCHIP)
    tab=np.asarray(tab,float); n=len(tab); d=np.diff(tab,axis=0); m=np.zeros_like(tab); s=d[:-1]*d[1:]; m[1:-1]=np.where(s>0,2*s/(d[:-1]+d[1:]+1e-12),0); m[0],m[-1]=d[0],d[-1]
    t=np.clip(np.asarray(t,float),0,n-1-1e-9); i=t.astype(int); f=(t-i)[...,None]; return tab[i]*(1+2*f)*(1-f)**2+tab[i+1]*f*f*(3-2*f)+m[i]*f*(1-f)**2-m[i+1]*f*f*(1-f)
# yvorn, yseite, yhinten, rx, rz vorn, rz hinten, zmitte, xkante
J=np.array([[1272,1286,1318,82,55,67,37,76],[1245,1279,1301,115,69,79,34,77],[1222,1260,1270,175,95,100,22,78],[1204,1245,1236,217,112,121,12,78],[1184,1225,1200,230,121,133,8,79],[1150,1190,1160,226,130,139,8,80],[1100,1130,1108,211,141,142,8,82],[1040,1050,1045,202,150,141,8,84],[980,985,980,198,158,137,8,87],[920,920,915,198,167,136,8,90],[862,858,850,203,178,141,8,92],[828,800,790,212,196,149,8,94],[812,748,733,221,228,158,8,99],[800,695,678,227,266,167,8,109],[786,655,642,229,296,171,8,128]],float)
H=np.array([[1229,1249,1306,73.5,64,59,37],[1222,1246,1296,88,71,68,35],[1208,1236,1268,130,84,82,26],[1190,1222,1232,175,99,105,14],[1165,1195,1195,196,110,120,8],[1120,1140,1140,196,124,128,8],[1040,1040,1040,188,138,128,8],[960,960,960,184,150,124,8],[890,890,890,186,160,124,8],[840,840,840,190,162,128,8],[800,800,800,188,150,130,8],[770,770,770,170,130,120,8]],float)
def ringe(tab,t,a):
    q=cr(tab,t); c,s=np.cos(a),np.sin(a); wf,wb=np.maximum(c,0)**1.5,np.maximum(-c,0)**1.5; q=[q[...,i] for i in range(q.shape[-1])]
    return np.stack([q[3]*sp(s),q[0]*wf+q[2]*wb+q[1]*(1-wf-wb),q[6]+np.where(c>0,q[4],q[5])*sp(c)],-1)
def schenkel(P,luft=8.): # Stoff liegt auf den Oberschenkeln auf
    x,y,z=P[...,0],P[...,1],P[...,2]; l=np.clip((z-6)/np.cos(.18),0,460); r=np.interp(l,[0,91,140,180,260,330,390],[88,97,93,91,84.5,78.5,76]); d=np.abs(np.abs(x)-108); o=734-(z-6)*np.tan(.18)+np.sqrt(np.maximum(r*r-d*d,0))/np.cos(.18)+luft
    P=P.copy(); drauf=(d<r*.985)&(z>20); P[...,1]=np.where(drauf,np.maximum(y,o),y); return P
def kante(t): q=cr(J,t); return np.arcsin(np.clip((q[...,7]/q[...,3])**(1/e),0,1))
def rausch(shape,sig,seed): r=np.random.default_rng(seed).normal(size=shape).astype('f4'); r=cv2.GaussianBlur(r,(0,0),sigmaX=sig[0],sigmaY=sig[1],borderType=cv2.BORDER_REFLECT); return r/r.std()
def zeilen(m): # Zeilen gleicher Bogenlänge
    t=np.linspace(0,14,600); L=0
    for a in(.75,1.6,2.4,3.14): X=ringe(J,t,np.full(600,a)); L=L+np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))]
    L=.75*L/L[-1]+.25*t/14; return np.interp(np.linspace(0,1,m),L,t)
def flaeche(a,t): return schenkel(ringe(J,t,a))
def falten(n,m):
    u=np.linspace(0,1,n)[None]; v=np.linspace(0,1,m)[:,None]; f=rausch((m*4,n*4),(9,46),3)[::4,::4]*2.6*sm(v,.25,.95)+rausch((m*4,n*4),(20,13),7)[::4,::4]*1.5*sm(v,.15,.4)+rausch((m*4,n*4),(34,8),11)[::4,::4]*1.6*sm(v,.35,.6)*(1-sm(v,.7,.9)); return f*np.minimum(1,np.minimum(u,1-u)*14)
def normal(X): n=np.cross(np.gradient(X,axis=1),np.gradient(X,axis=0)); return n/np.linalg.norm(n,axis=-1,keepdims=True).clip(1e-9)
def jacke(n,m,falt=True):
    t=zeilen(m)[:,None]*np.ones((1,n)); a0=kante(t); u=np.linspace(0,1,n)[None]*np.ones((m,1)); a=a0+(2*np.pi-2*a0)*u; X=flaeche(a,t); 
    if falt: N=normal(X); s=np.sign((N[m//2,n//2]*[0,0,-1]).sum()); f=falten(n,m); X=schenkel(X+N*s*f[...,None],6); X[:,[0,-1]]=(X[:,[0,-1]])
    return X,a,t
def hemd(n,m): t=np.linspace(0,11,m)[:,None]*np.ones((1,n)); a=np.linspace(-np.pi,np.pi,n)[None]*np.ones((m,1)); X=ringe(H,t,a); X[...,2]+=np.where(np.cos(a)>.3,rausch((m*4,n*4),(16,7),5)[::4,::4]*1.4*sm(t,3,6),0); X[:,-1]=X[:,0]; return X
def aussen(a,t,d): # Punkt d mm über der Sakkofläche
    h=1e-3; X=flaeche(a,t); n=np.cross(flaeche(a+h,t)-X,flaeche(a,t+h)-X); n/=np.linalg.norm(n,axis=-1,keepdims=True); m=X-np.stack([0*a,X[...,1],0*a+8.],-1); n*=np.sign((n*m).sum(-1,keepdims=True)+np.where(t[...,None]<4,n[...,1:2]*40*np.sign(1),0)); return X+n*np.asarray(d)[...,None]
def revers(seite,m=34):
    t=.75+(10.05-.75)*np.linspace(0,1,m)**1.15; a0=kante(t); q=cr(J,t); w=np.interp(t,[.75,1.0,2.6,4.5,7,9.3,10.05],[34,47,57,51,34,14,5]); aus=[]
    for f,d in((-.02,-5),(0,2.5),(.12,6.5),(.45,6.),(.8,5.),(.97,4.2),(1.0,.3)):
        k=np.maximum(np.hypot(q[:,3]*np.cos(a0),q[:,4]*np.sin(a0)),45); a=a0+w*f/k*np.interp(t,[.75,2,4],[1.15,1.1,1.0]); aus.append(aussen(a,t,np.full(m,float(d))))
    X=np.stack(aus,1); X[...,0]*=seite; return X
def kragen(n=61):
    a=np.linspace(.86,2*np.pi-.86,n); t0=np.zeros(n); N=ringe(J,t0,a); c=N.copy(); mit=np.array([0,0,37.]); r=(N-mit)*[1,0,1]; r/=np.linalg.norm(r,axis=1,keepdims=True); hint=(1-np.cos(a))/2; ho=np.interp(hint,[.17,.5,1],[5,13,16]); lang=np.interp(hint,[.17,.24,.5,1],[.62,.92,1.02,1.12]); fl=lambda f,d:aussen(a,lang*f,np.full(n,float(d)))
    top=N+[0,1,0]*ho[:,None]; return np.stack([N-r*5-[0,16,0],top-r*3.5-[0,3,0],top-r*.5+[0,1,0],top+r*3.2-[0,1.5,0],.5*(top+r*7)+.5*fl(.42,8)-[0,1,0],fl(.62,7),fl(.88,5.5),fl(1.0,4.5),fl(1.01,0)],0)
def leinen(b,h,dreh=False): # Stoffmuster ohne grobe Schattierung
    k=BILD['23'][1270:1610,1425:1625].astype('f4'); g=cv2.GaussianBlur(k,(0,0),24,borderType=cv2.BORDER_REFLECT); k=k-g+k.reshape(-1,3).mean(0); k=np.vstack([k,k[::-1]]); k=np.hstack([k,k[:,::-1]]); k=np.tile(k,(1+h//k.shape[0],1+b//k.shape[1],1)); return k[:h,:b]
def jackenbild(b,h):
    X,a,t=jacke(b,h,False); s=np.r_[np.zeros((1,b)),np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=-1),axis=0)]; x=X[...,0]; c=np.cos(a)
    # vorn: Bogenlänge ab Höhe des Ausschnitts
    i=np.abs(X[...,1]-1231).argmin(0); sv=s-s[i,np.arange(b)][None]; A=cv2.remap(BILD['41'],(1450+x*1.70).astype('f4'),(1175+sv*1.72).astype('f4'),cv2.INTER_CUBIC); B=cv2.remap(BILD['23'],(1400-x*1.80).astype('f4'),(952+s*1.84).astype('f4'),cv2.INTER_CUBIC)
    gA=sm(c,.12,.4)*(1-sm(np.abs(x),148,164))*sm(sv,-10,25)*sm(np.abs(x),104,116); gB=sm(-c,.12,.4)*(1-sm(np.abs(x),158,176))*sm(s,60,95)*(1-sm(s,690,716)); L=leinen(b,h); gL=np.clip(1-gA-gB,0,1)*.999+.001
    # Helligkeit des Musters an die Nachbarn angleichen: Mittel der Fotos
    mA=A[gA>.9].mean(0); mB=B[gB>.9].mean(0); L=L-L.reshape(-1,3).mean(0)+(mA+mB)/2; print('Stofffarben',mA.round(),mB.round()); A=A.astype('f4')+(mB-mA)*.45; B=B.astype('f4')+(mA-mB)*.35
    return mische([A,B,L],[g.astype('f4') for g in(gA,gB,gL)],5)
def aermelbild(b,h):
    P=np.array([(364,858,46),(368,890,56),(372,960,62),(378,1060,64),(390,1150,62),(408,1220,56),(432,1282,50),(448,1314,47),(454,1328,46)],float); P[:,0]=500+P[:,0]/.4; P[:,1]=700+(P[:,1]-760)/.4; P[:,2]/=.4
    L=np.r_[0,np.cumsum(np.hypot(*np.diff(P[:,:2],axis=0).T))]; v=np.linspace(0,L[-1],h); q=np.stack([np.interp(v,L,P[:,i]) for i in range(3)],-1); q=cv2.GaussianBlur(np.vstack([q[:1]]*80+[q]+[q[-1:]]*80).astype('f4'),(1,0),sigmaX=.1,sigmaY=28)[80:-80]; d=np.gradient(q[:,:2],axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True); nq=np.stack([d[:,1],-d[:,0]],-1)
    o=np.cos(np.linspace(0,2*np.pi,b)); o=np.sign(o)*np.abs(o)**1.0*.84; xy=q[:,None,:2]+nq[:,None]*(o[None,:,None]*q[:,None,2:]); k=cv2.remap(BILD['19'],xy[...,0].astype('f4'),xy[...,1].astype('f4'),cv2.INTER_CUBIC).astype('f4'); g=cv2.GaussianBlur(k,(0,0),70); m=g.reshape(-1,3).mean(0); k=k-g*.85+m*.85; d=(k-m)*.8; return (m+np.where(d<0,-28*np.tanh(-d/28),d)).clip(0,255) # tiefe Falten abmildern
def hosenbild(b,h): # Jeans und Schuh aus der Vorderansicht, quer zum Bein
    u,v=np.meshgrid((np.arange(b)+.5)/b,(np.arange(h)+.5)/h); x=260-9*v+np.where(v<.35,44,36)*np.sin(2*np.pi*u); k=cv2.remap(BILD['41'],(800+2*x).astype('f4'),(550+2*(874+v*447)).astype('f4'),cv2.INTER_CUBIC).astype('f4'); g=cv2.GaussianBlur(k,(0,0),42,borderType=cv2.BORDER_REFLECT); print('Jeans',k.reshape(-1,3).mean(0).round()); return (k-g)*1.15+g*.2+np.array([50,36,29.])*.8 # gleichmäßiges Dunkelblau
def schuhbild(b,h):
    u,v=np.meshgrid((np.arange(b)+.5)/b,(np.arange(h)+.5)/h); return cv2.remap(BILD['41'],(800+2*(225+30*np.sin(2*np.pi*u))).astype('f4'),(550+2*(1425+v*40)).astype('f4'),cv2.INTER_CUBIC)
