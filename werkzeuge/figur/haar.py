# Haarsträhnen: winkeltreue Karte um eine Richtung schräg hinten oben; Strähnen laufen vom Ansatz zum Zopfgummi
import numpy as np,cv2
C0=np.array([0,20,0.]); ACHSE=np.array([0,.80,-.60]); E1=np.array([1.,0,0]); E2=np.cross(ACHSE,E1); N_=1800; MASS=N_/2/2.35
norm=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
GUMMI=norm(np.array([0,100,-80.])-C0)
def karte(X): # 3D-Punkt -> Pixel der Strähnenkarte
    d=norm(X-C0); t=np.arccos(np.clip(d@ACHSE,-1,1)); a=np.arctan2(d@E2,d@E1); return np.stack([N_/2+MASS*t*np.cos(a),N_/2+MASS*t*np.sin(a)],-1)
def ansatz(rng,n): # Startpunkte: Haaransatz vorn, Seiten, Nacken
    a=rng.uniform(-np.pi,np.pi,n) # Winkel um y, 0=vorn
    vorn=np.array([[0,86,100],[18,90,97],[34,97,90],[50,100,74],[62,92,58],[74,60,42],[82,30,22],[84,24,0],[82,18,-26],[74,-10,-45],[55,-40,-68],[30,-52,-82],[0,-52,-88]],float)
    w=np.arctan2(vorn[:,0],vorn[:,2]); p=np.stack([np.interp(np.abs(a),w,vorn[:,i]) for i in range(3)],-1); p[:,0]*=np.sign(a); return p,a
def male(farben,seed=5,n=26000):
    rng=np.random.default_rng(seed); hell=farben@np.array([.11,.59,.30]); farben=farben[np.argsort(hell)]; m=len(farben)
    B=np.zeros((N_,N_,3),'u1'); B[:]=farben[int(m*.05)]
    p,a=ansatz(rng,n); p=p+rng.normal(0,3,p.shape); d0=norm(p-C0); T=GUMMI+rng.normal(0,.035,(n,3)); T=norm(T); om=np.arccos(np.clip((d0*T).sum(-1),-1,1)); k=np.linspace(0,1,46)
    # Büschel: benachbarte Strähnen haben ähnliche Helligkeit und schwingen gemeinsam
    bu=np.interp(a,np.linspace(-np.pi,np.pi,260),rng.normal(0,1,260)); ph=np.interp(a,np.linspace(-np.pi,np.pi,90),rng.uniform(0,6.28,90)); am=np.interp(a,np.linspace(-np.pi,np.pi,120),rng.uniform(.01,.05,120))
    qs=np.clip(rng.beta(.9,2.7,n)+.10*bu,0,.93); ordn=np.argsort(qs+rng.uniform(-.55,.55,n))
    for i in ordn:
        g=qs[i]>.5; s0=0 if rng.random()<(.1 if g else .5) else rng.uniform(0,.85); s1=min(1,s0+(rng.uniform(.10,.38) if g else rng.uniform(.3,1))); t=s0+(s1-s0)*k
        d=(np.sin((1-t)*om[i])[:,None]*d0[i]+np.sin(t*om[i])[:,None]*T[i])/np.sin(om[i]); quer=norm(np.cross(d0[i],T[i])); h=np.sin(np.pi*t)
        d=norm(d+quer*(h*(am[i]*np.sin(ph[i]+t*7)+rng.normal(0,.016)*np.sin(rng.uniform(0,6)+t*rng.uniform(8,26))))[:,None])
        q=karte(C0+d); f=farben[int(qs[i]*m)]*(rng.uniform(.72,1.0) if qs[i]<.5 else rng.uniform(.95,1.15)); cv2.polylines(B,[(q*16).round().astype('i4')],False,np.clip(f,0,255).tolist(),1 if g or rng.random()<.5 else 2,cv2.LINE_AA,4)
    return cv2.GaussianBlur(B,(0,0),.7)
