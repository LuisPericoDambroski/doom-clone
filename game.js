const canvas = document.getElementById("game")
const ctx = canvas.getContext("2d")

canvas.width = window.innerWidth
canvas.height = window.innerHeight

const W = canvas.width
const H = canvas.height

const FOV = Math.PI/3
const RAYS = 350
const MAX_DEPTH = 20
const SPEED = 0.06

let ammo = 20
let lives = 3
let gameOver = false
let gunRecoil = 0

const enemySprite = new Image()
enemySprite.src = "mike.jpg"

const map = [
[1,1,1,1,1,1,1,1,1],
[1,0,0,0,0,0,0,0,1],
[1,0,1,0,1,0,1,0,1],
[1,0,1,0,0,0,1,0,1],
[1,0,0,0,1,0,0,0,1],
[1,0,1,0,0,0,1,0,1],
[1,0,0,0,1,0,0,0,1],
[1,0,0,0,0,0,0,0,1],
[1,1,1,1,1,1,1,1,1]
]

let player = {
x:1,
y:1,
angle:0
}

let enemies = []
let ammoItems = [{x:6,y:2,active:true}]
let keys = {}

document.addEventListener("keydown",e=>{
keys[e.key.toLowerCase()] = true
})

document.addEventListener("keyup",e=>{
keys[e.key.toLowerCase()] = false
})

document.addEventListener("click",shoot)

function move(){

if(gameOver) return

let nx = player.x
let ny = player.y

if(keys["w"]){
nx += Math.cos(player.angle)*SPEED
ny += Math.sin(player.angle)*SPEED
}

if(keys["s"]){
nx -= Math.cos(player.angle)*SPEED
ny -= Math.sin(player.angle)*SPEED
}

if(map[Math.floor(ny)][Math.floor(nx)] === 0){
player.x = nx
player.y = ny
}

if(keys["a"]) player.angle -= 0.05
if(keys["d"]) player.angle += 0.05

}

function castRay(angle){

for(let d=0; d<MAX_DEPTH; d+=0.02){

let x = player.x + Math.cos(angle)*d
let y = player.y + Math.sin(angle)*d

if(map[Math.floor(y)][Math.floor(x)] === 1){
return d
}

}

return MAX_DEPTH

}

function drawWalls(){

for(let i=0;i<RAYS;i++){

let rayAngle = player.angle - FOV/2 + FOV*(i/RAYS)

let depth = castRay(rayAngle)

depth *= Math.cos(rayAngle-player.angle)

let height = H/depth

let shade = 255-depth*20
if(shade<0) shade=0

ctx.fillStyle = `rgb(${shade},${shade},${shade})`

ctx.fillRect(
i*(W/RAYS),
H/2-height/2,
W/RAYS+1,
height
)

}

}

function drawEnemies(){

enemies.forEach(e=>{

if(!e.alive) return

let dx = e.x-player.x
let dy = e.y-player.y

let dist = Math.sqrt(dx*dx+dy*dy)

let angle = Math.atan2(dy,dx)-player.angle

if(angle<-Math.PI) angle+=Math.PI*2
if(angle>Math.PI) angle-=Math.PI*2

if(Math.abs(angle)<FOV/2){

let size = H/dist

let x = (angle/(FOV/2))*(W/2)+W/2

ctx.drawImage(
enemySprite,
x-size/2,
H/2-size/2,
size,
size
)

}

})

}

function enemyAI(){

enemies.forEach(e=>{

if(!e.alive) return

let dx = player.x-e.x
let dy = player.y-e.y

let dist = Math.sqrt(dx*dx+dy*dy)

if(dist < 6){

let nx = e.x + dx*0.01
let ny = e.y + dy*0.01

if(map[Math.floor(ny)][Math.floor(nx)] === 0){
e.x = nx
e.y = ny
}

}

if(dist < 0.7){

lives--
e.alive=false

if(lives<=0){
gameOver=true
}

}

})

}

function shoot(){

if(gameOver) return
if(ammo<=0) return

ammo--
gunRecoil = 6

enemies.forEach(e=>{

if(!e.alive) return

let dx=e.x-player.x
let dy=e.y-player.y

let dist=Math.sqrt(dx*dx+dy*dy)

let angle=Math.atan2(dy,dx)-player.angle

if(Math.abs(angle)<0.1 && dist<6){
e.alive=false
}

})

}

function spawnEnemies(){

if(gameOver) return

if(enemies.filter(e=>e.alive).length<5){

let x=Math.floor(Math.random()*7)+1
let y=Math.floor(Math.random()*7)+1

if(map[y][x]===0){
enemies.push({x,y,alive:true})
}

}

}

setInterval(spawnEnemies,2000)

function drawAmmoItems(){

ammoItems.forEach(item=>{

if(!item.active) return

let dx=item.x-player.x
let dy=item.y-player.y

let dist=Math.sqrt(dx*dx+dy*dy)

if(dist<0.7){

ammo=20
item.active=false

}

let angle=Math.atan2(dy,dx)-player.angle

if(Math.abs(angle)<FOV/2){

let size=H/dist

let x=(angle/(FOV/2))*(W/2)+W/2

ctx.fillStyle="yellow"

ctx.fillRect(
x-size/4,
H/2-size/4,
size/2,
size/2
)

}

})

}

function drawGun(){

let recoilOffset = gunRecoil

if(gunRecoil>0) gunRecoil--

ctx.fillStyle="gray"
ctx.fillRect(W/2-40,H-120+recoilOffset,80,100)

ctx.fillStyle="black"
ctx.fillRect(W/2-10,H-140+recoilOffset,20,40)

}

function drawMiniMap(){

let scale=10

for(let y=0;y<map.length;y++){
for(let x=0;x<map[0].length;x++){

if(map[y][x]===1) ctx.fillStyle="white"
else ctx.fillStyle="black"

ctx.fillRect(x*scale,y*scale,scale,scale)

}
}

ctx.fillStyle="green"
ctx.fillRect(player.x*scale,player.y*scale,scale,scale)

enemies.forEach(e=>{
if(e.alive){
ctx.fillStyle="red"
ctx.fillRect(e.x*scale,e.y*scale,scale,scale)
}
})

}

function drawHUD(){

ctx.fillStyle="white"
ctx.font="20px monospace"

ctx.fillText("VIDAS: "+lives,20,30)
ctx.fillText("MUNIÇÃO: "+ammo,20,60)

}

function drawGameOver(){

ctx.fillStyle="black"
ctx.fillRect(0,0,W,H)

ctx.fillStyle="red"
ctx.font="60px monospace"

ctx.fillText("VOCÊ MORREU",W/2-220,H/2)

}

function drawFloor(){

ctx.fillStyle="#222"
ctx.fillRect(0,H/2,W,H/2)

ctx.fillStyle="#444"
ctx.fillRect(0,0,W,H/2)

}

function gameLoop(){

move()

drawFloor()
drawWalls()
drawEnemies()
drawAmmoItems()
enemyAI()
drawGun()
drawMiniMap()
drawHUD()

if(gameOver){
drawGameOver()
return
}

requestAnimationFrame(gameLoop)

}

gameLoop()