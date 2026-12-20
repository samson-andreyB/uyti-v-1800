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
  // Отмечаем сами ловушки. Декорации и следы, которые едут вместе с ними, не звучат.
  function moving(kind,...objects){
    for(const object of objects)g.movers.push({kind,object});
  }

  const low=(a,b)=>zone(a,b) && grounded();
  // Расстояние между прямоугольником героя и гранями действующей ловушки.
  // Считаем только для визуального отклика, без изменения проверки удара.
  function skim(o,width,top,bottom=Infinity,x=o.x,body=p.crouch?59:107){
    g.graze(o,Math.max(Math.abs(p.x-x)-width,top-p.y,p.y-body-bottom),x);
  }
  const gateHit=o=>near(o,64) && p.y>o.y-88 && !p.crouch;
  const api={g,p,dt,add,shelf,door,start,zone,on,near,use,unlock,kill,say,burst,sound,height,card,pad,mat,flag,beam,floor,grounded,hide,reveal,low,gateHit,skim,moving};
  return [...window.part1(api),...window.part2(api),...window.part3(api)];
};
