# Vermessung, Schritt 1: Ausgangspunkt des Bündelausgleichs, Lage der Kamera je Foto neu eingepasst
import json,numpy as np
import os; HIER=os.path.dirname(os.path.abspath(__file__))+'/'
from kalib import P,proj,lm
txt='''al_l [ 21.2 -30.8  87.1]; al_r [-21.3 -30.9  86.5]; eh_l [115.2   4.3 -33.4]; eh_r [-115.2    4.4  -33.1]; ei_l [12.1 -0.8 82.3]; ei_r [-11.9   0.1  82.3]; eo_l [44.2  3.  72.8]; eo_r [-45.3   5.   73.3]; et_l [112.1  28.6 -18.9]; et_r [-112.2   28.9  -18.9]; gl [  0.   19.7 106.1]; ll [  0.3 -68.3  93.7]; lo_l [ 83.9 -30.6  -3.8]; lo_r [-83.7 -30.8  -3.9]; mc_l [ 27.9 -61.1  78.7]; mc_r [-27.6 -59.5  78.2]; me [ 1.000e-01 -1.011e+02  8.480e+01]; mole [49.4 40.3 86.6]; na [-0.3  5.1 99.7]; no_l [ 11.6 -35.  102.1]; no_r [-12.1 -35.  102. ]; po [  0.2 -87.9  92. ]; pr [ -0.2 -33.8 119.7]; pu_l [31.9  0.  84.2]; pu_r [-31.8   0.   84.4]; sn [  0.1 -42.2 100. ]; st [  0.6 -59.6  90.9]; su [ -0.2 -76.2  90.4]; tr_l [83.4 -6.5  0. ]; tr_r [-83.3  -7.3  -0. ]; ul [  0.3 -53.7  98.5]'''
pkt={a.split('[')[0].strip():[float(q) for q in a.split('[')[1].strip(' ]').split()] for a in txt.split(';')}
haut=eval('[[39, 4, 70], [36, -5, 76], [33, -8, 74], [29, -4, 77], [29, -56, 75], [2, -78, 89], [0, 2, 92], [-17, -94, 88], [-23, -92, 82], [-25, -59, 84], [-27, 4, 76], [-28, 13, 88], [-29, -14, 79], [-28, -88, 78], [-30, -84, 76], [-32, -15, 85], [-33, -59, 83], [-35, -81, 74], [-36, -54, 85], [-38, -83, 70], [-40, -79, 70], [-43, -72, 72], [-29, -73, 78], [23, 19, 95], [-14, -95, 89], [-25, -12, 88], [-24, -87, 85], [-35, -73, 79], [-45, 4, 80], [-21, -64, 91], [-43, -67, 74], [-43, -79, 65], [-41, 12, 92], [-40, 20, 98], [-31, -17, 86], [-38, 22, 100]]')
kam={'41':(-2.2,7.2,1.2,-25,-621,1849),'47':(16.3,6.8,5.8,-27,-614,1702),'19':(90.9,10.3,-.9,56,-663,1689),'50':(-90.5,11.5,-9.6,-66,-558,1712),'43':(-1.8,5.7,1.9,-22,-629,1860)}
f=3225.55; sk=np.array([.01,.01,.01,1,1,10]); K={}
for n,k in kam.items():
    p0=np.r_[np.radians(k[:3]),k[3:]]
    if n=='43': K[n]=p0.tolist(); continue
    w=[i for i in P[n] if i in pkt and i not in('pr','me','pu_r','pu_l','lo_r','lo_l','al_r','sn','eo_r','eo_l','gl')]; X=np.array([pkt[i] for i in w]); u=np.array([P[n][i] for i in w])
    v,c=lm(p0/sk,lambda v:np.r_[(proj(X,v*sk,f)-u).ravel()/1.5,(v*sk-p0)/np.array([.004,.004,.004,2,2,6])],50); K[n]=(v*sk).tolist(); print(n,np.degrees((v*sk)[:3]).round(2),(v*sk)[3:].round(1),'Fehler',np.linalg.norm(proj(X,v*sk,f)-u,axis=1).round(1))
json.dump(dict(f=f,kam=K,pkt=pkt,haut=haut),open('kameras_start.json','w')); json.dump(dict(f=f,kam=K,pkt=pkt,haut=haut),open(HIER+'kameras.json','w'))
