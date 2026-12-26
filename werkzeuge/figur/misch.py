# Kopftextur: je Fläche das Foto mit dem steilsten Blick, Übergänge über mehrere Frequenzbänder
from textur import *
from umriss import maske, box
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def pyr(im,n): 
    g=[im.astype('f4')]
    for _ in range(n): g.append(cv2.pyrDown(g[-1]))
    return g
def mische(bilder,gew,n=6):
    H_,W_=gew[0].shape; bh,bw=-(-H_//64)*64,-(-W_//64)*64; rand=lambda a:cv2.copyMakeBorder(a,0,bh-H_,0,bw-W_,cv2.BORDER_REPLICATE)
    s=sum(gew)+1e-6; aus=None
    for b,g in zip(bilder,gew):
        # Lücken jeder Schicht vorher mit weichen Nachbarfarben füllen, sonst bluten sie in die tiefen Bänder
        m=(g>.004).astype('f4'); f=b.astype('f4')*m[...,None]; vb,vm=f.copy(),m.copy(); 
        for sig in(6,18,50,140): 
            a=cv2.GaussianBlur(f,(0,0),sig); c=cv2.GaussianBlur(m,(0,0),sig); loch=vm<.5; ok=loch&(c>.02); vb[ok]=(a/(c[...,None]+1e-6))[ok]; vm[ok]=1
        P=pyr(rand(vb),n); G=pyr(rand((g/s).astype('f4')),n); L=[P[i]-cv2.pyrUp(P[i+1],dstsize=P[i].shape[1::-1]) for i in range(n)]+[P[n]]; q=[l*w[...,None] for l,w in zip(L,G)]; aus=q if aus is None else [x+y for x,y in zip(aus,q)]
    r=aus[-1]
    for l in aus[-2::-1]: r=cv2.pyrUp(r,dstsize=l.shape[1::-1])+l
    return np.clip(r[:H_,:W_],0,255)
def lade(n):
    z=np.load('tex_%s.npz'%n); q=z['q']; m,_,(x,y)=maske(n,t=34,auf=13); b=box[n]; voll=np.ones((4000,3000),'u1')*0; voll[y:y+b[3],x:x+b[2]]=cv2.erode(m,np.ones((5,5))); koerper=cv2.remap(voll,q[...,0],q[...,1],cv2.INTER_NEAREST)
    k=z['k']; hsv=cv2.cvtColor(k,cv2.COLOR_BGR2HSV); blau=((hsv[...,0]>95)&(hsv[...,0]<135)&(hsv[...,1]>70)); v=cv2.GaussianBlur((z['v']&(z['c']>-9)).astype('f4'),(0,0),3)
    return k,cv2.GaussianBlur(z['c'],(0,0),4),v,koerper,blau,q
import haar
if __name__=='__main__':
    X=np.load('Xtex.npy'); K=Kopf(); U,S=K.feld(W,H,SMAX); x,y,z=X[...,0],X[...,1],X[...,2]
    A,cA,vA,mA,bA,_=lade('41'); R,cR,vR,mR,bR,_=lade('19'); L,cL,vL,mL,bL,_=lade('50')
    # Stoff (blau oder schwarz) unten nicht mitnehmen
    def stoff(k,c): 
        hsv=cv2.cvtColor(k,cv2.COLOR_BGR2HSV); m=((hsv[...,0]>95)&(hsv[...,0]<138)&(hsv[...,1]>70)&(y<-35)&(np.abs(U)>.8))|((hsv[...,2]<72)&(y<-112)); m=cv2.morphologyEx(m.astype('u1'),cv2.MORPH_OPEN,np.ones((5,5))); m=cv2.dilate(m,np.ones((21,21)))
        return np.maximum.accumulate(m,axis=0)
    gA=sm(cA,.30,.56)*(1-sm(vA,.35,.6)*(np.abs(U)>.35))*mA*(np.abs(U)<1.3)
    innen=(1-sm(np.abs(U),.55,.72))*(y<95)*mA; gA=np.maximum(gA,innen); gA=gA*(1-sm(y,100,116))*(1-stoff(A,cA))
    gR=sm(cR,.16,.42)*mR*(U<-.1)*(1-gA)*(1-stoff(R,cR))*(np.abs(U)>.5); gL=sm(cL,.16,.42)*mL*(U>.1)*(1-gA)*(1-stoff(L,cL))*(np.abs(U)>.5)
    for g_ in(gR,gL): g_*=1-sm(y,104,114)*sm(z,48,62); g_*=1-sm(-z,52,72)*(y<110) # dahinter liegt im Foto schon der Zopf
    # Strähnen, wo kein Foto hinsieht; Farben vom Oberkopf der Profilfotos
    w=(y>116)&(cL>.2)&(mL>0)&(z<45)&(z>-45); w2=(y>116)&(cR>.2)&(mR>0)&(z<45)&(z>-45); F_=np.r_[L[w],R[w2]].astype(float); print('Haarfarben',len(F_),np.percentile(F_,[10,50,90],axis=0).round().tolist())
    Q=haar.male(F_[np.random.default_rng(1).integers(0,len(F_),6000)]); q=haar.karte(X).astype('f4'); Haar=cv2.remap(Q,q[...,0],q[...,1],cv2.INTER_AREA).astype('f4'); mi=cv2.GaussianBlur(Haar,(0,0),25); Haar=np.clip((Haar-mi)*1.3+mi*np.array([.86,.82,.78]),8,255)
    rest=1-np.clip(gA+gR+gL,0,1); nacken=np.interp(np.abs(x),[0,40,75],[-55,-48,-12]); gH=rest*((y>90)|((z<-30)&(y>nacken)))
    B=[A,R,L,Haar]; G=[cv2.GaussianBlur(g_.astype('f4'),(0,0),6) for g_ in(gA,gR,gL,gH)]; G[1]*=(U<0); G[2]*=(U>0)
    T=mische(B,G)
    # Ohr und Ohrschatten auf der Kopfhaut ausbessern (das Ohr sitzt als eigener Körper davor)
    from teile import RL,RR,zyk,ebene
    ohr=np.zeros(x.shape,bool)
    for s,foto,R_ in((1,'50',RL),(-1,'19',RR)):
        p=ebene(foto,zyk(R_,60),0,s*88.)[:,1:]; m_=p.mean(0); 
        for k_,dy,dz in((1.07,0,0),(1.03,-4,-3.5)):
            q_=np.round(((m_+(p-m_)*k_)+[dy,dz]+[100,100])*8).astype('i4'); B_=np.zeros((1600,1600),'u1'); cv2.fillPoly(B_,[q_],1); ohr|=(np.sign(x)==s)&(np.abs(x)>45)&(B_[np.clip((z+100)*8,0,1599).astype(int),np.clip((y+100)*8,0,1599).astype(int)]>0)
    unten=np.where(np.abs(U)<.75,stoff(A,cA),np.where(U<0,stoff(R,cR),stoff(L,cL)))>0; frei=(sum(G)<.06)|(unten&(y<-60))|((z<-40)&(y<nacken-18))
    T8=T.astype('u1'); m=(ohr|frei).astype('u1'); k=cv2.resize(T8,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); f_=cv2.inpaint(k,cv2.resize(m,(W//2,H//2),interpolation=cv2.INTER_NEAREST),6,cv2.INPAINT_TELEA); f_=cv2.GaussianBlur(cv2.resize(f_,(W,H),interpolation=cv2.INTER_CUBIC),(0,0),3); w=cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5))).astype('f4'),(0,0),4)[...,None]
    fl=np.dstack([cv2.GaussianBlur(f_[...,c],(0,0),sigmaX=26,sigmaY=7) for c in range(3)]); wl=cv2.GaussianBlur((unten&(y<-60)).astype('f4'),(0,0),5)[...,None]; f_=f_*(1-wl)+(fl+(A.astype('f4')-cv2.GaussianBlur(A,(0,0),6).astype('f4'))[np.clip(np.arange(H)-95,0,H-1)]*.6)*wl; T=T*(1-w)+f_*w; cv2.imwrite('kopf.png',T.clip(0,255).astype('u1'))
