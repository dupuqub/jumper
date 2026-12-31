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
   if t not in 'Brick Blank Fake AvatarBody Hazard Spring Current Pod TurretLaser TurretBullet Anchor Tracker Breaker Spinner Knob Getter Setter Balancer CamFocus CamZone'.split():continue
   b=dict(t=t,id=x['uid'],x=w['x'],y=w['y'],w=abs(w['width']),h=abs(w['height']),a=w['angle'],
          parent=x.get('sceneGraphData',{}).get('parent-uid'),ice=x['properties'].get('initial-animation')=='Ice',
          **x['instanceVariables'])
   if t=='Fake': b['opacity']=100*w['color'][3]
   if 'mesh' in x and t in ('Brick','Fake'):
    # Signed dimensions preserve reflections. Mesh UV space can extend outside 0..1.
    grid=x['mesh']['points']
    spans=[]
    for col in zip(*grid):
     assert len({p['x'] for p in col})==1 and not w['angle']
     ys=[(p['y']-w['originY'])*w['height'] for p in col]
     spans.append([(col[0]['x']-w['originX'])*w['width'],min(ys),max(ys)])
    spans.sort()
    left,right=spans[0][0],spans[-1][0]
    top,bottom=min(q[1] for q in spans),max(q[2] for q in spans)
    b.update(x=w['x']+(left+right)/2,y=w['y']+(top+bottom)/2,w=right-left,h=bottom-top,
             spans=[[u-left,v-top,z-top] for u,v,z in spans],slope=True)
   out.append(b)
 return out
sprites={}
for a in D['AvatarSkin']['animations']['items']:
 n=a['name']
 if n not in D['Lib']['Animation']['AvatarSkin']:continue
 sprites[n]=[dict(x=f['originX'],y=f['originY'],src=base64.b64encode(z.read('images\\avatarskin-'+n.lower()+'-%03d.png'%i)).decode()) for i,f in enumerate(a['frames'])]
open('data.js','w').write('const data='+json.dumps(dict(sprites=sprites,times=D['Lib']['Animation']['AvatarSkin'],maps=[layout('Features'),layout('Design')]),separators=(',',':'))+';')
