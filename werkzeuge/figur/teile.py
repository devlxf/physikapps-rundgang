# Ohren, Zopf und lose Härchen. Setzt Atlas und Netze der ganzen Figur zusammen
import sys,base64
from textur import *
from misch import mische,sm
from umriss import maske,box,ebene
AUS=sys.argv[1] if len(sys.argv)>1 else 'aus'; import os; os.makedirs(AUS,exist_ok=True)
KB,KH=1280,900
def zyk(p,n): # geschlossene Catmull-Rom-Linie
    p=np.array(p,float); m=len(p); t=np.arange(n)*m/n; i=t.astype(int); t=(t-i)[:,None]; a,b,c,d=(p[(i+k)%m] for k in(-1,0,1,2)); return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
RL=[(1369,881),(1372,869),(1380,861),(1390,855.6),(1400,853),(1410,857),(1420,865),(1427.5,874),(1434,885),(1436.5,897.5),(1436,910),(1434,925),(1430,940),(1424,954),(1416,966),(1407.5,977.5),(1399,985.6),(1390,988.5),(1381,985.6),(1376,979),(1374,965),(1370.6,952.5),(1371,939),(1375,925),(1370.6,910),(1369,896)]
RR=[(1611,651),(1607.5,637.5),(1600,630.6),(1591,626),(1580,626),(1569,630.6),(1560,639),(1555,650),(1551.5,664),(1550.6,677.5),(1551,690),(1553,705),(1557.5,720),(1564,732.5),(1571,742.5),(1580,751),(1591,761),(1602.5,765.6),(1612.5,763),(1618,756),(1621,745),(1621,733),(1618,716),(1613,700),(1614,684),(1612.5,667)]
ML,MR=np.array([1402.,920]),np.array([1587.,690])
RE=[(1381,878,-1),(1391,869,.3),(1402,866,1),(1413,873,1.2),(1421,886,1.6),(1427,900,2.2),(1428,920,2),(1424,935,1.6),(1387,887,-2),(1405,885,3.2),(1400,897,3),(1415,900,4.6),(1419,915,4.8),(1417,930,4.6),(1412,942,4),(1400,950,3),(1389,905,-5),(1400,911,-7),(1408,915,-6),(1395,917,-2.5),(1385,911,1),(1400,929,-9),(1395,935,-10),(1403,935,-7),(1384,940,-12),(1377,937,2.6),(1379,930,2),(1379,950,1),(1383,954,-1),(1390,970,2),(1400,965,2.8),(1385,980,1.4)]
def relief():
    o=zyk(RL,26); P=[(*p,h) for p,h in zip(ML+.93*(o-ML),[2.5,4,5,5.4,5.6,5.6,5.4,5.2,5,5,5,4.8,4.4,3.8,3.2,2.8,2.4,2.2,1.6,1,1,1.4,2.4,2,2.5,2.4])]+[(*p,h-1.6) for p,h in zip(ML+1.0*(o-ML),[2.5,4,5,5.4,5.6,5.6,5.4,5.2,5,5,5,4.8,4.4,3.8,3.2,2.8,2.4,2.2,1.6,1,1,1.4,2.4,2,2.5,2.4])]+RE
    P=np.array(P); X=P[:,:2]/20; n=len(X); r=np.linalg.norm(X[:,None]-X[None],axis=-1); phi=lambda r:np.where(r>0,r*r*np.log(np.maximum(r,1e-9)),0); T=np.c_[np.ones(n),X]; A=np.zeros((n+3,n+3)); A[:n,:n]=phi(r)+np.eye(n)*.004; A[:n,n:]=T; A[n:,:n]=T.T; w=np.linalg.solve(A,np.r_[P[:,2],0,0,0])
    return lambda q:phi(np.linalg.norm(q[:,None]/20-X[None],axis=-1))@w[:n]+w[n]+(q/20)@w[n+1:]
