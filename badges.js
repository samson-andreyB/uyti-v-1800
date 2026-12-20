// Эмалевые значки. Координаты рисунка и оправы заданы для размера 100.
window.drawBadge=(()=>{
  const enamel={
    ocean:['#65eaff','#3683ec','#3844a8'],
    sky:['#8cfff6','#13bed0','#2269b0'],
    leaf:['#c2ff76','#30e6a3','#078b84'],
    flame:['#ffbe53','#ff5752','#ae2358'],
    berry:['#ff9fc6','#f64a91','#882c96'],
    iris:['#d4b0ff','#9256ef','#4923a4'],
    night:['#8b8bff','#4848b5','#272368'],
    amber:['#fff88b','#ffaf33','#d84c2c'],
    silver:['#aaaec8','#858ba9','#606782']
  };
  const themes={
    door:'leaf',lobby:'amber',desks:'ocean',kitchen:'flame',boardroom:'sky',servers:'night',
    roof:'berry',stamp:'iris',home:'leaf',bolt:'ocean',trophy:'iris',jump:'sky',
    skull:'flame',search:'amber',basket:'leaf',crown:'berry',gamepad:'iris',duck:'ocean',
    infinity:'night',cup:'berry',replay:'ocean',chat:'sky',alarm:'iris',shield:'leaf',
    boss:'flame',paw:'iris',fish:'sky',yarn:'berry',claws:'flame',king:'night',
    egg:'iris',secret:'iris'
  };
  // Силуэт оправы виден даже на неоткрытых наградах.
  const department=new Set(['lobby','desks','kitchen','boardroom','servers','roof']);
  const feline=new Set(['boss','paw','fish','yarn','claws','king']);
  const frames={
    coin:'M0 -46A46 46 0 1 1 0 46A46 46 0 1 1 0 -46Z',
    office:'M-19 -44H19L44 -19V19L19 44H-19L-44 19V-19Z',
    cat:'M-41 -11L-44 -44Q-44 -48 -39 -46L-20 -39Q0 -49 20 -39L39 -46Q44 -48 44 -44L41 -11L47 -4L43 2L47 10L40 13Q31 44 0 45Q-31 44 -40 13L-47 10L-43 2L-47 -4Z',
    egg:'M0 -48C23 -48 44 -16 44 7C44 34 24 46 0 46C-24 46 -44 34 -44 7C-44 -16 -23 -48 0 -48Z',
    secret:'M0 -47L29 -38L46 -14V14L29 37L0 47L-29 37L-46 14V-14L-29 -38Z'
  };
  return function drawBadge(c,h,icon,x,y,size,unlocked=true){
    const {local,box,oval,line,shape,shine,gradient,ink}=h;
    const secret=icon==='secret',muted=!unlocked&&!secret;
    const style=secret?'secret':feline.has(icon)?'cat':department.has(icon)?'office':icon==='egg'?'egg':'coin';
    const [light,mid,deep]=enamel[muted?'silver':themes[icon]||'iris'];
    const white=muted?'#dee1ee':h.white,cream=muted?'#c3c9df':'#fff59d';
    const gold=muted?'#b4bad3':h.gold,orange=muted?'#8189aa':'#f58721';
    const red=muted?'#7d86ac':h.coral,wine=muted?'#555c7b':'#b62147';
    const ice=muted?'#cbd2e4':'#84efff',blue=muted?'#667091':h.blue;
    const green=muted?'#abb4cf':h.mint,steel=muted?'#919bb8':'#959dea';
    const dark=muted?'#434b68':'#39386e';
    const glint=muted?'#ffffff82':white;
    function setting(){
      const frame=frames[style];
      const edge=secret?'#5d449b':muted?'#585f82':'#a53b28';
      const rim=secret?['#ffffff','#7779de','#d1d1ff']:[cream,orange,gold];
      local(0,2,0,()=>shape(frame,edge,3.8));
      shape(frame,gradient(-45,90,...rim),3.7);
      // Отражения на фасках. Для маленьких значков оставляем только крупные блики.
      if(style==='cat'){
        for(const s of [-1,1])local(0,0,0,()=>{
          c.scale(s,1);
          shape('M24 -36L40 -42L38 -22Z',wine,2);
          shape('M30 -36L38 -39L37 -32Z',muted?cream:'#ff9393');
        });
      }else if(style==='office'){
        shape('M-42 -18L-18 -42H18L-4 -24Z M22 36L41 6V18L18 42H-2Z',glint);
        for(const s of [-1,1])oval(s*30,-30,2.4,2.4,edge);
      }else if(secret){
        shape('M0 -45L29 -36L3 -28L-26 -34Z M-44 -14L-33 -23L-41 13Z M14 29L44 14L27 36Z',glint);
      }else{
        shape('M-41 -10Q-31 -41 -4 -43L-11 -37Q-30 -30 -38 -14Z',glint);
        shape('M17 38L24 31L38 19Q31 33 17 38Z',cream);
      }
      if(style==='coin'&&size>=68)for(let j=0;j<20;j++)local(0,0,j*Math.PI/10,()=>{
        line(edge,2,-1,-43,-1,-41);
        line(glint,1.7,1,-43,1,-41);
      });
      oval(0,0,38.5,38.5,gradient(-38,76,deep,light,mid),3.4);
      oval(0,0,35.8,35.8,gradient(-36,72,secret?'#49418a':light,secret?'#1f1544':deep,secret?'#6c4ac9':mid));
      shape('M-34 -8Q-28 -31 -7 -35Q7 -38 21 -28Q-11 -28 -34 -8Z',muted?'#ffffff32':'#ffffff65');
      shape('M-34 7L5 -34L17 -30L-30 17Z M-26 22L20 -28L25 -23L-22 26Z','#ffffff21');
      shape('M-33 11Q-2 42 32 12Q18 36 0 36Q-24 35 -33 11Z','#1d0d4c40');
      if(size>=68&&!muted){
        for(let i=0;i<4;i++)for(let j=0;j<4-i;j++)
          oval(21+j*4-i*2,4+i*4,1.4-i*.19,1.4-i*.19,'#ffffff47');
      }
      if(secret){
        shine(-25,7,6,ice);shine(22,16,6.6,white);shine(28,-11,4,cream);
      }
    }

    function finish(){
      if(unlocked){
        if(style==='cat')shine(-24,-34,8,white);
        else shine(-30,-31,10,white);
        shine(31,28,6,cream);
        if(icon==='king'||icon==='crown'||icon==='trophy'){
          for(const s of [-1,1])local(0,0,0,()=>{
            c.scale(s,1);
            shape('M12 37Q16 28 24 25L22 30Q24 21 32 18Q34 34 12 37Z',cream,2.2);
          });
        }
      }else if(muted){
        local(32,31,0,()=>{
          oval(0,0,14,14,'#525c80',3,ink);
          box(-4,-9,8,12,4,null,3,white);
          box(-7,-3,14,10,3,white);
          oval(0,2,1.9,2.4,dark);
        });
      }
    }
    function jewel(){
      shape('M-28 -12L-11 -5L0 -23L11 -5L28 -12L21 16H-21Z',
        gradient(-20,36,cream,orange,gold),4);
      shape('M-22 -6L-16 0L-14 7H-18Z M0 -17L4 -9L-4 -5Z',white);
      box(-22,10,44,9,3,gold,3.5);
      line(cream,2.2,-17,13,16,13);
      shape('M0 -7L7 1L0 9L-7 1Z',red,2.6);
      shape('M0 0L4 1L0 6Z',wine);
      oval(-1,0,1.8,2,white);
      for(const [a,b] of [[-28,-12],[0,-23],[28,-12]])oval(a,b,3.8,3.8,cream,2.5);
    }
    function print(fill=white){
      shape('M-15 16C-22 8 -11 -7 -1 -7C9 -8 19 6 16 15C13 24 6 18 0 18C-6 18 -10 23 -15 16Z',fill,3.6);
      for(const dir of [-1,1]){
        local(dir*19,-6,dir*.41,()=>oval(0,0,5.7,8,fill,3.2));
        local(dir*7.2,-17,dir*.14,()=>oval(0,0,6,9,fill,3.2));
      }
      if(icon==='paw'){
        shape('M-11 12Q-11 6 -4 1M-19 -9L-18 -6M-7 -21V-17M8 -21V-17M20 -9L19 -6',null,2.8,white);
      }
    }
    function boss(){
      shape('M-25 -5L-26 -24L-10 -15Q0 -18 10 -15L26 -24L25 -5L31 -6L27 3L31 5L25 8Q20 21 0 21Q-20 21 -25 8L-31 5L-27 3L-31 -6Z',
        gradient(-22,43,cream,orange,gold),3.7);
      shape('M-22 -17L-15 -13L-22 -9Z M22 -17L15 -13L22 -9Z',red);
      shape('M-7 -14L-4 -8L-3 -14L0 -6L3 -14L5 -8L7 -14Z',orange);
      oval(0,12,16,8,cream);
      for(const dir of [-1,1])local(0,0,0,()=>{
        c.scale(dir,1);
        oval(10,0,8,6,white,2.6);
        oval(8,1,2.5,4.7,ink);
        shape('M2 -3L21 -10L17 -5L3 0Z',ink,2);
        line(ink,2.3,19,6,29,3);line(ink,2.3,18,9,29,11);
      });
      shape('M-4 5L4 5L0 9Z',ink,1.5);
      shape('M-11 9Q0 14 11 9Q0 24 -11 9Z',white,2.2);
      shape('M-6 10L-5 14L-3 11M6 10L5 14L3 11',ink);
      shape('M-11 18L0 21L11 18L11 27L0 24L-11 27Z',red,2.8);
      oval(0,22,3.2,3.2,red,1.8);
    }
    function symbol(){
      switch(icon){
        case 'door':
          box(-24,-24,36,49,3,cream,4);
          box(-18,-18,24,43,1,dark,3);
          shape('M-18 -18L-5 -13V19L-18 25Z',gradient(-15,37,gold,wine,orange),3);
          line(cream,2,-14,-12,-14,17);
          oval(-10,4,2.4,2.4,white);
          shape('M-4 -6H12V-15L30 0L12 15V6H-4Z',white,3.8);
          break;
        case 'lobby':
          local(0,3,-.17,()=>{
            box(-27,-19,54,38,5,white,4);
            box(-25,-17,50,9,[3,3,0,0],blue);
            box(-6,-28,12,15,3,red,3);
            shape('M-18 -5L-14 -3Q-12 -5 -10 -3L-6 -5V1Q-6 5 -12 5Q-18 5 -18 1Z',dark);
            shape('M-21 13Q-20 5 -12 5Q-4 5 -3 13Z',dark);
            line(ink,3.6,3,-1,18,-1);line(steel,3.6,3,7,13,7);
          });
          break;
        case 'desks':
          shape('M-7 7H7L10 21H-10Z',steel,3.8);
          box(-17,19,34,6,2,white,3.2);
          box(-28,-22,56,37,5,white,4);
          box(-22,-16,44,24,2,gradient(-16,24,blue,ice),3);
          shape('M-19 6L-5 -14H2L-12 6Z M-8 6L6 -14H10L-4 6Z','#ffffff88');
          shape('M4 -12L19 -2L13 -1L15 5L10 6L8 0L4 3Z',white,2.2);
          line(ink,2.5,17,11,20,11);
          break;
        case 'kitchen':
          shape('M13 -7Q35 -10 25 6Q22 11 11 10',null,10);
          shape('M13 -7Q35 -10 25 6Q22 11 11 10',null,4,white);
          shape('M-24 -9H16Q16 19 -4 19Q-23 19 -24 -9Z',white,4);
          oval(-4,-9,20,5,ink,3);oval(-4,-8,16,2.8,orange);
          shape('M-16 1Q-14 11 -6 13',null,3,steel);
          shape('M-5 10Q-16 1 -8 -2Q-5 -3 -4 0Q0 -5 3 -1Q6 2 -5 10Z',red);
          shape('M-25 19H22L15 25H-17Z',cream,3.5);
          shape('M-9 -18Q-14 -22 -8 -29 M3 -18Q-1 -22 5 -27',null,4,white);
          break;
        case 'boardroom':
          box(-24,4,12,17,2,white,3);
          box(-6,-3,12,24,2,cream,3);
          box(12,-10,12,31,2,gradient(-8,26,gold,orange),3);
          line(white,2,16,-4,16,13);
          line(ink,4,-28,22,28,22);
          shape('M-28 -10L-12 -22L0 -15L11 -24L7 -29L26 -29L22 -11L17 -16L1 -4L-12 -11L-22 -3Z',red,3.3);
          break;
        case 'servers':
          for(let i=-1;i<=1;i++)local(0,17*i,0,()=>{
            box(-24,-8,48,16,3,steel,3.6);
            line(white,2.5,-19,-5,18,-5);
            for(let j=0;j<3;j++)line(ink,3,-17+5*j,-1,-17+5*j,3);
            oval(14,1,3.7,3.7,i===0?gold:green,2);
          });
          break;
        case 'roof':
          oval(0,-6,20,20,gradient(-26,38,white,orange,gold),3.6);
          line(red,3.8,-19,-1,19,-1);line(red,3.8,-17,6,17,6);
          shape('M-30 6H-24V-6H-14V14H-6V6H6V14H13V-2H21V-13H27V13L15 24H-17L-30 13Z',dark,3.4);
          line(ink,3,-20,-6,-20,-14);
          shape('M-9 -16Q-5 -19 -2 -15Q2 -21 7 -20',null,2.5,dark);
          for(const a of [-20,-2,18])box(a,10,4,5,1,cream);
          break;
        case 'stamp':
          local(0,-2,.19,()=>{
            shape('M-9 10Q-3 -1 -10 -10C-22 -32 22 -32 10 -10Q3 0 9 10Z',gradient(-26,33,red,wine),4);
            shape('M-6 -15Q-7 -19 -2 -20',null,3.4,cream);
            box(-22,6,44,13,4,gradient(6,13,gold,wine,orange),3.8);
            line(gold,3,-17,10,15,10);
            box(-19,18,38,5,1,ink,2);
          });
          line(red,4.5,-25,24,14,24);
          break;
        case 'home':
          box(-19,-8,38,33,2,cream,3.5);
          box(9,-21,9,16,1,orange,3.5);
          shape('M-29 -4L0 -26L29 -4L23 3L0 -14L-23 3Z',red,4);
          box(-7,6,14,19,2,blue,3.5);
          oval(2,15,1.9,1.9,white);
          oval(0,-2,3.8,3.8,ice,2.5);
          for(const s of [-1,1])box(s*13-2.5,7,5,8,1,gold,2);
          break;
        case 'bolt':
          shape('M-4 -28H22L5 -6H23L-16 30L-8 6H-24Z',gradient(-28,56,cream,orange,gold),4.5);
          shape('M-2 -24H12L-2 -11L-12 0H-16Z',white);
          shine(22,-12,6,cream);shine(-20,17,5,white);
          break;
        case 'trophy':
          shape('M-12 -17H-29Q-29 1 -11 3M12 -17H29Q29 1 11 3',null,9);
          shape('M-12 -17H-29Q-29 1 -11 3M12 -17H29Q29 1 11 3',null,3.6,gold);
          box(-5,5,10,17,2,orange,3.2);
          shape('M-18 -22Q-18 10 0 10Q18 10 18 -22Z',gradient(-23,33,cream,orange,gold),4);
          box(-21,-25,42,7,3,gold,3.5);line(white,2,-16,-22,6,-22);
          shape('M0 -15L3 -10L9 -10L5 -5L6 1L0 -2L-6 1L-5 -5L-9 -10L-3 -10Z',ink);
          shape('M-13 -14Q-13 -5 -9 0',null,2.5,white);
          box(-16,18,32,8,2,gold,3.6);
          break;
        case 'jump':
          local(0,1,-.38,()=>{
            shape('M-25 -1L-20 -21Q-15 -11 -8 -13L0 -20L11 -5L26 1Q33 16 12 16H-25Z',gradient(-16,32,red,wine,red),4);
            shape('M-24 5Q1 14 25 3L28 10Q23 19 3 18L-25 15Z',white,3.5);
            line(white,3,-6,-9,1,-13);line(white,3,-1,-4,5,-8);
            shape('M-21 -4L-12 -2L-9 3L-21 0Z',gold);
          });
          line(white,3.5,-29,-14,-19,-17);line(white,3.5,-28,-5,-23,-7);
          break;
        case 'skull':
          local(0,1,-.14,()=>h.skull(0,0,white),1.31);
          shape('M0 -23L-4 -14L2 -15L0 -9',null,2.5);
          shine(12,-3,6,red);
          break;
        case 'search':
          line(ink,14,4,4,20,21);line(red,7,5,5,20,21);
          oval(-6,-7,19,19,white,4);
          oval(-6,-7,14,14,gradient(-21,28,blue,ice),2.8);
          local(-5,-6,.21,()=>print(cream),.37);
          shape('M-17 -10Q-16 -15 -10 -18',null,2.8,white);
          break;
        case 'basket':
          shape('M-20 7C-20 -35 20 -35 20 7',null,8);
          shape('M-20 7C-20 -35 20 -35 20 7',null,3,gold);
          for(let j=-1;j<=1;j++)local(j*15,j?-5:-10,j*.32,()=>{
            oval(0,0,9,13,[red,ice,white][j+1],2.7);
            line(j?cream:blue,3.5,-6,-2,6,-2);
          });
          shape('M-25 6H25L18 23H-18Z',orange,3.5);
          for(let a=-12;a<=12;a+=8)line(cream,3,a,9,a*.77,19);
          box(-28,1,56,8,3,gold,3.5);
          break;
        case 'crown':
          local(0,2,-.11,jewel);
          break;
        case 'gamepad':
          shape('M-26 -9Q-22 -22 -8 -16L8 -16Q22 -22 26 -9L30 12Q30 27 19 21L10 12H-10L-19 21Q-30 27 -30 12Z',gradient(-16,38,white,steel,white),4);
          line(ink,5.5,-21,-3,-9,-3);line(ink,5.5,-15,-9,-15,3);
          oval(11,0,4.5,4.5,blue,2.7);oval(19,-7,4.5,4.5,red,2.7);
          line(dark,3,-2,5,2,5);
          line(orange,2.1,-3,-9,3,-9);
          break;
        case 'duck':
          shape('M-27 0L-12 5Q-1 -2 0 -7C-8 -28 26 -31 22 -7Q21 -1 16 2C29 20 7 28 -12 21Q-23 19 -27 0Z',gradient(-24,48,cream,orange,gold),4);
          shape('M17 -9L30 -8Q28 0 17 -2Z',red,3);
          oval(12,-13,3.8,4,ink);oval(11,-14,1,1,white);
          shape('M-15 8Q0 0 7 10Q0 24 -15 8Z',gold,2.6);
          shape('M-10 9L-4 10M5 -15Q5 -18 8 -19',null,2.5,white);
          oval(-22,-9,3.8,3.8,ice,1.8);
          oval(-14,-18,2.8,2.8,white,1.8);
          break;
        case 'infinity':{
          const loop='M0 0C-30 -44 -36 32 -9 11L9 -11C36 -32 30 44 0 0Z';
          shape(loop,null,16);
          shape(loop,null,9,ice);
          shape('M-23 0Q-22 -15 -10 -10 M23 0Q22 15 10 10',null,3,white);
          line(ink,14,-4,-5,5,6);line(ice,9,-7,-8,7,8);
          shine(19,-13,8,white);
          break;
        }
        case 'cup':
          shape('M-20 -14H20L14 25H-14Z',gradient(-14,38,green,blue),4);
          box(-23,-21,46,9,3,dark,3.4);
          box(-18,-26,36,7,2,white,3);
          local(0,5,0,()=>h.skull(0,0,white),.61);
          break;
        case 'replay':{
          const rewind='M-11 22A24 24 0 1 0 -24 -2L-30 -8M-24 -2L-17 -10';
          shape(rewind,null,11);
          shape(rewind,null,5,white);
          shape('M-7 -12L14 0L-7 12Z',gold,3.6);
          break;
        }
        case 'chat':
          shape('M-27 -12Q-27 -22 -17 -22H17Q27 -22 27 -12V7Q27 17 17 17H-2L-18 27L-16 17Q-27 17 -27 7Z',white,4);
          local(0,-1,0,()=>print(orange),.63);
          break;
        case 'alarm':
          local(0,1,-.21,()=>{
            for(const dir of [-1,1])local(0,0,0,()=>{
              c.scale(dir,1);
              line(ink,6,12,17,17,23);
              shape('M5 -21Q18 -35 28 -11Z',red,3.5);
            });
            oval(0,2,22,22,red,3.6);
            oval(0,2,17,17,white,2.7);
            for(const x of [-12,12])oval(x,2,1.7,1.7,dark);
            line(ink,3.8,0,-10,0,2,0,10);
            line(red,2.4,0,2,9,-7);oval(0,2,3.2,3.2,red,1.6);
          });
          break;
        case 'shield':
          shape('M0 -28Q12 -19 25 -19Q25 16 0 29Q-25 16 -25 -19Q-12 -19 0 -28Z',gradient(-28,56,white,steel,ice),4);
          shape('M0 -20L18 -13Q18 8 0 21Q-18 8 -18 -13Z',blue,3);
          shape('M0 -18L16 -11Q16 5 0 18Z',dark);
          line(white,5.7,-10,-2,-3,5,10,-8);
          break;
        case 'boss':
          local(0,-1,-.12,boss);
          break;
        case 'paw':
          local(0,2,-.23,()=>print(gradient(-24,43,cream,orange,gold)),1.1);
          break;
        case 'fish':
          local(0,1,-.24,()=>{
            shape('M-10 -7L-6 -19Q5 -20 11 -10L7 11Q-1 22 -10 17Z',blue,3.3);
            shape('M-16 -3Q9 -30 29 0Q10 30 -16 3L-29 12L-26 0L-29 -12Z',gradient(-15,30,ice,blue),4);
            shape('M9 -12Q0 0 9 12Q22 12 29 0Q20 -12 9 -12Z',white,3);
            oval(15,-2,4,4,ink);oval(14,-3,1.3,1.3,white);
            shape('M-6 -5Q-1 -2 -6 1M-1 0Q4 3 -1 6',null,2.6,dark);
            oval(24,-14,3,3,ice,1.8);
            oval(16,-23,4,4,white,1.7);
          });
          break;
        case 'yarn':
          shape('M4 13Q17 28 26 15',null,9);
          shape('M4 13Q17 28 26 15',null,4,cream);
          local(-3,-2,-.14,()=>{
            oval(0,0,23,23,gradient(-23,46,cream,orange,gold),4);
            shape('M-22 -6Q-5 -9 7 21M-17 -15Q4 -8 13 18M-21 2Q-8 -1 -1 22M-18 11Q-13 9 -9 20M-9 -20Q9 -9 18 -11M0 -22Q13 -16 16 -17M3 -9Q18 -3 22 -5M8 -2Q15 3 21 3M13 8L19 9',null,2.8,dark);
          });
          break;
        case 'claws':
          local(0,0,.49,()=>{
            for(let i=-1;i<=1;i++)local(i*15,0,-.08*i,()=>{
              shape('M5 -24Q-1 3 0 25Q-13 2 5 -24Z',ink,3);
              shape('M5 -24Q8 9 0 25Q-6 -1 5 -24Z',white,2.6);
              shape('M3 -12L1 14L5 1Z',ice);
            },i?.82:1.24);
          });
          break;
        case 'king':
          local(0,8,0,boss,.88);
          local(-1,-18,-.15,jewel,.59);
          break;
        case 'egg':
          local(0,0,.12,()=>{
            shape('M-20 -7L-21 -25L-12 -19Q0 -31 12 -19L21 -25L20 -7C31 42 -31 42 -20 -7Z',gradient(-25,54,cream,orange,gold),4);
            shape('M-18 -19L-13 -16L-17 -12M18 -19L13 -16L17 -12',red);
            local(0,-2,0,print,.61);
            oval(-13,6,2.4,2.4,red);oval(13,6,2.4,2.4,red);
            shape('M-19 11L-10 17L0 12L10 17L19 11',null,4,wine);
          });
          break;
        default:
          shape('M-18 -9C-18 -33 19 -32 19 -11Q19 -1 7 5L6 10H-6Q-9 0 1 -5C11 -10 1 -19 -4 -12L-6 -6Z',
            gradient(-25,38,white,ice,white),3.8);
          shape('M0 13L8 21L0 29L-8 21Z',cream,3.6);
      }
    }
    local(x,y,0,()=>{
      c.lineJoin=c.lineCap='round';
      setting();
      local(0,-1,0,symbol,icon==='boardroom'||icon==='bolt' ? .91 : 1);
      finish();
    },size/100);
  };
})();
