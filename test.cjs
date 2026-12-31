const fs=require('node:fs'),assert=require('node:assert/strict')
const document={querySelector:()=>({getContext:()=>({})})},Image=class{},addEventListener=()=>{},requestAnimationFrame=()=>{};
eval(fs.readFileSync('data.js','utf8')+'\n'+fs.readFileSync('game.js','utf8')+'\n'+`
const idle={x:0,y:0};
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
