# Gesichtsrelief aus dem Versatz zwischen Vorder- und Schrägansicht. Direkt gestartet: neu berechnen
from form import *
from umriss import HIER
BILD={n:cv2.imread(F%n) for n in('41','43','47','19','50','23')}
def bogenlaenge(Fl,n=1000): # s so verteilen, dass die Zeilen vorn gleich weit auseinander liegen
    s=np.linspace(0,ns,1500); U=np.array([0,.5,1.0,-.5,-1.])[:,None]*np.ones(1500); S=np.ones((5,1))*s; o,r=richtung(U,S); X=o+r*Fl(U,S)[...,None]; d=np.linalg.norm(np.diff(X,axis=1),axis=-1).mean(0); c=np.r_[0,np.cumsum(d)]; return np.interp(np.linspace(0,c[-1],n),c,s)
def hole(n,X):
    q,t=projiziere(n,X); im=BILD[n]; k=cv2.remap(im,q[...,0].astype('f4'),q[...,1].astype('f4'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); return k,q
def sicht(n,X): # Kosinus zwischen Normale und Blickrichtung
    N=normalen(X); _,_,C=kam(n); L=C-X; L/=np.linalg.norm(L,axis=-1,keepdims=True); return (N*L).sum(-1)
def verdeckt(n,X,tol=4.): # Tiefenpuffer
    q,t=projiziere(n,X); x0,y0=q.reshape(-1,2).min(0).astype(int)-2; b,h=q.reshape(-1,2).max(0).astype(int)-[x0,y0]+4; z=np.full((h//2+2,b//2+2),1e9,'f4')
    i=((q-[x0,y0])/2).round().astype(int); np.minimum.at(z,(i[...,1],i[...,0]),t.astype('f4')); z=cv2.erode(z,np.ones((3,3))); return t>z[i[...,1],i[...,0]]+tol
def grau(k): 
    l=cv2.cvtColor(k,cv2.COLOR_BGR2LAB)[...,0]; return cv2.createCLAHE(3,(8,8)).apply(l)
def trianguliere(n,a,m,b):
    C1,d1=strahl(n,a.reshape(-1,2)); C2,d2=strahl(m,b.reshape(-1,2)); d1/=np.linalg.norm(d1,axis=1,keepdims=True); d2/=np.linalg.norm(d2,axis=1,keepdims=True); w=C1-C2
    B=(d1*d2).sum(1); D_=d1@w; E=d2@w; k=1-B*B; s=(B*E-D_)/k; t=(E-B*D_)/k; P=C1+d1*s[:,None]; Q=C2+d2*t[:,None]; return ((P+Q)/2).reshape(*a.shape[:-1],3), np.linalg.norm(P-Q,axis=1).reshape(a.shape[:-1])
class Form: # Grundform + Verschiebungskarte
    def __init__(o): o.Fl=Flaeche(*punkte()); o.sz=bogenlaenge(o.Fl); o.nu,o.nv=600,800; o.u=np.linspace(-1.35,1.35,o.nu); o.s=np.interp(np.linspace(0,1,o.nv),np.linspace(0,1,1000),o.sz); o.v=np.zeros((o.nv,o.nu),'f4')
    def feld(o): U,S=np.meshgrid(o.u,o.s); return U,S
def lauf(o,zeig=None):
    np.random.seed(3); o.dicht=getattr(o,'dicht',{}); U,S=o.feld(); a,r=richtung(U,S); G=o.Fl(U,S) if not hasattr(o,'G') else o.G; o.G=G; X=a+r*(G+o.v)[...,None]; ges=np.zeros_like(o.v); gew=np.zeros_like(o.v)
    for n in('41','43'):
        k1,q1=hole(n,X); k2,q2=hole('47',X); g1,g2=grau(k1),grau(k2); fl=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); fl.setPatchSize(13); fl.setPatchStride(3); fl.setFinestScale(0); fl.setVariationalRefinementIterations(10)
        f12=fl.calc(g1,g2,None); f21=fl.calc(g2,g1,None); yy,xx=np.mgrid[:o.nv,:o.nu].astype('f4'); mx,my=xx+f12[...,0],yy+f12[...,1]
        rueck=cv2.remap(f21,mx,my,cv2.INTER_LINEAR); fb=np.linalg.norm(f12+rueck,axis=-1); b=cv2.remap(q2.astype('f4'),mx,my,cv2.INTER_LINEAR); P,sp=trianguliere(n,q1,'47',b)
        d=((P-a)*r).sum(-1)-(G+o.v); w=np.exp(-(fb/1.5)**2)*np.exp(-(sp/1.2)**2)*np.clip((sicht(n,X)-.3)/.3,0,1)*np.clip((sicht('47',X)-.3)/.3,0,1)*(~verdeckt(n,X))*(~verdeckt('47',X)); w*=(np.abs(d)<9)*(S>1.9)*(S<9.6)
        w[np.abs(U)>1.0]=0; w*=np.where(U>.12,.25,1)
        for v in(1,-1): w*=1-.97*np.exp(-(((X[...,0]-v*31)/17)**2+((X[...,1])/8)**2)**2)
        w[mx<2]=0; w[mx>o.nu-3]=0; ges+=w*d; gew+=w; j=np.argwhere(w[::9,::7]>.5)*[9,7]; o.dicht[n]=[(q1[a,c].tolist(),b[a,c].tolist()) for a,c in j if abs(U[a,c])<.12 or np.random.rand()<.35]; med=np.median(np.linalg.norm(f12,axis=-1)[w>.3]); 
        print(n,'Fluss Median',med.round(2),'Tiefe Median',np.median(np.abs(d[w>.3])).round(2),'Anteil',(w>.3).mean().round(2))
        if zeig: cv2.imwrite(zeig+n+'.png',cv2.hconcat([k1,k2]))
    return ges,gew
def glaette(w,d,sig): return cv2.GaussianBlur(w*d,(0,0),sig)/(cv2.GaussianBlur(w,(0,0),sig)+1e-3)
if __name__=='__main__':
    o=Form()
    U,S=o.feld(); fest=6*np.exp(-(U/.035)**2)*(S>1.9)
    for it in range(8):
        ges,gew=lauf(o,'st_' if it==7 else None); ges=ges+ges[:,::-1]; gew=gew+gew[:,::-1]+fest
        sig=[34,30,26,22,19,17,15,14][it]; ges,gew=ges.astype('f4'),gew.astype('f4'); o.v+=.9*cv2.GaussianBlur(ges,(0,0),sig)/(cv2.GaussianBlur(gew,(0,0),sig)+.10)
        o.v=cv2.GaussianBlur(o.v,(0,0),7); o.v=(o.v+o.v[:,::-1])/2
    json.dump(o.dicht,open('dicht.json','w')); print({n:len(v) for n,v in o.dicht.items()})
    np.savez_compressed(HIER+'relief.npz',v=o.v.astype('f2'),u=o.u,s=o.s); print('Verschiebung',o.v.min(),o.v.max())