def ohr(seite,Kx): # seite +1 = linke Körperseite (Foto 50)
    n=52; foto,R,M=('50',RL,ML) if seite>0 else ('19',RR,MR); oL,o=zyk(RL,n),zyk(R,n); h=relief(); idx=np.arange(n)*26/n; an=np.clip(1-np.abs(((idx-22.3+13)%26)-13)/4.2,0,1); an=an*an*(3-2*an)
    P=[];UV=[]
    for rho in(0.001,.16,.3,.42,.53,.63,.72,.8,.87,.93,.97,1.):
        q=M+rho*(o-M); X=ebene(foto,q,0,seite*88.); H=h(ML+rho*(oL-ML)); x=83+np.clip(-X[:,2],-6,40)*.27+H; xs=Kx(X[:,1],X[:,2],seite); x=x*(1-an*rho**4)+(xs-.6)*an*rho**4; P.append(np.c_[seite*x,X[:,1:]]); UV.append(q)
    rand=P[-1]; q9=UV[-4]; mit=rand.mean(0)
    for k,dx,einw in((.985,3.2,0),(.9,6.5,.35),(.74,0,1)):
        p=mit+(rand-mit)*k; p[:,0]=rand[:,0]-seite*dx; xs=Kx(p[:,1],p[:,2],seite); p[:,0]=seite*((1-einw)*np.abs(p[:,0])+einw*(xs-2)); P.append(p); UV.append(q9*1.)
    return np.array(P),np.array(UV)
ZOPF=np.array([(134,-104,-109,0,5),(132.5,-95,-117,0,13),(128,-88,-124,0,19),(118,-83,-130,0,24),(104,-86,-134,1,28),(88,-91,-139,3,35),(66,-90,-145,6,49),(42,-92,-147,9,60),(12,-94,-154,12,68),(-17,-94,-162,12,71),(-40,-94,-164,10,69),(-60,-97,-161,8,62),(-78,-105,-156,5,52),(-91,-114,-149,3,38),(-100,-124,-141,2,16)],float)
def zopf(nu,nv):
    t=np.linspace(0,1,nv); L=np.r_[0,np.cumsum(np.hypot(np.diff(ZOPF[:,0]),np.diff((ZOPF[:,1]+ZOPF[:,2])/2)+np.diff(ZOPF[:,4])*.7))]; L/=L[-1]; q=np.stack([np.interp(t,L,ZOPF[:,i]) for i in range(5)],-1); 
    if nv>20: 
        for i in range(1,5): k=cv2.GaussianBlur(q[:,i:i+1].astype('f4'),(1,0),0.01) if 0 else q[:,i:i+1]; q[:,i:i+1]=k
    th=np.linspace(0,2*np.pi,nu)[None]; y,zv,zh,xm,hb=(q[:,i:i+1] for i in range(5)); e=2/2.35; sp=lambda a:np.sign(a)*np.abs(a)**e
    w=1+.045*np.sin(th*9+y*.03)+.03*np.sin(th*17-y*.05+1)+.02*np.sin(th*4+y*.09)
    x=xm+hb*sp(np.sin(th))*w; z=(zv+zh)/2+(zv-zh)/2*sp(np.cos(th))*w; return np.stack([x,y+0*th,z],-1),th+0*y # th=0 vorn, +x links
AUSSEN={'19':[(137,-110),(127,-125),(100,-138),(74,-147),(43,-144),(12,-157),(-17,-169),(-40,-169),(-64,-165),(-77,-157)],'50':[(131,-108),(114,-121),(85,-129),(54,-135),(21,-149),(-16,-154),(-42,-155),(-66,-143),(-90,-129)]}
INNEN={'19':[(117,-82),(101,-84),(83,-95),(65,-90),(42,-96),(6,-102),(-31,-100),(-49,-98),(-78,-115)],'50':[(123,-77),(96,-78),(68,-79),(37,-81),(1,-84),(-31,-87),(-57,-88),(-86,-94)]}
def zopfbild(b,h):
    X,th=zopf(b,h); x,y,z=X[...,0],X[...,1],X[...,2]; zv=np.interp(-y,-ZOPF[:,0],ZOPF[:,1]); zh=np.interp(-y,-ZOPF[:,0],ZOPF[:,2]); f_=np.clip((zv-z)/(zv-zh+1e-6),0,1); B=[];G=[]
    for n,s in(('50',1),('19',-1)):
        a,i=np.array(AUSSEN[n],float),np.array(INNEN[n],float); yy=np.where(y<-70,-140-y,np.minimum(y,122)); za=np.interp(-yy,-a[:,0],a[:,1]); zi=np.interp(-yy,-i[:,0],i[:,1]); g_=.10+.78*f_; Y=np.stack([0*x+s*30,yy,zi+(za-zi)*g_],-1); k,q=hole(n,Y); B.append(k)
        m,d,(x0,y0)=maske(n,t=34,auf=5); hsv=cv2.cvtColor(k,cv2.COLOR_BGR2HSV); ok=(~((hsv[...,0]>95)&(hsv[...,0]<135)&(hsv[...,1]>80)))*(~((hsv[...,0]>125)&(hsv[...,0]<176)&(hsv[...,1]>28)))*((k.max(-1)<120)|(hsv[...,1]>58)); G.append(sm(s*np.sin(th),.5,.86)*cv2.GaussianBlur(ok.astype('f4'),(0,0),3))
    q=np.stack([1400-(x-0)*1.80,575+(144-np.where(y<-46,-92-y,np.where(y>118,236-y,y)))*1.85],-1).astype('f4'); k=cv2.remap(BILD['23'],q[...,0],q[...,1],cv2.INTER_CUBIC); hsv=cv2.cvtColor(k,cv2.COLOR_BGR2HSV); ok=(~((hsv[...,0]>95)&(hsv[...,0]<135)&(hsv[...,1]>80)))*((k.max(-1)<125)|(hsv[...,1]>58)); v_=sm(np.cos(th),0,.4)[...,None]; k=(k*(1-.32*v_)).astype('u1'); B.append(k); G.append(sm(np.abs(np.cos(th)),.35,.72)*cv2.GaussianBlur(ok.astype('f4'),(0,0),3)*1.0)
    B.append(k); G.append(np.full(x.shape,.003,'f4')); T=mische(B,[g_.astype('f4') for g_ in G],5); return T
