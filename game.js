'use strict';
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),{abs,min,max,sign,hypot,sin,cos,PI}=Math;
const clamp=(v,a,b)=>max(a,min(v,b)),keys=new Set(),pressed=new Set();
const mint='#74ffe6',gold='#ffca86',red='#ff6477',white='#fff2d9',ink='#11152d';
let p,mode,world,blocks,foes,shots,fx,spawn,clock,cam,paused=false,win=false,debug=false,shake,previous={},best=0,run,ac;
try{best=+localStorage.emberBest||0}catch{}
for(const frames of Object.values(data.sprites))for(const f of frames){
 f.img=new Image(); f.img.src='data:image/png;base64,'+f.src;
}
function tone(freq,duration=.1,end=freq){
 if(!ac)return;
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
 o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,t+duration);
 g.gain.value=.045;g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g);g.connect(ac.destination);o.start();o.stop(t+duration);
}
function course(){
 const a=[];
 function add(t,x,y,w,h,extra={}){a.push({t,x,y,w,h,...extra})}
 function rock(x,y,w,h=400,extra={}){add('Brick',x+w/2,y+h/2,w,h,extra)}
 rock(-500,700,1250);rock(960,580,400);rock(1550,490,450);
 rock(2200,610,480);rock(2900,465,410);rock(3560,390,310,60,{travel:105});
 rock(4070,520,620);rock(4910,385,450);rock(5580,530,400);
 rock(6240,420,380,70,{ice:true});rock(6850,340,760);
 for(const [x,y] of [[1670,490],[4160,520],[5680,530]])add('Flag',x,y,40,150);
 for(const [x,y] of [[1900,435],[4530,465],[5850,475]])add('TurretBullet',x,y,80,80,{HealthMax:2,BulletSpeed:7,AttackRestMax:148});
 add('TurretLaser',5230,330,80,80,{HealthMax:2});
 add('Pod',2500,498,45,45);add('Pod',6410,320,45,45);
 add('Spring',2600,594,112,32);add('Goal',7330,340,120,200);
 return a;
}
function loadLevel(n){
 mode=n; world=n?structuredClone(data.maps[n-1]):course();
 blocks=world.filter(b=>b.t==='Brick'||b.t==='Spring');
 foes=world.filter(b=>b.t.startsWith('Turret'));
 for(const b of world){
 b.ox=b.x;b.oy=b.y;b.cool=0;
 if(b.t.startsWith('Turret')){b.hp=b.HealthMax||2;b.cool=85}
 b.owner=world.find(o=>o.id!=null&&o.id===b.parent)
 }
 const start=world.find(b=>b.t==='AvatarBody');
 spawn=start?[start.x,start.y]:[310,700];clock=0;run=false;win=false;paused=false;respawn()
}
function glueMax(){
 return world.find(b=>b.t==='AvatarBody')?.WallGlueMax??13.1
}
function respawn(){
 p={x:spawn[0],y:spawn[1],vx:0,vy:0,face:1,h:112,hp:5,charge:1000,still:0,inv:0,ground:null,wall:0,glue:0,going:0,launch:0,ledgeLock:0,hang:false,buffer:0,coyote:0,jump:0,used:0,slide:0,dash:0,smash:0,atk:0,rest:0,combo:0,guard:0,anim:'Idle',age:0,hits:new Set()};
 cam={x:p.x-430,y:p.y-640};shots=[];fx=[];shake=0
}
function burst(x,y,color,count=14){
 for(let i=0;i<count;i++){
 let a=Math.random()*PI*2,v=Math.random()*7;
 fx.push({x,y,vx:v*cos(a),vy:v*sin(a)-2,color,life:15+Math.random()*25})
 }
}
function damage(x,amount=1){
 if(p.inv)return;
 p.hp-=amount;p.inv=50;p.vx=sign(p.x-x)*11;p.vy=-7;p.jump=p.dash=0;p.hang=false;shake=10;
 burst(p.x,p.y-50,red);tone(155,.2,35)
}
const near=(b,x,y,w,h)=>abs(b.x-x)<b.w/2+w&&abs(b.y-y)<b.h/2+h;
// The authored meshes have vertical columns. Each column stores x, top and
// bottom offsets from the deformed bounds, including inverted ceilings.
function edgeY(b,x,k){
 const u=clamp(x-b.x+b.w/2,0,b.w),s=b.spans;
 let j=1;
 while(j<s.length-1&&s[j][0]<u)j++;
 const a=s[j-1],d=s[j];
 return b.y-b.h/2+a[k]+(d[k]-a[k])*(u-a[0])/(d[0]-a[0])
}
function surfaceY(b,x){return b.spans?edgeY(b,x,1):b.y-b.h/2}
function underside(b,x){return b.spans?edgeY(b,x,2):b.y+b.h/2}
function overlapsShape(b,x,y,w,h){
 if(!near(b,x,y,w,h))return false;
 if(!b.spans)return true;
 const l=x-w,r=x+w;
 if(min(surfaceY(b,l),surfaceY(b,r))>=y+h||
    max(underside(b,l),underside(b,r))<=y-h)return false;
 return true
}
function revealPassages(){
 for(const b of world)if(b.t==='Fake'){
   const inside=[[-1,0],[1,0],[0,-1],[0,1]].every(([dx,dy])=>
     overlapsShape(b,p.x+dx,p.y-p.h/2+dy,24,p.h/2));
   b.opacity=clamp(b.opacity+(inside?-2:2),20,100)
 }
}
function drawShape(b,color){
 const x=b.x-b.w/2,y=b.y-b.h/2;
 if(!b.spans){rect(x,y,b.w,b.h,color);return}
 const pts=[];
 for(const q of b.spans)pts.push(x+q[0],y+q[1]);
 for(let i=b.spans.length-1;i>=0;i--)pts.push(x+b.spans[i][0],y+b.spans[i][2]);
 poly(color,...pts)
}
function machines(){
 for(const b of world){
 if(b.cool>0)b.cool--;
 if(b.t==='Tracker'){
 const next=world.find(a=>a.id===b.TargetAnchorUID&&a.t==='Anchor');
 if(next&&!b.cool){
 const dx=next.x-b.x,dy=next.y-b.y,v=b.Speed||next.Speed||1;
 b.x+=clamp(dx,-v,v);b.y+=clamp(dy,-v,v);
 if(b.x===next.x&&b.y===next.y){b.TargetAnchorUID=next.NextUID;b.Speed=next.Speed;b.cool=next.Rest}
 }
 }
 }
 for(const b of blocks){
 const x=b.x,y=b.y,o=b.owner;
 if(b.travel)b.x=b.ox+b.travel*sin(clock*.023);
 if(o?.t==='Tracker'){b.x=b.ox+o.x-o.ox;b.y=b.oy+o.y-o.oy}
 if(o?.t==='Breaker'&&p.ground===b){b.wear=(b.wear||0)+1;if(b.wear>=o.HealthMax){b.cool=o.RestMax||180;b.wear=0;p.ground=null}}
 b.dx=b.x-x;b.dy=b.y-y;
 if(p.ground===b){p.x+=b.dx;p.y+=b.dy}
 }
}
// Hill is the signed downhill direction authored on the two steep ramps.
// Use the uphill foot for support so the body clears both ends of a ramp.
function supportY(b,x){return min(surfaceY(b,x-23),surfaceY(b,x+23))}
// Main evaluates WallGlue during motion, then refreshes it on contact and
// direction changes in Body Triggers. 13.1 simulation units take 14 full ticks.
function updateAdhesion(before,u){
 if(!p.wall||p.ground)p.glue=0;
 else if(p.wall!==before.wall||(p.walling&&p.going!==u.x)||
         (p.hang&&!before.hang&&u.x!==-p.wall))
   p.glue=glueMax();
 p.going=u.x
}
// Main tests the held combination at every floor and moving-platform contact.
function throughInput(u){return u.down&&(u.held||u.jump)}
function move(u){
 const hill=p.ground?.Hill||0;
 if(throughInput(u)&&!p.ground&&!p.wall&&p.vy>=0)p.buffer=0;
 else if(u.jump)p.buffer=9;
 if(p.ground){p.coyote=9;p.used=0}
 const stuck=p.wall&&!p.ground&&p.glue>0&&!p.dash&&!p.slide&&!p.smash;
 if(stuck&&u.x===-p.wall)p.glue=max(0,p.glue-1);
 if(p.hang&&(u.down||(!stuck&&u.x===-p.wall))){p.hang=false;p.ledgeLock=8}
 if(p.buffer&&!p.smash&&!p.dash){
 if(p.ground&&u.down&&u.x&&!p.slide&&!hill){p.slide=30;p.face=u.x;p.buffer=0;tone(145,.15,50)}
 else if(p.wall||p.coyote||p.hang||(mode===2&&p.used<99)){
 if(p.wall&&p.ground)p.glue=glueMax();
 if(p.wall&&!p.ground){
 const mantle=p.hang&&(u.y<0||u.x===p.wall);
 if(mantle){p.vx=0;p.face=p.wall;p.glue=0}
 else{p.vx=-p.wall*10;p.face=-p.wall;p.glue=0;p.launch=1}
 }
 if(p.ground){p.vx+=p.ground.dx;p.jump=max(0,-p.ground.dy*.6)}else p.jump=0;
 if(hill){p.vx=hill*10;p.face=hill;p.launch=1}
 p.jump+=7;p.used++;p.hang=false;p.ground=null;p.slide=p.buffer=p.coyote=0;tone(310,.14,690);burst(p.x,p.y,mint,6)
 }
 }
 if(u.dash&&p.hp>1&&!p.dash&&!p.smash&&!p.atk){
 let dy=p.ground&&u.y===1?0:u.y,dx=p.wall?-p.wall:u.x||(!dy?p.face:0),d=hypot(dx,dy)||1;
 p.dx=dx/d;p.dy=dy/d*(dy<0?.6:dy>0?2:1);p.dash=20;p.hp--;p.inv=50;p.jump=p.slide=0;p.hang=false;p.ground=null;
 if(dx)p.face=dx;tone(730,.2,85)
 }
 p.h=hill||p.dash||p.slide||p.smash||p.still>=500?60:p.ground?112:88;
 if(p.hang){p.vx=p.vy=0;return}
 if(p.dash){
 let v=14+p.dash*.2;p.vx=p.dx*v;p.vy=p.dy*v;
 if(p.dash%2===0)fx.push({x:p.x,y:p.y,vx:0,vy:0,life:13,ghost:p.anim,face:p.face})
 }else{
 if(hill&&!p.jump){
   const limit=max(10,abs(p.vx)-1);
   p.vx=clamp(p.vx+hill,-limit,limit);
   p.face=sign(p.vx)===hill?hill:u.x||p.face
 }
 else if(p.slide)p.vx=p.face*(14.5+p.slide*.05);
 else if(p.smash)p.vx=0;
 else{
 let speed=p.guard?1:10,acc=p.ground&&!p.ground.ice?1:.2;
 if(u.x&&!stuck&&!p.launch&&!p.atk)p.face=u.x;
 if(!stuck&&!p.launch)p.vx+=clamp(u.x*speed-p.vx,-acc,acc)
 }
 if(p.jump>0)p.vy=-p.jump;else p.vy=min(p.vy+.5,p.walling&&!p.iceWall?(u.y<0?1:u.down?30:4):30)
 }
 for(const b of world)if(b.t==='Current'&&near(b,p.x,p.y-p.h/2,22,p.h/2+1)){p.vx+=cos(b.a)*b.Strength*.12;p.vy+=sin(b.a)*b.Strength*.12}
 const old=p.ground;p.ground=null;p.wall=0;
 const steps=Math.ceil(max(abs(p.vx),abs(p.vy),1)/5);
 for(let i=0;i<steps;i++){
 p.x+=p.vx/steps;
 for(const b of blocks){
 if(b.cool||b.Thru||b.NoWall||b.slope||b.t==='Spring'||!near(b,p.x,p.y-p.h/2,24.01,p.h/2-.1))continue;
 let side=sign(b.x-p.x)||1;p.x=b.x-side*(b.w/2+24);p.wall=side;p.iceWall=b.ice;
 if(side*p.vx>0){p.vx=0;p.slide=p.dash=0}
 if(!b.NoLedge&&(!u.down||!u.held)&&!p.ledgeLock&&p.vy>0&&abs(p.y-p.h-surfaceY(b,p.x))<10){
 p.hang=true;p.y=surfaceY(b,p.x)+p.h;p.vx=p.vy=0;return
 }
 }
 const before=p.y;p.y+=p.vy/steps;
 for(const b of blocks){
 if(b.cool||(b.Thru&&throughInput(u))||abs(b.x-p.x)>=b.w/2+23.99)continue;
 const floor=supportY(b,p.x),bottom=max(underside(b,p.x-23),underside(b,p.x+23));
 if(p.vy>=0&&before<=floor+(b.slope?12:.01)&&p.y>=floor-(old&&b.slope?12:0)){
 p.y=floor;
 if(b.t==='Spring'){p.vy=-max(12,p.vy);p.jump=0;tone(240,.23,990);burst(p.x,p.y,mint);continue}
 p.ground=b;p.vy=0;
 if(p.dash&&p.dy>0){
 if(!p.dx){p.smash=60;p.hits.clear();shake=14;burst(p.x,p.y,gold,35);tone(120,.25,33)}
 else p.slide=30;
 p.dash=0
 }
 }else if(!b.Thru&&p.vy<0&&before-p.h>=bottom-(b.spans?6:0)&&p.y-p.h<=bottom){
   p.y=bottom+p.h;p.vy=2;p.jump=p.dash=0;
   if(b.spans)p.vx*=.5
 }
 }
 }
 // Discard a side collision left behind by the vertical substep.
 if(p.wall&&!blocks.some(b=>!b.cool&&!b.Thru&&!b.NoWall&&!b.slope&&b.t!=='Spring'&&
   sign(b.x-p.x)===p.wall&&near(b,p.x,p.y-p.h/2,24.01,p.h/2-.1)))p.wall=0;
 if(p.ground?.Hill){
   p.slide=p.atk=p.guard=0;p.h=60;
   if(sign(p.vx)===p.ground.Hill)p.face=p.ground.Hill;
 }else if(old?.Hill&&!p.ground&&p.vy>=0){
   p.vy=abs(p.vx);p.y+=p.vy
 }
 if(!old&&p.ground)burst(p.x,p.y,white,5)
}
function blocked(x,y,X,Y){
 return blocks.some(b=>{
 if(b.cool||b.Thru||b.t==='Spring')return false;
 const dx=X-x||.00001,dy=Y-y||.00001,l=(b.x-b.w/2-x)/dx,r=(b.x+b.w/2-x)/dx,t=(b.y-b.h/2-y)/dy,d=(b.y+b.h/2-y)/dy;
 const enter=max(0,min(l,r),min(t,d)),exit=min(1,max(l,r),max(t,d));
 if(enter>=exit)return false;
 if(!b.spans)return true;
 // Clip the remaining sight line against each slanted edge of the brick.
 let lo=enter,hi=exit;
 for(let k of [1,2]){
   const gap=u=>(y+dy*u-edgeY(b,x+dx*u,k))*(k===1?1:-1);
   const a=gap(lo),z=gap(hi);
   if(a<0&&z<0)return false;
   if(a<0)lo+=(hi-lo)*a/(a-z);
   else if(z<0)hi=lo+(hi-lo)*a/(a-z)
 }
 return hi>lo
 })
}
function hit(x,y){
 if(p.smash>50)return hypot(x-p.x,y-p.y)<185;
 if(!p.atk||p.atk<=16)return false;
 let dx=(x-p.x)*p.face,dy=y-p.y;
 return p.kind==='Down'?abs(dx)<80&&dy>-25&&dy<130:p.kind==='Up'?abs(dx)<80&&dy<-45&&dy>-215:dx>-22&&dx<166&&abs(dy+60)<95
}
function combat(){
 for(let b of world){
 const {x,y,t}=b;
 if(t==='Hazard'&&near(b,p.x,p.y-p.h/2,22,p.h/2))damage(x,b.Damage||1);
 if(t==='Flag'&&p.ground&&abs(p.x-x)<300&&abs(p.y-y)<20&&x>spawn[0]){spawn=[x,y];tone(510,.3,1040);burst(x,y-110,mint);p.hp=5}
 if(t==='Goal'&&abs(x-p.x)<60&&abs(y-p.y)<130){
 win=true;tone(350,.6,1200);if(!best||clock<best){best=clock;try{localStorage.emberBest=best}catch{}}
 }
 if(t==='Pod'&&!b.cool&&hit(x,y)){b.cool=b.RestMax||400;p.hp=min(5,p.hp+1);p.charge=1000;burst(x,y,mint);if(p.kind==='Down')p.vy=-15}
 }
 for(let b of foes){
 b.beam=null;
 if(b.hp<=0)continue;
 let dx=p.x-b.x,dy=p.y-55-b.y,d=hypot(dx,dy);
 if(d>930||blocked(b.x,b.y,p.x,p.y-55))continue;
 if(hit(b.x,b.y)&&!p.hits.has(b)){
 p.hits.add(b);b.hp--;shake=5;burst(b.x,b.y,gold,24);tone(230,.13,40);
 if(p.kind==='Down'){p.vy=-15;p.jump=0}
 if(!b.hp)continue
 }
 if(b.t==='TurretLaser'){
 if(!b.cool){b.cool=220;b.aim=Math.atan2(dy,dx)}
 if(b.cool>130){
 const a=b.aim,X=cos(a),Y=sin(a);let l=20;
 while(l<1100&&!blocks.some(q=>!q.cool&&overlapsShape(q,b.x+l*X,b.y+l*Y,1,1)))l+=8;
 b.beam=[b.x+l*X,b.y+l*Y];
 if(b.cool<166&&d<l&&dx*X+dy*Y>0&&abs(dx*Y-dy*X)<35)damage(b.x)
 }
 }else if(!b.cool){
 const s=(b.BulletSpeed||7)/max(d,1);
 shots.push({x:b.x,y:b.y,vx:dx*s,vy:dy*s,life:250,heal:b.BulletHeal});b.cool=b.AttackRestMax||135;tone(200,.06,70)
 }
 }
 shots=shots.filter(s=>{
 s.x+=s.vx;s.y+=s.vy;
 if(--s.life<0||blocks.some(b=>!b.cool&&!b.Thru&&overlapsShape(b,s.x,s.y,6,6)))return false;
 if(s.back){
 const b=foes.find(b=>b.hp>0&&hypot(b.x-s.x,b.y-s.y)<50);
 if(b){b.hp--;burst(s.x,s.y,gold);return false}
 }else{
 const d=hypot(s.x-p.x,s.y-p.y+55);
 if(hit(s.x,s.y)){burst(s.x,s.y,mint);if(s.heal)p.hp=min(5,p.hp+1);if(p.kind==='Down')p.vy=-15;return false}
 if(p.guard&&d<92&&(s.x-p.x)*p.face>=0){
 burst(s.x,s.y,mint);tone(960,.1,490);
 if(p.guard>12)return false;
 s.back=true;s.vx*=-1;s.vy*=-1
 }else if(d<42&&!p.inv){damage(s.x);return false}
 }
 return true
 })
}
// The side sensor is shorter than the collider. A foot brushing a corner
// still touches a wall, but does not engage the wall pose.
function updateWallSensor(){
 const touching=p.wall&&!p.ground;
 const sensor=touching&&blocks.some(b=>!b.cool&&!b.Thru&&!b.NoWall&&!b.slope&&b.t!=='Spring'&&
   near(b,p.x+29*p.wall,p.y-p.h/2,5,16));
 p.walling=!!sensor;
}
// Main evaluates body triggers first, then held combat inputs, then hit boxes.
function combatInput(before,u){
 if(!before.wall&&p.wall&&p.atk&&p.kind.startsWith('Side')){
   p.atk=0;p.rest=10
 }
 if(p.walling||p.ground?.Hill||p.rest||p.dash||p.smash){
   p.guard=0;return
 }
 if(u.attack&&!p.atk){
 p.atk=30;p.slide=0;p.kind=u.y<0?'Up':u.y>0&&!p.ground?'Down':'Side'+'ABCD'[p.combo];p.hits.clear();
 if(u.x)p.face=u.x;if(p.kind==='Up')p.vy=p.ground?-8:-2;tone(480,.09,90)
 }
 p.guard=u.guard&&!p.atk?p.guard+1:0;
}
function wallMotion(before,u){
 const touching=p.wall&&!p.ground,sensor=p.walling;
 if(!before.ground&&!before.wall&&p.wall&&before.vx!==0)p.climbing=true;
 else if(u.jump||(!before.hang&&p.hang))p.climbing=false;
 const clip=data.times[p.anim];
 const locked=clip?.Transit&&p.age+1<clip.Time.reduce((a,b)=>a+b,0);
 if(p.ground?.Hill)return u.x&&sign(p.vx)!==p.ground.Hill?'Run':'Hill';
 if(p.ground)return abs(p.vx)>.2?'Run':'Idle';
 if(p.hang)return 'Wall';
 if(p.coyote&&!p.jump&&!p.wall)return 'Run';
 if(sensor){
   if(!before.walling&&!before.ground){
     if(before.x!==p.x)return 'Climb';
     if(p.vy>0)return 'WallTransit';
     return /^(Defense|Attack)/.test(p.anim)?'JumpWall':p.anim;
   }
   if(locked)return p.anim;
   if(p.anim==='Climb')return 'ClimbTransit';
   if(p.vy<0&&!p.climbing)return p.anim==='Wall'?'WallTransit':'JumpWall';
   return p.anim==='Jump'?'WallTransit':'Wall';
 }
 if(touching&&before.walling)return 'WallTransit';
 if(locked&&(touching||(p.vy<0&&p.anim==='WallTransit')))return p.anim;
 return p.vy<0?'Jump':'Fall';
}
function tick(u){
 const before={x:p.x,vx:p.vx,wall:p.wall,walling:p.walling,ground:p.ground,hang:p.hang};
 if(!run&&(u.jump||u.x||u.y||u.held||u.dash||u.attack||u.guard))run=true;
 if(run)clock++;
 if(p.atk&&!--p.atk){
 if(u.attack&&p.kind.startsWith('Side'))p.combo=(p.combo+1)%4;
 else{p.rest=10;p.combo=0}
 }
 for(let k of ['inv','buffer','coyote','slide','dash','smash','rest','launch','ledgeLock'])if(p[k]>0)p[k]--;
 if(p.jump){p.jump-=u.held?.11:.7;if(p.jump<2){p.jump=0;p.vy=0}}
 p.still=p.ground&&!u.x&&!p.vx&&!p.guard&&!p.atk?p.still+1:0;
 p.charge=min(1000,p.charge+(p.still>=500?5:.5));
 if(p.charge>=1000&&p.hp<5&&p.hp>0){p.hp++;p.charge=0;burst(p.x,p.y-75,mint)}
 // Detach before the carrier moves, even if Jump was held before Down.
 if(p.ground?.Thru&&throughInput(u)){
   p.ground=null;p.coyote=p.buffer=0;p.used=1
 }
 machines();move(u);updateWallSensor();updateAdhesion(before,u);combatInput(before,u);revealPassages();combat();
 if(p.hp<=0||p.y>(mode?mode===1?10300:20500:1100)||p.x< (mode?-100:-490)||p.x> (mode?10300:7700)){respawn();return}
 const motion=wallMotion(before,u);
 const anim=p.smash?'Smash':p.dash?'Dash'+(p.dy<0?'Up':p.dy>0?'Down':'')+(p.dx?'Side':''):p.atk?'Attack'+p.kind:p.guard?(p.ground?'Defense':'DefenseAir'):p.slide?'Slide':p.still>=500?'Meditate':motion;
 p.skinFace=anim==='Hill'?p.ground.Hill:p.wall&&!p.ground&&(p.walling||p.hang||anim==='WallTransit')&&!p.dash&&!p.atk&&!p.guard?-p.wall:p.face;
 p.age=anim===p.anim?p.age+1:0;p.anim=anim;
 cam.x+=(p.x-650+clamp(p.vx*20,-200,200)-cam.x)*.063;
 cam.y+=(p.y-606+clamp(p.vy*7,-70,140)-cam.y)*.045;
 shake*=.85;
 fx=fx.filter(f=>{f.x+=f.vx;f.y+=f.vy;if(!f.ghost)f.vy+=.13;return --f.life>0})
}
const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function poly(col,...pts){c.fillStyle=col;c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()}
function line(x,y,X,Y,col,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function label(s,x,y,size,color=white,align='left',font='monospace'){
 c.font='bold '+size+'px '+font;c.fillStyle=color;c.textAlign=align;c.fillText(s,x,y)
}
function sky(time){
 let g=c.createLinearGradient(0,0,0,900);
 for(let [a,b] of [[0,'#141939'],[.33,'#654b84'],[.57,'#e47b87'],[.74,'#ffc789'],[1,'#403663']])g.addColorStop(a,b);
 rect(0,0,1600,900,g);
 for(let i=1;i<140;i++)circle((i*887.37)%1600,(i*i*13.7)%405,1+sin(i+time*.001), '#fff0cc95');
 const sun=1160-sin(cam.x*.0003)*130;
 g=c.createRadialGradient(sun,362,95,sun,362,340);g.addColorStop(0,'#ffb66c77');g.addColorStop(1,'#ff866000');rect(sun-350,0,700,720,g);
 circle(sun,362,116,'#ffe5aa');
 for(let i=0;i<20;i++){let x=(i*913+time*.007)%1900-160,y=260+i*15;poly('#ffbfac66',x-130,y,x+110,y-4,x+190,y+2,x,y+4)}
 for(let j=0;j<4;j++){
 const color=['#925179','#65416b','#352b55','#1d2041'][j];
 let scroll=cam.x*(.06+j*.08);
 for(let i=Math.floor(scroll/320)-2;i<scroll/320+8;i++){
 let x=i*320-scroll,y=405+j*110+sin(i*74+j*7)*89;
 poly(color,x-390,900,x-250,y+195,x-170,y+145,x-123,y+72,x-76,y+77,x,y,x+98,y+135,x+141,y+149,x+354,900);
 poly('#ffac9c26',x,y,x+98,y+135,x+141,y+149,x+245,y+380,x+69,y+182,x+24,y+134,x-10,y+98);
 if(j>1)for(let k=-6;k<8;k++){
 let X=x+k*22,Y=y+abs(k)*24,H=35+sin(k*87+i)*20;
 poly(color,X-15,Y+43,X,Y-H,X+15,Y+43)
 }
 }
 }
}
function sprite(x,y,n,age,face){
 const frames=data.sprites[n],spec=data.times[n];if(!frames)return;
 let index=0,durations=spec.Time,total=durations.reduce((a,b)=>a+b,0);
 if(spec.Loop)age%=total;
 while(index<frames.length-1&&age>=durations[index])age-=durations[index++];
 const f=frames[index];if(!f.img.naturalWidth)return;
 c.save();c.translate(x,y);c.scale(face,1);c.filter='brightness(1.55) sepia(.22)';c.drawImage(f.img,-f.x*f.img.width,-f.y*f.img.height);c.restore()
}
function stage(b){
 let {x,y,w,h,t}=b,l=x-w/2,r=x+w/2,a=y-h/2;
 if(abs(x-cam.x-800)>850+w/2||abs(y-cam.y-450)>650+h/2)return;
 if(t==='Brick'){
 let A=surfaceY(b,l),B=surfaceY(b,r),edge=b.ice?'#92eaff':b.Thru?mint:'#ffc38c';
 if(b.cool){line(l,A,r,B,'#ffffff44');return}
 drawShape(b,'#10142d');
 if(b.spans){
   line(l,A,r,B,edge,3);
   if(underside(b,l)!==underside(b,r))line(l,underside(b,l),r,underside(b,r),'#663953',3);
   return
 }
 line(l,A+7,r,B+7,'#663953',12);line(l,A,r,B,edge,4);
 if(!b.slope){
 c.save();c.beginPath();c.rect(l,a-10,w,h+10);c.clip();
 for(let i=l+8;i<r-12;i+=41){
 let depth=min(h-12,20+abs(sin(i))*58);
 poly('#222445',i,a+12,i+31,a+12,i+23,a+depth,i+9,a+depth+6);
 if(i+32<r)rect(i,a+3,32,3,'#f2876c')
 }
 for(let i=l+5;i<r;i+=13){let v=sin(i*114)*9;poly('#ffc08a',i,a,i+v,a-abs(v),i+6,a)}
 c.restore()
 }
 }else if(t==='Spring'){rect(l,a,w,h,ink);for(let i=l+5;i<r;i+=26)poly(mint,i,a+16,i+10,a,i+21,a+16,i+10,a+9)}
 else if(t==='Hazard')for(let i=l;i<r;i+=24)poly(red,i,y+h/2,i+12,a,i+24,y+h/2);
 else if(t==='Current'){c.save();c.translate(x,y);c.rotate(b.a);label('› › ›',0,0,32,mint,'center');c.restore()}
 else if(t==='Flag'){
 const col=x<=spawn[0]?mint:gold;line(x,y,x,y-150,col,4);poly(col,x,y-146,x+83,y-138+sin(clock*.1)*6,x+58,y-120,x+79,y-98,x,y-106);circle(x,y-151,6,white)
 }else if(t==='Goal'){for(let i of [-1,1])rect(x+i*75,y-210,12,210,mint);rect(x-117,y-220,234,16,white);label('FINISH',x,y-112,27,white,'center')}
 else if(t==='Pod'&&!b.cool){circle(x,y,30,'#55ffca44');circle(x,y,21,mint);rect(x-11,y-3,22,6,ink);rect(x-3,y-11,6,22,ink)}
 else if(t.startsWith('Turret')&&b.hp>0){
 if(b.beam)line(x,y,...b.beam,b.cool<166?red:'#ffdfad88',b.cool<166?12:2);
 circle(x,y,44,ink);circle(x,y,34,'#75385a');circle(x,y,24,ink);circle(x+sign(p.x-x)*10,y,12,red);
 for(let i=0;i<b.hp;i++)rect(x-b.hp*9+i*18,y-58,14,4,red)
 }
}
function draw(time){
 sky(time);c.save();c.translate(Math.round(-cam.x+shake*sin(time)),Math.round(-cam.y+shake*cos(time)));
 for(const b of world)if(b.t==='Blank')drawShape(b,'#10142d');
 for(const b of world)if(b.t==='Brick'||b.t==='Spring'||b.t==='Hazard'||b.t==='Current')stage(b);
 // Covers sit above terrain and below actors. They never enter the solid list.
 for(const b of world)if(b.t==='Fake'){
   c.globalAlpha=b.opacity/100;drawShape(b,'#10142d');c.globalAlpha=1
 }
 for(const b of world)if(!['Brick','Spring','Hazard','Current','Fake','Blank'].includes(b.t))stage(b);
 for(let s of shots){circle(s.x,s.y,20,'#ff747744');circle(s.x,s.y,12,s.back||s.heal?mint:red);circle(s.x,s.y,5,white)}
 for(let f of fx){c.globalAlpha=min(1,f.life/21);if(f.ghost)sprite(f.x,f.y,f.ghost,0,f.face);else rect(f.x,f.y,5,5,f.color)}
 c.globalAlpha=p.inv&&p.inv%10<4?.5:1;sprite(p.x,p.y,p.anim,p.age,p.skinFace||p.face);c.globalAlpha=1;
 if(p.guard||p.atk>16){
 let angle=p.guard?0:p.kind==='Down'?PI/2:p.kind==='Up'?-PI/2:0;
 c.save();c.translate(p.x,p.y-56);c.scale(p.face,1);c.beginPath();c.arc(0,0,p.guard?75:127,angle-1,angle+1);c.strokeStyle=p.guard?mint:white;c.lineWidth=5;c.stroke();c.restore()
 }
 if(debug){c.strokeStyle=mint;c.strokeRect(p.x-24,p.y-p.h,48,p.h)}
 c.restore();
 for(let i=0;i<48;i++)circle((i*719+time*.026)%1600,900-(i*433+time*.045)%900,1+i%3,'#ffda9788');
 for(let i=0;i<5;i++){
 let x=55+i*38;poly(i<p.hp?gold:'#ffffff42',x,57,x+14,39,x+28,57,x+14,75)
 }
 rect(55,87,180,4,'#ffffff33');rect(55,87,p.charge*.18,4,mint);
 label(['01   EMBER PASS','02   FEATURES','03   DESIGN'][mode],800,62,23,white,'center');
 label((clock/100).toFixed(2)+' s',1540,64,27,white,'right');
 if(!mode){
 rect(595,82,410,3,'#ffffff44');rect(595,82,410*clamp((p.x-310)/7020,0,1),3,gold);
 if(!run){
 label('JUMPER',90,285,122,white,'left','sans-serif');label('E M B E R    P A S S',100,331,26,gold);
 label('Move right to start  →',100,393,23,white);
 }
 }
 label('A D   MOVE     SPACE   JUMP     SHIFT   DASH     K   ATTACK     L   GUARD     ESC   MENU',800,854,21,white,'center');
 if(debug)label([p.anim,p.x,p.y,p.vx,p.vy,p.jump,'WallGlue',p.glue].map(x=>typeof x==='number'?x.toFixed(1):x).join('   '),60,132,21,mint);
 if(paused||win){
 rect(0,0,1600,900,'#090d24df');label(win?'PASS CLEARED':'PAUSED',800,253,74,white,'center','sans-serif');
 const lines=win?['Time  '+(clock/100).toFixed(2)+' s      Best  '+(best/100).toFixed(2)+' s','ENTER   Run again']:['A / D   Move       W / S   Aim       SPACE   Jump','S + SPACE   Drop through / slide on solid ground     SHIFT   Dash','K   Attack     L   Guard / timed parry     R   Respawn','Stand still to meditate and recover health.','ESC   Resume    H   Slopes    P   Passages    F3   Diagnostics'];
 lines.forEach((s,i)=>label(s,800,360+i*60,25,white,'center'));
 label('1   Ember Pass       2   Features       3   Design',800,720,27,mint,'center')
 }
}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.code;if(['Space','F3','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))e.preventDefault();
 if(e.repeat)return;
 if(!ac&&window.AudioContext)ac=new AudioContext();
 if(/^Digit[123]$/.test(k))loadLevel(+k[5]-1);
 if(k==='KeyP'){
   const next=spawn[0]===5110?1:spawn[0]===4300?2:0;
   loadLevel(next?2:1);spawn=[[5110,9632],[4300,20096],[5783.5,19392]][next];respawn()
 }
 if(k==='KeyH'){
   const side=mode===1&&spawn[0]===9330?-1:1;
   loadLevel(1);spawn=[side===1?9330:8846,9536];respawn()
 }
 if(k==='Escape')paused=!paused;
 if(k==='KeyR'&&!win)respawn();
 if(k==='Enter'&&win)loadLevel(mode);
 if(k==='F3')debug=!debug;
 keys.add(k);pressed.add(k)
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();pressed.clear();if(run&&!win)paused=true});
function controls(){
 const pad=navigator.getGamepads?.()[0],btn=i=>!!pad?.buttons[i]?.pressed,axis=i=>abs(pad?.axes[i])>.35?sign(pad.axes[i]):0;
 const down=(...k)=>k.some(a=>keys.has(a)||pressed.has(a));
 const held=down('Space','Numpad5')||btn(0),dash=down('ShiftLeft','ShiftRight','Numpad6')||btn(1);
 const x=+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')||axis(0)||+btn(15)-btn(14);
 const y=+down('KeyS','ArrowDown')-down('KeyW','ArrowUp')||axis(1)||+btn(13)-btn(12);
 const u={x,y,held,down:y>0,jump:held&&!previous.held,dash:dash&&!previous.dash,attack:down('KeyK','Numpad7')||btn(5),guard:down('KeyL','Numpad9')||btn(4)};
 previous={held,dash};pressed.clear();return u
}
loadLevel(1);
let last=performance.now(),debt=0;
function frame(now){
 debt+=min(100,now-last);last=now;
 while(debt>=10){if(!paused&&!win)tick(controls());debt-=10}
 draw(now);requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
