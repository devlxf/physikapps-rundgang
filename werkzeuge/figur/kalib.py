# Von Hand abgelesene Merkpunkte in den Fotos, Kameramodell und kleinster Fehler (Levenberg-Marquardt)
import numpy as np, json
A=lambda s,x0,y0,p:{k:(x0+a/s,y0+b/s) for k,(a,b) in p.items()}
P={}
P['41']=A(5.682,1290,820,dict(pu_r=(578,308),pu_l=(1235,328),eo_r=(455,335),ei_r=(778,365),ei_l=(1020,385),eo_l=(1350,365),al_r=(660,690),al_l=(1105,700),pr=(885,680),sn=(885,800),ul=(885,915),st=(885,1000),ll=(885,1080),mc_r=(610,1010),mc_l=(1165,1020),me=(885,1430),lo_r=(130,860),lo_l=(1775,880),tr_l=(1770,630)))
P['41']['mole']=(1539.4,809.2)
P['47']=A(5,1260,700,dict(pu_r=(842,420),pu_l=(1400,520),eo_r=(700,430),ei_r=(1040,490),ei_l=(1285,565),eo_l=(1545,570),al_r=(950,775),al_l=(1320,795),pr=(1185,775),sn=(1165,880),ul=(1143,1030),st=(1125,1110),ll=(1110,1200),mc_r=(815,1095),mc_l=(1350,1190),me=(1060,1530),lo_r=(130,865),tr_r=(160,690)))
P['19']=A(4.009,1420,480,dict(pr=(1672,1285),na=(1515,965),gl=(1562,850),sn=(1510,1350),ul=(1505,1440),st=(1450,1490),ll=(1467,1560),su=(1440,1610),po=(1455,1720),me=(1400,1830),mc_r=(1370,1440),al_r=(1425,1235),eo_r=(1290,925),tr_r=(765,965),lo_r=(755,1145),et_r=(640,580),eh_r=(527,790)))
P['50']=A(4.009,1140,660,dict(pr=(93,1545),na=(195,1245),gl=(105,1040),sn=(248,1605),ul=(285,1700),st=(350,1720),ll=(330,1785),su=(372,1870),po=(375,1940),me=(450,2045),mc_l=(430,1720),al_l=(325,1490),eo_l=(415,1200),tr_l=(955,1085),lo_l=(1000,1315),et_l=(1040,780),eh_l=(1190,960),mole=(215,895)))
P['41'].update(pu_r=(1391.2,875.2),pu_l=(1507.1,879),ei_r=(1426.8,883.8),ei_l=(1470,888),eo_r=(1366,877.5),eo_l=(1529,885),al_r=(1406.4,942),al_l=(1485,942),sn=(1445.3,960),no_r=(1421.7,946.2),no_l=(1464,947.9),pr=(1445,943))
P['47'].update(ei_r=(1466.9,799.2),ei_l=(1513,808.8),eo_r=(1399.8,781),eo_l=(1568,816.5),al_r=(1450,853),sn=(1485,876.7),no_r=(1469,861),no_l=(1515.8,868),pr=(1498,855))
for k in('pu_r','pu_l','al_l'): del P['47'][k]
P['19']['tr_r']=(1420+785/4.009,480+945/4.009); P['50']['tr_l']=(1140+940/4.009,660+1125/4.009); del P['50']['gl']
START_NO=1
namen=['41','47','19','50']
ids=sorted({k for p in P.values() for k in p}); ix={k:i for i,k in enumerate(ids)}
mitte=[k for k in ids if '_' not in k and k!='mole']; paare=[k[:-2] for k in ids if k.endswith('_r') and k[:-2]+'_l' in ix]
def rod(w):
    t=np.linalg.norm(w); 
    if t<1e-12: return np.eye(3)
    k=w/t; K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]); return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
# Kopf: x links des Menschen (+), y oben, z vorn. Kamera: x rechts, y unten, z vorwärts
def drehung(gier,nick,roll): # Start: Kamera vor dem Gesicht
    c,s=np.cos,np.sin
    B=np.diag([1.,-1,-1]); Y=np.array([[c(gier),0,s(gier)],[0,1,0],[-s(gier),0,c(gier)]]); X=np.array([[1,0,0],[0,c(nick),-s(nick)],[0,s(nick),c(nick)]]); Z=np.array([[c(roll),-s(roll),0],[s(roll),c(roll),0],[0,0,1]])
    return Z@X@B@Y