def karte_(n,achse,wert,ausschnitt,innen,extra=None):
    x,y,b,h=ausschnitt; im=BILD[n][y:y+h,x:x+b].astype('f4'); bx,by,bb,bh=box[n]; box[n]=ausschnitt
    lab=cv2.cvtColor(im.astype('u1'),cv2.COLOR_BGR2LAB).astype('f4'); m,_,_=maske(n,t=30,auf=9); box[n]=(bx,by,bb,bh)
    w=cv2.dilate(m,np.ones((25,25)))<1; yy,xx=np.mgrid[:h,:b]/500.; A=np.stack([np.ones_like(xx),xx,yy,xx*yy,xx**2,yy**2],-1); W_=np.zeros_like(im)
    for c in range(3): W_[...,c]=A@np.linalg.lstsq(A[w][::5],im[...,c][w][::5],rcond=None)[0]
    d=np.maximum((W_-im)@np.array([.3,.4,.3],'f4'),0); rausch=np.median(np.abs((W_-im)[w])); al=np.clip((d-max(7,2.5*rausch))/70,0,1)**.8; hsv=cv2.cvtColor(im.astype('u1'),cv2.COLOR_BGR2HSV); blau=(hsv[...,0]>95)&(hsv[...,0]<135)&(hsv[...,1]>70)&(hsv[...,2]<190); al*=1-cv2.GaussianBlur(cv2.dilate(blau.astype('u1'),np.ones((5,5))).astype('f4'),(0,0),1.5)
    rot=(im[...,2]-im[...,0]>48)&(im[...,2]>120); al*=1-cv2.GaussianBlur(cv2.dilate(cv2.morphologyEx(rot.astype('u1'),cv2.MORPH_OPEN,np.ones((5,5))),np.ones((7,7))).astype('f4'),(0,0),1.5)
    F_=np.clip(W_+(im-W_)/np.maximum(al,.3)[...,None],15,150); w_=np.clip((.85-al)/.5,0,1)[...,None]; F_=F_*(1-.75*w_)+np.array([52,62,76.])*.75*w_ if innen is None else F_*.7+np.array([72,80,90.])*.3; al=al*innen(m) if innen else al
    py,px=np.mgrid[:h,:b]; 
    if extra is not None: al=al*extra(px+x,py+y)
    r=np.minimum.reduce([px,py,b-1-px,h-1-py]); al=al*np.clip(r/14,0,1)
    ecken=np.array([(x,y),(x+b,y),(x,y+h),(x+b,y+h)],float); E=ebene(n,ecken,achse,float(wert)) if n!='23' else np.c_[(1400-ecken[:,0])/1.80,144-(ecken[:,1]-575)/1.85,np.full(4,float(wert))]
    return np.dstack([F_,al*255]).clip(0,255).astype('u1'),E
