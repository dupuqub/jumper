import zipfile,json,base64,sys
z=zipfile.ZipFile(sys.argv[1])
D={f.split(chr(92))[-1][:-5]:json.loads(z.read(f)) for f in z.namelist() if f.endswith('.json') and 'uistate' not in f}
def layout(n):
 out=[]
 for layer in D[n]['layers']:
  for x in layer['instances']:
   w=x['world']
   if w['y']>D[n]['height']:continue
   t=x['type']
   if t not in 'Brick AvatarBody Hazard Spring Current Pod TurretLaser TurretBullet Anchor Tracker Breaker Spinner Knob Getter Setter Balancer CamFocus CamZone'.split():continue
   out.append(dict(t=t,id=x['uid'],x=w['x'],y=w['y'],w=abs(w['width']),h=abs(w['height']),a=w['angle'],parent=x.get('sceneGraphData',{}).get('parent-uid'),ice=x['properties'].get('initial-animation')=='Ice',slope=(1 if w['width']>0 else -1) if 'mesh' in x else 0,**x['instanceVariables']))
 return out
sprites={}
for a in D['AvatarSkin']['animations']['items']:
 n=a['name']
 if n not in D['Lib']['Animation']['AvatarSkin']:continue
 sprites[n]=[dict(x=f['originX'],y=f['originY'],src=base64.b64encode(z.read('images\\avatarskin-'+n.lower()+'-%03d.png'%i)).decode()) for i,f in enumerate(a['frames'])]
open('data.js','w').write('const data='+json.dumps(dict(sprites=sprites,times=D['Lib']['Animation']['AvatarSkin'],maps=[layout('Features'),layout('Design')]),separators=(',',':'))+';')
