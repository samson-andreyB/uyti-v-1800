// Сценарий комнаты создаётся с нуля на каждой попытке.
// Проверки предметов срабатывают на опоре. Через тумбы можно прыгать снизу.
window.makeRooms = function ({g,p,dt,add,shelf,door,start,zone,on,near,use,unlock,kill,say,burst,sound,height}) {
  const card=(x,h=0,label='')=>add('card',x,h,label);
  const pad=(x,h=0,label='')=>add('pad',x,h,label);
  const mat=(x,w,label,h=0)=>add('mat',x,h,label,{w});
  const flag=(x,h,label)=>add('sign',x,h,label);
  const beam=(x,w,h=0)=>add('beam',x,h,'',{w});
  const floor=height(0);
  const grounded=()=>p.ground && p.y===floor;
  const hide=o=>{o.hidden=true;};
  const reveal=o=>{o.hidden=false;};

  const low=(a,b)=>zone(a,b) && grounded();
  const gateHit=o=>near(o,64) && p.y>o.y-88 && !p.crouch;
  const api={g,p,dt,add,shelf,door,start,zone,on,near,use,unlock,kill,say,burst,sound,height,card,pad,mat,flag,beam,floor,grounded,hide,reveal,low,gateHit};
  return [...window.part1(api),...window.part2(api),...window.part3(api)];
};