if __name__=='__main__':
    import kleid
    K=Kopf(); nu,nv=113,125; U,S=K.feld(nu,nv,SMAX); X=K.punkt(U,S); G=np.load('Xtex.npy')
    def Kx(y,z,seite): # Oberfläche an der Seite: x aus y,z
        s=G[:,:KB//2] if seite<0 else G[:,KB//2:]; s=s[::3,::3].reshape(-1,3); s=s[np.abs(s[:,0])>45]; d=(s[None,:,1]-y[:,None])**2+(s[None,:,2]-z[:,None])**2; i=np.argsort(d,axis=1)[:,:4]; w=1/(np.take_along_axis(d,i,1)+.3); return (np.abs(s[i,0])*w).sum(1)/w.sum(1)
    Oh=[ohr(s,Kx) for s in(1,-1)]
    for s in(1,-1): # Kopfhaut unter der Ohrmuschel zurücknehmen
        m=(np.sign(X[...,0])==s)&(np.abs(X[...,0])>45); r=np.sqrt(((X[...,1]+3)/30)**2+((X[...,2]+16)/15)**2); X[...,0]-=s*m*13*(1-sm(r,.55,1.05))
    X[:,0]=X[:,-1]=(X[:,0]+X[:,-1])/2; X[0]=X[0].mean(0)
    Z,_=zopf(61,45)
    # Atlas 2048 x 2048
    AT=np.zeros((2048,2048,3),'u1'); AT[:]=(60,45,40); leg=lambda k,x,y:AT.__setitem__((slice(y,y+k.shape[0]),slice(x,x+k.shape[1])),k.clip(0,255).astype('u1')); ue=lambda k,w,sig=1.2:k+w*(k-cv2.GaussianBlur(k,(0,0),sig))
    leg(ue(cv2.imread('kopf.png').astype('f4'),.45,1.3),0,0); leg(ue(zopfbild(512,560),.5),1280,0); uvs=[]
    for (P,q),n,x0,y0,tx in((Oh[0],'50',1360,845,1280),(Oh[1],'19',1542,618,1536)):
        leg(cv2.resize(BILD[n][y0:y0+150,x0:x0+88],(256,340),interpolation=cv2.INTER_CUBIC),tx,560); uvs.append(np.stack([(tx+(q[...,0]-x0)*256/88)/2048,1-(560+(q[...,1]-y0)*340/150)/2048],-1))
    leg(kleid.hosenbild(256,896),1792,0); leg(kleid.schuhbild(512,256),1536,1412)
    matt=lambda k:(k*.62+(k@np.array([.25,.45,.30]))[...,None]*.38)*.93; leg(matt(ue(kleid.jackenbild(1152,800),.3)),0,900); leg(matt(kleid.aermelbild(384,1100)),1152,900); L=matt(ue(kleid.leinen(512,512).astype('f4'),.3)); L[384:]*=.62; leg(L,1536,900)
    cv2.imwrite(AUS+'/prandtl-figur.png',AT)
    # lose Härchen und Zopfschale mit Durchsicht
    def rand_(n,aus_,teile,weit): # Durchsicht nimmt mit dem Abstand vom Umriss des Netzes ab
        x,y,b,h=aus_; M=np.zeros((h,b),'u1')
        for Q_ in teile:
            q,_=projiziere(n,Q_); i=np.round(q-[x,y]).astype(int).reshape(-1,2); o=(i[:,0]>=0)&(i[:,0]<b)&(i[:,1]>=0)&(i[:,1]<h); M[i[o,1],i[o,0]]=1
        M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,np.ones((9,9))); d=cv2.distanceTransform(1-M,cv2.DIST_L2,5); return lambda m:np.exp(-(d/weit)**2)*np.where(d>6,.8,1)
    Zf,_=zopf(500,500)
    k41,e41=karte_('41',2,-8,(1190,575,540,440),rand_('41',(1190,575,540,440),[G,Zf],24),lambda x,y:np.where(x>1590,1-sm(y,950,985),1-sm(y,820,870))); k19,e19=karte_('19',0,0,(1210,375,640,590),rand_('19',(1210,375,640,590),[G,Zf],24),lambda x,y:np.where(x<1470,1,1-sm(y,560,600)))
    k23,e23=karte_('23',2,-134,(1140,530,430,490),None,lambda x,y:1-sm(x,np.interp(y,[560,620,700,800,900,1000],[1450,1460,1485,1500,1490,1520]),np.interp(y,[560,620,700,800,900,1000],[1470,1480,1505,1520,1510,1545])))
    k23[:70,:,3]=(k23[:70,:,3]*sm(np.arange(70.)[:,None],40,66)).astype('u1'); k23[...,3]=np.where(k23[...,3]>150,255,k23[...,3]*1.15).clip(0,255); H_=608; fl=np.zeros((H_,1616,4),'u1'); x=0; Nz=[]
    zeig=lambda x,y,b,h:[x/1616,1-(y+h)/H_,(x+b)/1616,1-y/H_]
    for k,e_ in((k41,e41),(k19,e19),(k23,e23)):
        h,b=k.shape[:2]; fl[:h,x:x+b]=k; n,m=(2,2) if b!=430 else(17,17); s,t=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,m)); E=(e_[0]*(1-s)[...,None]+e_[1]*s[...,None])*(1-t)[...,None]+(e_[2]*(1-s)[...,None]+e_[3]*s[...,None])*t[...,None]
        if n>2: # Zopfschale: wölbt sich um den Zopf
            y=E[...,1]; q=[np.interp(-y,-ZOPF[:,0],ZOPF[:,i]) for i in range(5)]; d=(E[...,0]-q[3])/np.maximum(q[4],24); E[...,2]=q[2]-3+(q[1]-q[2])*.5*np.minimum(d*d,1.7)-np.maximum(y-120,0)*.25
        Nz.append((E,np.stack([(x+s*b)/1616,1-t*h/H_],-1))); x+=b
    a=fl[...,3:].astype('f4')/255; g1=cv2.GaussianBlur(fl[...,:3]*a,(0,0),4)/(cv2.GaussianBlur(a[...,0],(0,0),4)[...,None]+1e-3); fl[...,:3]=np.where(a>.15,fl[...,:3],g1.clip(0,255)); cv2.imwrite(AUS+'/prandtl-flusen.png',fl)
    # Netze schreiben: 1/20 mm, y ab Boden
    b64=lambda a:base64.b64encode(np.round(a*20).astype('<i2').tobytes()).decode(); b16=lambda a:base64.b64encode(np.round(a*65535).clip(0,65535).astype('<u2').tobytes()).decode(); netze=[]
    def netz_(name,stoff,X,uv=None,feld=None,innen=None,zu=False):
        n=np.cross(np.gradient(X,axis=1),np.gradient(X,axis=0)); m=X.reshape(-1,3).mean(0) if innen is None else innen; aus=((X-m)*n).sum()>0; netze.append(f"  {name}:{{stoff:'{stoff}',n:{X.shape[1]},m:{X.shape[0]},aus:{int(aus)},zu:{int(zu)},"+(f"feld:{list(feld)}," if feld else f"uv:'{b16(uv)}',")+f"p:'{b64(X)}'}}")
    kp=kleid.KOPF; netz_('kopf','alexKopf',X+kp,feld=(0,0,1280,900),zu=True); 
    for (P,_),u,n in zip(Oh,uvs,('ohrLinks','ohrRechts')): netz_(n,'alexKopf',P+kp,uv=u,innen=np.array([0,1386,50]),zu=True)
    netz_('zopf','alexKopf',Z+kp,feld=(1280,0,512,560),zu=True)
    for (E,u),n in zip(Nz,('haarVorn','haarSeite','zopfSchale')): netz_(n,'alexFlusen',E+kp,uv=u,innen=np.array([0,1386,0]))
    JK,_,_=kleid.jacke(97,49); netz_('sakko','alexTuch',JK,feld=(0,900,1152,800)); netz_('hemd','alexHemd',kleid.hemd(57,21),feld=(0,0,1,1),zu=True)
    netz_('kragen','alexTuch',kleid.kragen(49),feld=(1536,1290,512,110)); R1=kleid.revers(1); mi=np.array([0,1050,-60]); netz_('reversLinks','alexTuch',R1,feld=(1540,904,100,370),innen=mi); netz_('reversRechts','alexTuch',kleid.revers(-1),feld=(1540,904,100,370),innen=mi)
    import hand
    V,D_,_,ao=hand.netz(); u=np.abs(((V@np.array([.9,.35,.75]))/70)%2-1); leg(hand.hautfeld(),1536,1700); cv2.imwrite(AUS+'/prandtl-figur.png',AT)
    q=np.stack([(1538+252*u)/2048,1-(1702+124*np.clip(1.08*(1-ao),0,1))/2048],-1); netze.append(f"  hand:{{stoff:'alexKopf',p:'{b64(V)}',uv:'{b16(q)}',i:'{base64.b64encode(D_.astype('<u2').tobytes()).decode()}'}}"); print('Hand',len(V),len(D_))
    js='// Erzeugt von werkzeuge/figur/teile.py aus eigenen Fotos, nicht von Hand ändern.\n// Netze der sitzenden Figur: n Spalten, m Zeilen, Punkte in 1/20 mm (y ab Boden), feld in Pixeln des Atlas.\nexport const netze={\n'+',\n'.join(netze)+'\n};\n'
    open(AUS+'/prandtlnetze.js','w').write(js); print('js',len(js)//1024,'kB'); [print(n[:90]) for n in netze]
