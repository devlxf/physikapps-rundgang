# Greifende linke Hand (Stange entlang x durch den Ursprung, Unterarm kommt von -z): weich verschmolzene Kapseln, Oberfläche als Netz
import numpy as np,cv2
from stereo import BILD
def kapsel(P,a,b,ra,rb):
    a,b=np.array(a,float),np.array(b,float); d=b-a; t=np.clip(((P-a)@d)/(d@d),0,1); return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def vereint(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def feld(P):
    D=None
    def dazu(d,k):
        nonlocal D; D=d if D is None else vereint(D,d,k)
    F=[(-31,9.8,1.0),(-10.5,10.2,1.07),(10.5,9.7,1.0),(29.5,8.5,.84)] # Zeige- bis kleiner Finger
    for x,r,l in F: dazu(kapsel(P,(x*.62,5,-56),(x,24+3*(l>.9),2+3*l),13.5,r+1.6),9)
    dazu(kapsel(P,(-17,-7,-50),(-35,-13,-20),15,13.5),10); dazu(kapsel(P,(17,-5,-50),(23,-9,-18),14.5,12),10)
    for s in(-1,1): dazu(kapsel(P,(s*10,1,-52),(s*9,0,-68),19,17.5),10)
    for x,r,l in F:
        k=(x,24+3*(l>.9),2+3*l); p=(x*1.0,8,34+5*l); m=(x*.97,-20*l**.5,24+2*l); e=(x*.94,-25,-1)
        f=kapsel(P,k,p,r+1.2,r+.2); f=vereint(f,np.linalg.norm(P-np.array(p),axis=-1)-(r+.9),3); f=vereint(f,kapsel(P,p,m,r,r-.7),2.5); f=vereint(f,kapsel(P,m,e,r-.8,r-1.8),2.5); f=vereint(f,np.linalg.norm(P-np.array(k)-[0,1.5,0],axis=-1)-(r+1.6),5); dazu(f,2.6)
    t=kapsel(P,(-34,-13,-24),(-41,-21,4),13,11); t=vereint(t,kapsel(P,(-41,-21,4),(-33,-30,27),11,10),4); t=vereint(t,kapsel(P,(-33,-30,27),(-14,-31,39),10.2,8.6),3); return vereint(D,t,3)
def netz(zelle=4.3):
    lo,hi=np.array([-62,-52,-90.]),np.array([48,48,56.]); n=((hi-lo)/zelle).astype(int)+2; ax=[lo[i]+zelle*np.arange(n[i]) for i in range(3)]; P=np.stack(np.meshgrid(*ax,indexing='ij'),-1); D=feld(P)
    # Oberflächennetz: je Zelle mit Vorzeichenwechsel ein Punkt im Schwerpunkt der Kantenschnitte
    su=np.zeros(tuple(n-1)+(3,)); za=np.zeros(tuple(n-1)); E=[]
    for ach in range(3):
        a=np.moveaxis(D,ach,0); w=(a[:-1]<0)!=(a[1:]<0); t=np.where(w,a[:-1]/np.where(w,a[:-1]-a[1:],1),0); w,t=np.moveaxis(w,0,ach),np.moveaxis(t,0,ach); E.append((w,np.moveaxis(a[:-1]<0,0,ach)))
        o=[i for i in range(3) if i!=ach]
        for d1 in(0,1):
            for d2 in(0,1):
                sl=[slice(None)]*3; sl[o[0]]=slice(d1,n[o[0]]-1+d1); sl[o[1]]=slice(d2,n[o[1]]-1+d2); W=w[tuple(sl)]; q=np.zeros(W.shape+(3,)); q[...,ach]=t[tuple(sl)]; q[...,o[0]]=d1; q[...,o[1]]=d2; su+=q*W[...,None]; za+=W
    ist=za>0; nr=-np.ones(ist.shape,int); nr[ist]=np.arange(ist.sum()); idx=np.argwhere(ist); V=lo+zelle*(idx+su[ist]/za[ist][:,None]); T=[]
    for ach in range(3):
        w,neg=E[ach]; o=[(ach+1)%3,(ach+2)%3]
        for i in np.argwhere(w):
            if i[o[0]]<1 or i[o[1]]<1 or i[o[0]]>=n[o[0]]-1 or i[o[1]]>=n[o[1]]-1: continue
            c=[]
            for d1,d2 in((0,0),(1,0),(1,1),(0,1)): j=i.copy(); j[o[0]]-=1-d1; j[o[1]]-=1-d2; c.append(nr[tuple(j)])
            if not neg[tuple(i)]: c=c[::-1]
            T+=[(c[0],c[1],c[2]),(c[0],c[2],c[3])]
    h=.4; N=np.stack([feld(V+np.eye(3)[i]*h)-feld(V-np.eye(3)[i]*h) for i in range(3)],-1); N/=np.linalg.norm(N,axis=1,keepdims=True); V-=N*feld(V)[:,None]
    ao=np.mean([np.clip(feld(V+N*d)/d,0,1) for d in(3,7,13)],axis=0); return V,np.array(T),N,ao
def hautfeld(b=256,h=128): # waagrecht Hautmuster aus dem Handfoto, senkrecht von hell nach dunkel (Falten)
    k=BILD['41'][2200:2246,1042:1108].astype('f4'); g=cv2.GaussianBlur(k,(0,0),12,borderType=cv2.BORDER_REFLECT); m=k.reshape(-1,3).mean(0); k=k-g+m; k=np.hstack([k,k[:,::-1]]); k=np.vstack([k,k[::-1]]); k=np.tile(k,(1+h//k.shape[0],1+b//k.shape[1],1))[:h,:b]; print('Haut',m[::-1].round())
    v=np.linspace(0,1,h)[:,None,None]; ziel=np.array([122,146,198.])*(1-v)+np.array([42,52,104.])*v; return (1+np.clip(k/m-1,-.25,.25)*.3)*ziel
