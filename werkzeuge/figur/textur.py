# Kopfform mit Relief, Fotos auf die Oberfläche abgewickelt
from stereo import *
W,H=1280,900
class Kopf:
    def __init__(o):
        R=np.load(HIER+'relief.npz'); o.Fl=Flaeche(*punkte()); o.sz=bogenlaenge(o.Fl); o.R=R
    def relief(o,U,S):
        R=o.R; x=np.interp(U,R['u'],np.arange(len(R['u']))); y=np.interp(S,R['s'],np.arange(len(R['s']))); v=cv2.remap(R['v'].astype('f4'),x.astype('f4'),y.astype('f4'),cv2.INTER_LINEAR); return v*np.clip((1.35-np.abs(U))/.25,0,1)
    def feld(o,nu,nv,smax=ns,rand=False):
        t=np.linspace(-1,1,nu); u=np.pi*(t*.55+.45*t**3); v=np.linspace(0,1,nv)*np.interp(smax,o.sz,np.linspace(0,1,1000)); s=np.interp(v,np.linspace(0,1,1000),o.sz); return np.meshgrid(u,s)
    def punkt(o,U,S): a,r=richtung(U,S); return a+r*(o.Fl(U,S)+o.relief(U,S))[...,None]
SMAX=13.4
if __name__=='__main__':
    K=Kopf(); U,S=K.feld(W,H,SMAX); X=K.punkt(U,S); np.save('Xtex.npy',X); T={}
    for n in('41','47','19','50'):
        k,q=hole(n,X); c=sicht(n,X); v=verdeckt(n,X,5); T[n]=k; np.savez('tex_%s.npz'%n,k=k,c=c.astype('f4'),v=v,q=q.astype('f4'))
