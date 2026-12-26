# Kopfform: Strahlen von einem wandernden Mittelpunkt, Abstand als glatte Fläche durch gemessene Punkte
import numpy as np, json, cv2
from umriss import kontur, ebene, kam, D, f, F, strahl
g=np.pi/180
# Ringe: Mittelpunkt y,z und Neigung vorn/hinten
RING=np.array([[10,5,90,90],[10,5,60,60],[10,5,30,30],[10,5,0,0],[10,5,-21,-20],[10,5,-29,-28],[10,5,-39,-35],[10,5,-49,-40],[8,5,-54,-43],[-5,3,-60,-45],[-40,-5,-57,-40],[-80,-20,-38,-28],[-115,-32,-20,-15],[-150,-42,-7,-5],[-185,-48,0,0]],float)
ns=len(RING)-1
def ring(s): # s in 0..ns, glatt (Catmull-Rom)
    s=np.clip(np.asarray(s,float),0,ns-1e-9); i=s.astype(int); t=(s-i)[...,None]; q=lambda k:RING[np.clip(k,0,ns)]
    a,b,c,d=q(i-1),q(i),q(i+1),q(i+2); return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
def richtung(u,s): # u=0 vorn, + zur linken Körperseite
    r=ring(s); w=(1+np.cos(u))/2; e=(r[...,2]*w+r[...,3]*(1-w))*g
    return np.stack([np.zeros_like(e),r[...,0],r[...,1]],-1), np.stack([np.sin(u)*np.cos(e),np.sin(e),np.cos(u)*np.cos(e)],-1)
_s=np.linspace(0,ns,1401)
def invers(p): # Punkt -> (u,s,Abstand)
    p=np.atleast_2d(p); r=ring(_s); 
    out=np.empty((len(p),3))
    for k,q in enumerate(p):
        dz=q[2]-r[:,1]; u=np.arctan2(q[0],dz); w=(1+np.cos(u))/2; e=r[:,2]*w+r[:,3]*(1-w); h=np.hypot(q[0],dz); el=np.degrees(np.arctan2(q[1]-r[:,0],h)); d=el-e
        j=np.where((d[:-1]<=0)&(d[1:]>0)|(d[:-1]>=0)&(d[1:]<0))[0]; j=j[np.hypot(q[1]-r[j,0],h[j]).argmin()] if len(j) else np.abs(d).argmin(); t=d[j]/(d[j]-d[j+1]) if j<len(d)-1 and d[j]!=d[j+1] else 0
        s=_s[j]+t*(_s[min(j+1,1400)]-_s[j]); R=ring(s); out[k]=np.arctan2(q[0],q[2]-R[1]),s,np.linalg.norm(q-[0,R[0],R[1]])
    return out
LS=30.
def einbetten(u,s): 
    e=ring(s)[...,2]*g; k=np.where(s<3,np.cos(np.clip(e,0,2)),1.); return np.stack([75*np.sin(u)*k,75*np.cos(u)*k,LS*np.asarray(s)+np.where(s<1,0,0)],-1)
class Flaeche:
    def __init__(o,P,glatt=None):
        P=np.asarray(P,float); q=invers(P); o.X=einbetten(q[:,0],q[:,1]); o.d=q[:,2]; n=len(P); gl=np.full(n,2.) if glatt is None else np.asarray(glatt)
        r=np.linalg.norm(o.X[:,None]-o.X[None],axis=-1); K=r**3; T=np.c_[np.ones(n),o.X]; A=np.zeros((n+4,n+4)); A[:n,:n]=K+np.diag(gl*300.); A[:n,n:]=T; A[n:,:n]=T.T
        o.w=np.linalg.solve(A,np.r_[o.d,np.zeros(4)])
    def __call__(o,u,s):
        X=einbetten(u,s); sh=X.shape[:-1]; X=X.reshape(-1,3); r=np.empty(len(X))
        for i in range(0,len(X),20000):
            x=X[i:i+20000]; r[i:i+20000]=(np.linalg.norm(x[:,None]-o.X[None],axis=-1)**3)@o.w[:-4]+o.w[-4]+x@o.w[-3:]
        return r.reshape(sh)
def profil():
    aus=[]
    for n in('19','50'):
        c,_=kontur(n); q=ebene(n,c,0,0.); q=q[(q[:,2]>5)&(q[:,1]<75)&(q[:,1]>-156)]; aus.append(q)
    return aus
