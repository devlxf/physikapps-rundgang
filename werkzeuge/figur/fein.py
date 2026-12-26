# Vermessung, Schritt 2: nur die Lagen von 41, 43, 47 nachstellen: dichte Zuordnungen, feste Profillinie, feste Merkpunkte, Symmetrie
import json,numpy as np
import os; HIER=os.path.dirname(os.path.abspath(__file__))+'/'
from kalib import drehung,proj,P,lm
D=json.load(open('kameras_start.json')); f=D['f']; pkt={k:np.array(v) for k,v in D['pkt'].items()}; import form; from form import profil
a,b=profil(); q=np.r_[a,b]; yp=np.arange(-98,70,2.); zp=np.array([np.median(q[np.abs(q[:,1]-y)<1.5][:,2]) for y in yp]); print('Profil',dict(zip(yp[::8],zp[::8].round())))
N=['41','43','47']; K0=np.array([D['kam'][n] for n in N]); sk=np.array([.01,.01,.01,1,1,10]); Q=json.load(open('dicht.json')); Q={n:(np.array([p for p,_ in l]),np.array([r for _,r in l])) for n,l in Q.items()}
fest={n:[k for k in P.get(n,{}) if k not in('pu_r','pu_l','pr','me','lo_r','lo_l','sn','al_r') and k in pkt] for n in N}
def str_(p,u): R=drehung(*p[:3]); C=-R.T@p[3:]; d=np.stack([(u[:,0]-1500)/f,(u[:,1]-2000)/f,np.ones(len(u))],1)@R; return C,d/np.linalg.norm(d,axis=1,keepdims=True)
def tri(p1,u1,p2,u2):
    C1,d1=str_(p1,u1); C2,d2=str_(p2,u2); w=C1-C2; B=(d1*d2).sum(1); d_=d1@w; e=d2@w; k=1-B*B; s=(B*e-d_)/k; t=(e-B*d_)/k; A=C1+d1*s[:,None]; E=C2+d2*t[:,None]; n=np.cross(d1,d2); n/=np.linalg.norm(n,axis=1,keepdims=True); return (A+E)/2,((A-E)*n).sum(1)
rb=lambda d,t:d/np.sqrt(1+(d/t)**2)
def rest(v,einzeln=False):
    K=(v.reshape(3,6)*sk); r=[((K-K0)/np.array([.02,.02,.02,12,12,30])).ravel()]; m=[]
    for i,n in enumerate(['41','43']):
        A,sp=tri(K[i],Q[n][0],K[2],Q[n][1]); r.append(rb(sp/.35,3)*.5); w=np.exp(-(A[:,0]/5)**2)*(A[:,1]<66)*(A[:,1]>-95)*~((A[:,1]<-26)&(A[:,1]>-46)); dz=A[:,2]-np.interp(A[:,1],yp,zp); r.append(rb(dz*w/.8,3)); m.append((np.median(np.abs(dz[w>.4])),np.median(np.abs(sp))))
    for i,n in enumerate(N):
        if fest[n]: d=proj(np.array([pkt[k] for k in fest[n]]),K[i],f)-np.array([P[n][k] for k in fest[n]]); r.append(rb(d.ravel()/2,3)); m.append((n,np.median(np.abs(d))))
    # 41 und 43 zeigen dasselbe
    return m if einzeln else np.concatenate(r)
v=(K0/sk).ravel(); print(rest(v,True)); 
for _ in range(3): v,c=lm(v,rest,60)
print('Kosten',c,rest(v,True)); K=v.reshape(3,6)*sk
for n,p,p0 in zip(N,K,K0): print(n,np.degrees(p[:3]).round(1),p[3:].round(),'vorher',np.degrees(p0[:3]).round(1),p0[3:].round()); D['kam'][n]=p.tolist()
json.dump(D,open(HIER+'kameras.json','w'))
