# Baut die sitzende Figur des Prandtl-Versuchs aus eigenen Fotos (Vorderansicht 0041 und 0043,
# schräg 0047, Profile 0019 und 0050, von hinten 0023). Dauert etwa eine halbe Minute.
#   python3 werkzeuge/figur/baue.py <Fotoordner>
# Schreibt js/prandtlnetze.js, assets/bilder/prandtl-figur.webp und prandtl-flusen.webp.
# Mit --vermessen werden vorher Kameras und Gesichtsrelief neu bestimmt (kameras.json, relief.npz).
# Benötigt numpy, OpenCV und ImageMagick. Die Fotos bleiben außerhalb des Projekts.
import os,sys,subprocess,tempfile,shutil
hier=os.path.dirname(os.path.abspath(__file__)); projekt=os.path.dirname(os.path.dirname(hier)); wo=[a for a in sys.argv[1:] if not a.startswith('--')]
if not wo: sys.exit('Bitte den Ordner mit den Fotos angeben.')
umgebung=dict(os.environ,FIGUR_FOTOS=os.path.abspath(wo[0]),PYTHONDONTWRITEBYTECODE='1')
with tempfile.TemporaryDirectory() as tmp:
    lauf=lambda *a:subprocess.run(a,cwd=tmp,env=umgebung,check=True); py=lambda n,*a:lauf(sys.executable,os.path.join(hier,n+'.py'),*a)
    if '--vermessen' in sys.argv:
        for n in('basis','stereo','fein','stereo','fein','stereo'): py(n)
    py('textur'); py('misch'); py('teile','aus'); ziel=os.path.join(projekt,'assets','bilder','')
    for n,q in(('prandtl-figur',88),('prandtl-flusen',82)): lauf('convert','aus/'+n+'.png','-strip','-define','webp:method=6','-quality',str(q),ziel+n+'.webp')
    shutil.copy(os.path.join(tmp,'aus','prandtlnetze.js'),os.path.join(projekt,'js','prandtlnetze.js'))
