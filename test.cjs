const fs=require('node:fs'),assert=require('node:assert/strict')
const document={querySelector:()=>({getContext:()=>({})})},Image=class{},addEventListener=()=>{},requestAnimationFrame=()=>{};
eval(fs.readFileSync('data.js','utf8')+'\n'+fs.readFileSync('game.js','utf8')+'\n'+`
const idle={x:0,y:0};
assert.equal(mode,1);
assert.deepEqual([p.x,p.y],[9168,9008]);
tick(idle);assert.equal(p.glue,0);
for(const side of [-1,1]){
 function setup(x,y,vx,vy){
   loadLevel(0);
   world=blocks=[{t:'Brick',x:side*150,y:500,w:100,h:1000}];
   foes=[];
   Object.assign(p,{x:x*side,y,vx:vx*side,vy,face:side,anim:vy<0?'Jump':'Fall'});
 }
 const away={x:-side,y:0};
 for(const height of [320,86]){
   setup(76,height,0,2);tick(idle);
   assert.equal(p.glue,13.1);
   for(let i=0;i<20;i++)tick(idle);
   assert.equal(p.glue,13.1);
   for(let i=0;i<9;i++)tick(away);
   assert.equal(p.wall,side);assert(p.glue>0&&p.glue<6);
   tick(idle);assert.equal(p.glue,13.1);
   tick({x:side,y:0});assert.equal(p.glue,13.1);
   tick(away);assert.equal(p.glue,13.1);
   for(let i=0;i<14;i++){tick(away);assert.equal(p.wall,side)}
   assert.equal(p.glue,0);
   tick(away);assert(!p.wall&&!p.hang);assert(p.vx*side<0);
 }
 setup(76,320,0,2);tick(idle);tick(away);tick({...away,jump:true,held:true});
 assert(!p.wall&&p.glue===0&&p.vx===-side*10);
 setup(76,320,0,2);tick(idle);tick({...away,dash:true});
 assert(!p.wall&&p.glue===0&&p.dash);
 setup(76,320,0,2);tick(idle);
 blocks.push({t:'Brick',x:0,y:380,w:200,h:100});
 for(let i=0;i<4;i++)tick(idle);
 assert(p.ground&&!p.glue);tick(away);assert(!p.wall);
 for(const key of ['attack','guard']){
   const input={...idle,[key]:true};
   setup(76,320,0,2);
   for(let i=0;i<15;i++){tick(input);assert(p.walling);assert(!p.guard&&!p.atk)}
   assert.equal(p.anim,'Wall');
   tick({...input,jump:true,held:true});assert(!p.walling);
   assert.equal(p.anim,key==='attack'?'AttackSideA':'DefenseAir');
   setup(76,86,0,2);tick(input);assert(p.hang&&!p.atk&&!p.guard);
   setup(76,20,0,2);tick(input);assert(p.wall&&!p.walling);assert(p.atk||p.guard);
   setup(76,320,0,0);
   blocks.push({t:'Brick',x:0,y:370,w:200,h:100});
   tick(input);assert(p.ground&&p.wall&&!p.walling);assert(p.atk||p.guard);
 }
 setup(60,320,10,0);
 tick({...idle,attack:true});assert(p.atk);
 tick({...idle,attack:true});assert(!p.atk&&p.rest===10&&!hit(p.x,p.y));
 tick({...idle,jump:true,held:true,guard:true});assert(!p.guard);
 setup(60,320,10,0);
 tick({...idle,guard:true});assert(p.guard);
 shots.push({x:side*85,y:265,vx:-side,vy:0,life:100});
 tick({...idle,guard:true});assert(!p.guard&&p.hp===4);
 for(const y of [-1,1]){
   setup(60,320,10,0);tick({...idle,y,attack:true});tick(idle);
   assert(p.walling&&p.atk&&p.kind===(y<0?'Up':'Down'));
 }
 setup(70,320,10,-6);
 const into={x:side,y:0,held:true};
 const sequence=[];
 for(let i=0;i<23;i++){
   tick(into);sequence.push(p.anim);
   assert.equal(p.skinFace,-side);
 }
 assert.deepEqual(sequence,[...Array(10).fill('Climb'),...Array(12).fill('ClimbTransit'),'Wall']);
 tick({...into,jump:true});assert.equal(p.anim,'Jump');assert.equal(p.skinFace,-side);
 setup(76,320,0,2);
 for(let i=0;i<10;i++){tick(idle);assert.equal(p.anim,'WallTransit')}
 tick(idle);assert.equal(p.anim,'Wall');
 setup(76,320,0,-6);tick(into);tick(into);assert.equal(p.anim,'JumpWall');
 setup(76,86,0,2);tick(idle);assert(p.hang);assert.equal(p.anim,'Wall');assert.equal(p.skinFace,-side);
 tick({...into,jump:true,y:-1});assert(!p.hang);assert(p.vy<0);
 for(let i=0;i<25;i++)tick(into);
 assert.equal(p.anim,'Jump');assert(p.x*side>76);
 setup(76,20,0,2);tick(idle);assert(!p.walling);assert.equal(p.anim,'Fall');
}
console.log('Both wall orientations passed');
for(const side of [-1,1]){
 loadLevel(1);
 const ramp=blocks.find(b=>b.Hill===side);
 spawn=[side===1?9330:8846,9536];respawn();tick(idle);
 for(let i=0;i<16;i++)tick({x:side,y:0});
 assert.equal(p.ground?.id,ramp.id);
 p.vx=0;
 for(let i=1;i<=20;i++){
   tick({...idle,attack:true,guard:true});
   assert.equal(p.vx,side*Math.min(i,10));
   assert.equal(p.h,60);assert.equal(p.anim,'Hill');assert.equal(p.skinFace,side);
   assert.equal(p.y,supportY(ramp,p.x));assert.equal(p.atk,0);
 }
 for(let i=0;i<20&&p.ground;i++)tick(idle);
 assert(!p.ground);assert.equal(p.vy,10);assert.equal(p.vx,10*side);
 respawn();tick(idle);
 for(let i=0;i<16;i++)tick({x:side,y:0});
 tick({...idle,jump:true,held:true});
 assert.equal(p.vx,side*10);assert.equal(p.vy,-7);assert.equal(p.anim,'Jump')
}
console.log('Both imported hill directions passed');
// The same held input must bypass consecutive ledges without a second press.
const drop={...idle,down:true,y:1,held:true};
function stack(){
 loadLevel(1);
 const brick=id=>world.find(b=>b.id===id);
 blocks=[brick(61),brick(58),brick(19)];
 world=blocks;foes=[];spawn=[6592,surfaceY(blocks[0],6592)];respawn();
 tick(idle);assert.equal(p.ground?.id,61)
}
for(const release of [null,{...idle,held:true},{...idle,down:true,y:1}]){
 stack();
 tick({...drop,jump:true});
 for(let i=0;i<60;i++){
   tick(i<10?drop:release||drop);
   if(!release)assert(!p.ground?.Thru)
 }
 assert.equal(p.ground?.id,release?58:19)
}
stack();blocks[0].travel=100;
tick(drop);assert.equal(p.x,6592);assert(!p.ground);
stack();p.ground=null;p.y-=100;p.vy=5;
for(let i=0;i<55;i++)tick(drop);
assert.equal(p.ground?.id,19);
stack();p.y+=100;p.ground=null;p.vy=-13;
for(let i=0;i<60;i++)tick(idle);
assert.equal(p.ground?.id,61);
console.log('Thru hold, release, carrier, upward crossing and solid floor passed');
// Check all three real passage entrances using the original layout IDs.
for(const [level,x,y,id,dir] of [[1,5110,9632,283,0],[2,4300,20096,183,1],[2,5783.5,19392,246,-1]]){
 loadLevel(level);spawn=[x,y];respawn();
 const cover=world.find(b=>b.id===id);
 assert(!blocks.includes(cover));
 for(let i=0;i<50;i++)tick(idle);
 assert.equal(cover.opacity,100);
 for(let i=0;i<80;i++){
   tick({x:dir,y:1,down:true,jump:i===0&&!dir});
   assert(world.filter(b=>b.t==='Fake'&&b!==cover).every(b=>b.opacity===100))
 }
 assert.equal(cover.opacity,20);
 assert(p.ground);
 respawn();tick(idle);
 assert.equal(cover.opacity,22);
 for(let i=0;i<39;i++)tick(idle);
 assert.equal(cover.opacity,100);
}
loadLevel(1);
const wall=id=>world.find(b=>b.id===id);
assert.equal(underside(wall(47),4864),9728);
assert.equal(underside(wall(47),4992),9664);
assert.equal(wall(290).w,576);
assert.equal(wall(291).w,576);
assert.equal(wall(291).h,288);
assert(blocked(4880,9690,4980,9690));
assert(!blocked(4960,9700,4990,9700));
spawn=[4930,9800];respawn();p.vy=-12;
tick(idle);assert.equal(p.vy,2);
loadLevel(2);
assert.equal(surfaceY(wall(110),4416),20096);
assert.equal(surfaceY(wall(110),4544),20032);
assert.equal(surfaceY(wall(246),5312),19040);
assert.equal(surfaceY(wall(246),5760),18872);
assert(!overlapsShape(wall(246),5000,18990,10,10));
assert(overlapsShape(wall(246),5700,18990,10,10));
console.log('Mesh bounds, ceiling, visibility and passage fades passed');
for(let level of [1,2,0]){
 loadLevel(level);for(let i=0;i<100;i++)tick(idle);
 console.log(level,p.x,p.y,p.ground?.t)
 assert(Number.isFinite(p.x+p.y));
}
assert(p.ground);
let apex=p.y;
for(let i=0;i<100;i++){tick({...idle,jump:i===0,held:true});apex=min(apex,p.y)}
assert(abs(700-apex-208.15)<.1);
assert(p.ground);
tick({...idle,dash:true});assert.equal(p.hp,4);
tick(idle);assert.equal(p.hp,5);
loadLevel(0);tick(idle);
const takeoffs=[560,1120,1620,2500,3170,3630,4430,5000,5800,6460];
let k=0,hold=0;
for(let i=0;i<1500&&!win;i++){
 let jump=!!p.ground&&p.x>=takeoffs[k];
 if(jump){k++;hold=31}
 tick({x:1,y:0,held:hold-->0,jump,dash:i===450,attack:i<400||i>470});
 
}
assert(win);console.log("Course cleared",clock)
`)