def punkte():
    a,b=profil(); L=[]; W=[]
    # Vorderkontur, entlang der Strahlen gemittelt
    qa,qb=invers(a),invers(b); 
    for s in np.r_[np.arange(2.05,4,.12),np.arange(4,8.2,.09),np.arange(8.3,12.9,.22)]:
        d=[np.median(q[np.abs(q[:,1]-s)<.06][:,2]) for q in(qa,qb) if (np.abs(q[:,1]-s)<.06).any()]
        if not d: continue
        o,r=richtung(np.array(0.),np.array(s)); L.append(o+r*np.mean(d)); W.append(.15)
    S=lambda *p,w=2.:[(L.append(np.array([v*p[0],p[1],p[2]])),W.append(w)) for v in((1,-1) if p[0] else (1,))]
    # Haar oben (Mittellinie, dann seitlich)
    for y,z in[(76,104),(88,106),(103,104),(116,97),(127,86),(135,70),(142,44),(146,12),(144,-18),(134,-42),(119,-62),(104,-79),(85,-94),(62,-101),(35,-103),(8,-99),(-20,-92),(-45,-86),(-80,-85),(-112,-91),(-150,-99),(-185,-107)]: S(0,y,z)
    for x,y,z in[(83,100,-5),(88,80,-8),(90,60,-10),(91,40,-12),(90,22,-18),(69,119,-5),(61,127,-5),(47,136,-3),(60,101,62),(66,80,62),(40,100,92),(43,80,90),(30,122,86),(48,117,62),(24,138,50),(46,131,30),(66,101,-62),(70,75,-68),(72,45,-70),(72,15,-68),(66,-15,-65),(60,-45,-62),(38,110,-72),(38,75,-90),(40,40,-94),(40,8,-90),(38,-25,-85),(36,-50,-79),(48,124,-42),(25,140,-24)]: S(x,y,z)
    # Stirn, Schläfen, Augenhöhlen, Wangen, Kiefer
    for x,y,z in[(28,62,98),(28,45,99),(50,58,82),(64,55,64),(65,35,65),(78,55,38),(80,30,38),(86,40,15),(20,24,101),(38,23,95),(54,22,79),(68,15,60),(78,8,38),(83,2,18),
        (18,8,88),(30,12,88),(45,10,79),(12,-1,83),(22,1,83.5),(32,0,84.2),(45,3,73),(32,-10,81.5),(20,-9,80.5),(45,-10,75),(58,0,66),(70,-6,50),(78,-10,30),(83.4,-7,2),
        (30,-20,84),(42,-22,82),(55,-22,70),(68,-24,48),(76,-28,22),(33,-33,85),(48,-36,77),(62,-40,55),(72,-45,28),(76,-38,8),
        (28,-60,78.5),(37,-52,82),(50,-55,70),(62,-58,48),(71,-60,18),(74,-48,2),(42,-73,71),(54,-74,54),(63,-74,30),(67,-70,8),(20,-90,86),(33,-88,73),(45,-90,57),(55,-90,38),(16,-103,76),(30,-104,60),(45,-103,40),(22,-114,50),(40,-113,30),(58,-98,18),(64,-88,8),(56,-114,12),
        (14,-54,94),(14,-60,88),(14,-68,90),(14,-77,87),(13,-47,93),(22,-48,86),
        (80,0,-38),(77,-25,-36),(74,-45,-30),(69,-72,-28),(68.5,-95,-28),(69,-118,-32),(71,-145,-42),(75,-185,-50),(45,-122,8),(28,-122,24),(45,-140,3),(24,-142,14),(50,-165,-5),(28,-165,6),(28,-185,2),(50,-185,-10),(52,-80,-66),(52,-112,-72),(54,-150,-82),(56,-185,-90)]: S(x,y,z)
    # Nase: Rücken und Flanken
    for x,y,z in[(5,-6,101),(10,-7,92),(6.5,-14,106),(12,-15,92),(18,-14,82),(8,-22,112),(14,-23,98),(19,-22,87),(9,-30,115.5),(16,-28,102),(20,-27,93),(8,-37,114),(12,-35,111),(12.5,-29,109),(14,-39,105),(19,-34,100),(20.5,-38,96),(21.5,-33,94),(25.5,-34,87),(24.5,-41,86),(8,-42,99),(16,-43,92)]: S(x,y,z,w=.6)
    for p in D['haut']: L.append(np.array(p)); W.append(6.)
    L.append(np.array(D['pkt']['mole'])); W.append(3.)
    return np.array(L),np.array(W)
def netz(F_,nu=241,nv=260,feinvorn=.45):
    t=np.linspace(-1,1,nu); u=np.pi*(t*(1-feinvorn)+feinvorn*t**3)  # vorn dichter
    s=np.linspace(0,ns,nv) if np.isscalar(nv) else nv
    U,S=np.meshgrid(u,s); o,r=richtung(U,S); return o+r*F_(U,S)[...,None],U,S
def projiziere(n,X):
    R,t,_=kam(n); q=X@R.T+t; return np.stack([1500+f*q[...,0]/q[...,2],2000+f*q[...,1]/q[...,2]],-1),q[...,2]
def normalen(X):
    a=np.gradient(X,axis=1); b=np.gradient(X,axis=0); n=np.cross(b,a); return n/np.linalg.norm(n,axis=-1,keepdims=True).clip(1e-9)
