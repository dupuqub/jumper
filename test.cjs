const fs=require('node:fs'),assert=require('node:assert/strict')
const document={querySelector:()=>({getContext:()=>({})})},Image=class{},addEventListener=()=>{},requestAnimationFrame=()=>{};
eval(fs.readFileSync('data.js','utf8')+'\n'+fs.readFileSync('game.js','utf8')+'\n'+`
const idle={x:0,y:0};
for(const side of [-1,1]){
 function setup(x,y,vx,vy){
   loadLevel(0);
   world=blocks=[{t:'Brick',x:side*150,y:500,w:100,h:1000}];
   foes=[];
   Object.assign(p,{x:x*side,y,vx:vx*side,vy,face:side,anim:vy<0?'Jump':'Fall'});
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