def proj(X,p,f):
    R=rod(p[3:6])@drehung(*p[:3]) if len(p)>6 else drehung(*p[:3]); t=p[3:6] if len(p)==6 else p[6:9]
    q=X@drehung(*p[:3]).T+t; return np.stack([1500+f*q[:,0]/q[:,2],2000+f*q[:,1]/q[:,2]],1)
START=dict(pu=(31,0,85),eo=(46,-2,72),ei=(16,-4,82),al=(20,-38,92),pr=(0,-38,118),sn=(0,-50,100),ul=(0,-62,103),st=(0,-70,98),ll=(0,-78,100),mc=(26,-70,86),me=(0,-112,88),lo=(72,-50,0),tr=(70,-25,8),na=(0,-2,95),gl=(0,14,101),su=(0,-84,94),po=(0,-98,98),et=(76,12,-2),eh=(80,-15,-20),mole=(45,38,80),no=(13,-42,103))
def start():
    X=np.zeros((len(ids),3))
    for k in ids:
        b=k.split('_')[0]; v=np.array(START[b],float); 
        if k.endswith('_r'): v[0]*=-1
        X[ix[k]]=v
    g=np.pi/180; D=1500
    kam={'41':(0,-.25,0,-30,-650,D),'47':(30*g,-.25,.0,0,-700,D),'19':(90*g,-.1,0,150,-700,D),'50':(-90*g,-.1,0,-150,-600,D)}
    for n in namen: # Lage aus Schwerpunkt
        k=[i for i in P[n]]; u=np.mean([P[n][i] for i in k],0); D=1500
        p=list(kam[n]); p[3]=(u[0]-1500)*D/2800; p[4]=(u[1]-2000)*D/2800; kam[n]=tuple(p)
    return X,np.array([kam[n] for n in namen],float)
ROBUST=[False]
def rest(v,F0=2773,symm=1.5):
    X=v[:3*len(ids)].reshape(-1,3); K=v[3*len(ids):-1].reshape(-1,6)*np.array([1e-2,1e-2,1e-2,1,1,10]); f=v[-1]*10
    r=[]
    for n,p in zip(namen,K):
        k=list(P[n]); q=proj(X[[ix[i] for i in k]],p,f); d=(q-np.array([P[n][i] for i in k]))/1.5
        w=np.array([.45 if i in('me','pu_r','pu_l') or i.startswith('lo') else 1 for i in k])[:,None]; d=d*w
        if ROBUST[0]: d=d/np.sqrt(1+(np.abs(d)/4)**2)  # robust
        r.append(d.ravel())
    r.append(X[[ix[k] for k in mitte],0]/1.2)
    for b in paare:
        a,c=X[ix[b+'_r']],X[ix[b+'_l']]; r.append(np.array([(a[0]+c[0]),(a[1]-c[1]),(a[2]-c[2])])/symm)
    ipd=X[ix['pu_l'],0]-X[ix['pu_r'],0]; r.append([(ipd-64)/.05]); r.append([(f-F0)/120])
    r.append([(X[ix['pu_l'],1]+X[ix['pu_r'],1])/.2,(X[ix['tr_l'],2]+X[ix['tr_r'],2]-0)/.2, (X[ix['tr_l'],1]+X[ix['tr_r'],1])/2/100-(-.22)])
    s,_=start(); r.append((X-s).ravel()/25); return np.concatenate(r)
def lm(v,fkt,n=80):
    lam=1e-2; r=fkt(v); c=r@r
    for it in range(n):
        J=np.empty((len(r),len(v))); 
        for i in range(len(v)): h=1e-4*max(1,abs(v[i])); w=v.copy(); w[i]+=h; J[:,i]=(fkt(w)-r)/h
        H=J.T@J; g=J.T@r
        while True:
            d=-np.linalg.solve(H+lam*np.diag(np.diag(H)+1e-9),g); r2=fkt(v+d); c2=r2@r2
            if c2<c: ok=(c-c2)/c; v=v+d; r=r2; c=c2; lam=max(lam/5,1e-9); break
            lam*=4
            if lam>1e9: return v,c
        if ok<1e-7: break
    return v,c
