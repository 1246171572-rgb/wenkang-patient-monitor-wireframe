/* 问康患者端 · 独立线稿。图表用固定的排版样本，不读取用户、设备或业务存储。 */
(function (root) {
  'use strict';
  const W=414,H=866, ink='#191919', muted='#606060', hair='#dedede', paper='#f5f5f5', white='#fff';
  const metrics=[
    {key:'sleep',name:'睡眠',unit:'小时',now:'6时48分',previous:'7时12分'},
    {key:'heart',name:'心率',unit:'次/分',now:'72',previous:'68'},
    {key:'oxygen',name:'血氧',unit:'%',now:'98%',previous:'97%'},
    {key:'steps',name:'步数',unit:'步',now:'5,620',previous:'7,280'}
  ];
  const tabs=[['ask','问康','chat'],['monitor','监测','wave'],['check','打卡','todo'],['shop','商城','shop'],['mine','我的','user']];
  const reports=[
    ['健康日报','12月15日','12月15日',1,'昨天的打卡已完成，晚间有活动记录。','执行良好','日'],
    ['健康周报','12月7日 — 12月13日','12月7日 — 12月13日',3,'这周有 6 天完成打卡，周四没有打卡记录。','执行良好','周'],
    ['健康月报','11月','11月1日 — 11月30日',16,'本月有 24 天完成打卡，后两周的记录更完整。','执行良好','月'],
    ['阶段回顾','11月1日 — 11月30日','11月1日 — 11月30日',16,'本阶段已记录日常活动和睡眠，部分日期没有打卡记录。','执行良好','阶段']
  ];
  const initial={offset:0,page:'monitor',device:'linked',metric:'heart',day:0,period:0,member:true,range:0,report:1,source:'monitor',sheet:false};
  const labels={monitor:'监测',detail:'指标详情',mine:'我的',member:'会员中心',progress:'执行情况',report:'复盘报告',device:'智能戒指',ask:'问康',check:'打卡',shop:'商城'};
  const ranges=[['最新',Infinity],['近7天',7],['近30天',30],['近90天',90],['近半年',183],['近一年',365],['全部',Infinity]];
  // 原患者端内置 Vant 4 字形，导航与常用入口沿用同一图标。
  const icons={chat:'e68c',wave:'e688',todo:'e733',shop:'e71b',user:'e736',left:'e668',right:'e660',down:'e65e',service:'e712',clock:'e68f',doc:'e6a3',notes:'e6f2',checked:'e68d',volume:'e73c',edit:'e6a8',circle:'e6f9',friends:'e6c2',gift:'e704',desktop:'e6a1',cal:'e67e',bag:'e66b',order:'e6ef',chart:'e671',smile:'e726',medal:'e6e9',location:'e6d9',close:'e690',record:'e72a'};
  const text=(x,y,value,size=17,weight=400,fill=ink,anchor='start')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${value}</text>`;
  const mid=(x,y,value,size,weight,color)=>text(x,y,value,size,weight,color,'middle');
  const end=(x,y,value,size,weight,color)=>text(x,y,value,size,weight,color,'end');
  const rect=(x,y,w,h,r=0,fill=white,stroke='none',width=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const card=(y,h)=>rect(16,y,382,h,17,white,hair);
  const line=(x,y,X,Y,color=hair,width=1,dash='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${color}" stroke-width="${width}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
  const dot=(x,y,r,c=ink,s='none',sw=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
  const path=(d,stroke=ink,width=2,fill='none')=>`<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const icon=(name,x,y,size=23,c=ink)=>`<text x="${x-size/2}" y="${y+size*.375}" font-family="vant-icon" font-size="${size}" fill="${c}">&#x${icons[name]};</text>`;
  const group=(x,y,content,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`;
  const shapes={
    sleep:'M21 14.8A9.5 9.5 0 0 1 9.2 3a9.5 9.5 0 1 0 11.8 11.8Z M16 3v6 M13 6h6 M21 9v3 M19.5 10.5h3',
    heart:'M3 10C1 4 8 1 12 6C16 1 23 4 21 10 M4 15L12 22 20 15 M1 12H7L9.5 8L13 16L16 11L17 12H23',
    oxygen:'M12 1C10 5 4 10 4 15a8 8 0 0 0 16 0C20 10 14 5 12 1Z M8 14C8 16.5 9 18 11 18.5',
    steps:'M3 12Q1 6 4 3Q8 -1 10 5Q11 9 9 12Z M4 15H9V17Q7 21 5 18Z M15 16Q12 11 15 7Q19 2 21 9L20 16Z M15 19H20L19 22Q16 24 15 21Z'
  };
  function metricIcon(key,x,y,size=26,color=ink){return group(x-size/2,y-size/2,path(shapes[key],color,1.75),size/24)}
  function ring(x,y,size=50){
    return group(x-size/2,y-size/2,`<g transform="rotate(-32 28 28)">
      <ellipse cx="25" cy="27" rx="17.8" ry="23" fill="#d6d6d6" stroke="#222" stroke-width="1.8"/>
      <ellipse cx="31" cy="30" rx="17.8" ry="23" fill="#444" stroke="#222" stroke-width="1.8"/>
      <ellipse cx="31" cy="30" rx="14.6" ry="19.9" fill="#e6e6e6" stroke="#222" stroke-width="1.3"/>
      <ellipse cx="28" cy="28" rx="11.5" ry="17.1" fill="white" stroke="#333" stroke-width="1.2"/>
      ${path('M16.7 8Q26 2 36 8','#fff',1.4)}${dot(42,28,1.7)}${dot(41,34,1.6)}${dot(39,39,1.5)}
    </g>`,size/56)
  }
  function battery(x,y){
    return group(x,y,rect(0,0,26,14,3,'none',ink,1.4)+rect(2.5,2.5,16,9,1.4,ink)+rect(28,4,2,6,1,ink));
  }
  function rangeText(days){return days===0?'12月16日  今天':'12月15日  昨天'}
  const heartDay=[62,64,60,60,58,59,60,65,61,64,62,67,70,68,80,74,86,96,79,82,70,74,72,null,null,68,71,70,75,73,76,70,79,82,74,78,88,76,82,81,77,74,72,78,80,69,75,71,73,70,72];
  const oxygenDay=[97,98,97,97,98,97,98,98,98,96,97,97,98,97,96,98,98,97,99,98,98,97,98,null,null,97,98,99,97,98,97,98,99,98,98,97,99,98,97,98,99,98,98,97,98,99,98,97,98,98,98];
  const stepDay=[0,0,0,0,0,0,260,660,970,430,200,80,780,360,420,1020,440];
  const week={heart:[74,72,78,71,70,68,72],oxygen:[98,97,99,98,98,97,98],sleep:[6.1,7.3,6.5,7.8,7,7.2,6.8],steps:[6300,4030,7660,8120,5100,7280,5620]};
  const previous={heart:[78,73,76,69,74,72,65,67,71],oxygen:[98,97,98,99,98,97,98,97,99],sleep:[7,6.4,7.2,7.4,7.1,6.6,7,6,6.4],steps:[4820,5190,7980,4330,7540,5920,6680,5970,8270]};
  function series(s){
    const key=s.metric;
    const history=previous[key].concat(week[key]);
    if(s.day)history.pop();
    if(s.period===2)return history;
    if(s.period===1)return history.slice(-7);
    if(key==='sleep')return s.day?[0,432]:[0,408];
    if(key==='steps')return s.day?[0,0,0,0,0,0,160,560,970,230,200,80,780,360,420,1020,440,650,880,400,130,0,0,0]:stepDay;
    const day=key==='heart'?heartDay:oxygenDay;
    if(!s.day)return day;
    return day.concat(day.slice(27,47),[key==='heart'?68:97,key==='heart'?68:97]);
  }

  const pad=n=>String(n).padStart(2,'0');
  const time=m=>pad(Math.floor(m/60))+':'+pad(m%60);
  const hours=h=>Math.floor(h)+'时'+pad(Math.round((h%1)*60))+'分';
  function value(key,v){
    return key==='sleep'?hours(v):key==='steps'?v.toLocaleString('en-US'):v+'';
  }
  function chart(s,y,h){
    const v=series(s),key=s.metric,day=!s.period;
    const sleep=day&&key==='sleep',bars=key==='steps'||key==='sleep';
    const [lo,hi]=({heart:[50,100],oxygen:[94,100],steps:[0,day?1200:9000],sleep:[0,9]})[key];
    const n=day?(bars?24:72):s.period===1?7:31;
    const x=40,w=334,b=y+h,dx=w/n,toY=p=>y+(hi-p)/(hi-lo)*h;
    let parts='';
    const tick=day?['00','06','12','18','24']:s.period===1?v.map((_,i)=>10-s.day+i):['1日','8日','15日','22日','31日'];
    if(sleep){
      parts+=text(40,y+20,'入睡',16,400,muted)+text(40,y+52,'00:00',24,600)
        +end(374,y+20,'醒来',16,400,muted)+end(374,y+52,s.day?'07:12':'06:48',24,600);
      parts+=rect(x,b-34,w,29,7,'#efefef')+rect(x,b-34,w*v[1]/1440,29,7,ink);
    }else{
      for(let k=0;k<=3;k++)parts+=line(x,y+h*k/3,x+w,y+h*k/3,'#dedede',1,k===3?'':'3 4');
      if(bars){
        v.forEach((a,i)=>{if(a>0)parts+=rect(x+dx*(i+.18),toY(a),dx*.64,b-toY(a),Math.min(4,dx*.21),i===v.length-1?ink:'#838383')});
      }else{
        let segments=[],seg=[];
        v.forEach((a,i)=>{
          if(a==null){if(seg.length)segments.push(seg);seg=[];return}
          seg.push([x+dx*(i+(day?0:.5)),toY(a)]);
        });
        if(seg.length)segments.push(seg);
        for(const points of segments){
          const d='M'+points.map(([a,b])=>a.toFixed(1)+' '+b.toFixed(1)).join(' L');
          const last=points[points.length-1],first=points[0];
          parts+=path(d+' L'+last[0]+' '+b+' L'+first[0]+' '+b+' Z','none',0,'#eeeeee')+path(d,ink,2.25);
          if(!day)for(const [px,py]of points)parts+=dot(px,py,3.6,white,ink,2);
        }
        const last=segments[segments.length-1].slice(-1)[0];
        parts+=line(last[0],last[1],last[0],b,'#555',1,'3 3')+dot(last[0],last[1],5,ink,white,1.8);
      }
    }
    tick.forEach((a,i)=>{
      const tx=day?x+w*i/4:s.period===1?x+dx*(i+.5):x+dx*([0,7,14,21,30][i]+.5);
      parts+=mid(tx,b+24,a,15,450,muted);
    });
    return parts;
  }
  function summary(s,m){
    const a=series(s).filter(n=>n!=null);
    if(s.period===0&&m.key==='sleep')return [['入睡时间','00:00'],['醒来时间',s.day?'07:12':'06:48']];
    if(s.period===0&&m.key==='steps')return [['累计步数',value(m.key,a.reduce((n,v)=>n+v,0))+' 步'],['单小时最多',value(m.key,Math.max(...a))+' 步']];
    const suffix=m.key==='sleep'?'':m.key==='oxygen'?'%':' '+m.unit;
    return [['最低'+(m.key==='sleep'?'时长':''),value(m.key,Math.min(...a))+suffix],['最高'+(m.key==='sleep'?'时长':''),value(m.key,Math.max(...a))+suffix]];
  }
  function reading(s,m){
    if(s.period){
      const entries=series(s),avg=entries.reduce((a,b)=>a+b,0)/entries.length;
      return [value(m.key,m.key==='sleep'?avg:Math.round(avg)),m.key==='sleep'?'':m.unit,'日均'];
    }
    const t=s.day?m.previous:m.now;
    return [t.replace('%',''),m.key==='sleep'?'':m.unit,
      m.key==='sleep'?'睡眠时长':s.day?'截至 23:40':'截至 16:40'];
  }
  function rows(s,m){
    const arr=series(s);
    if(s.period)return arr.map((n,i)=>['12月'+(17-s.day-arr.length+i)+'日',value(m.key,n)+(m.key==='sleep'?'':m.key==='oxygen'?'%':' '+m.unit)]).reverse();
    if(m.key==='sleep')return [['00:00 — '+(s.day?'07:12':'06:48'),s.day?m.previous:m.now]];
    if(m.key==='steps')return arr.map((n,i)=>[time(i*60)+' — '+time(Math.min((i+1)*60,s.day?1440:1000)),value(m.key,n)+' 步']).reverse();
    return arr.map((v,i)=>[time(i*20),v===null?'无记录':v+(m.key==='heart'?' 次/分':'%')]).reverse();
  }
  function draw(input={}){
    const s={...initial,...input},m=metrics.find(q=>q.key===s.metric);
    let art=rect(0,0,W,H,0,paper),hits=[];
    const add=(...a)=>art+=a.join('');
    const hit=(x,y,w,h,title,change)=>hits.push({x,y,w,h,title,change});
    const go=(page,extra={})=>({page,offset:0,sheet:false,...extra});

    const available=s.device==='linked'||s.device==='offline'||(s.device==='empty'&&s.day);
    function top(title,back,caption='返回'){
      add(rect(0,0,W,62),line(0,62,W,62),mid(207,40,title,23,650));
      if(back){
        add(icon('left',23,31,20),text(40,37,caption,17,500));
        hit(0,5,116,51,caption,back);
      }else{
        add(dot(35,31,20,'#f1f1f1','#ccc'),icon('user',35,31,23));
      }
      add(icon('service',304,31,20),text(321,37,'联系管家',17,500));
    }
    function bottom(active){
      add(rect(0,732,W,134),line(0,732,W,732),rect(16,742,324,46,23,'#f6f6f6',hair),
        icon('edit',41,765,21,muted),text(62,771,'和AI健康管家说一说',16,400,muted),
        group(305,753,rect(3,0,8,14,4,'none',ink,1.8)+path('M0 10V11A7 7 0 0 0 14 11V10M7 18V23M3 23H11',ink,1.8)),
        dot(375,765,23,ink),icon('volume',375,765,25,white),line(0,798,W,798));
      tabs.forEach(([key,name,ic],i)=>{
        const x=(i+.5)*W/5,sel=key===active;
        if(sel)add(rect(x-27,804,54,31,15.5,ink));
        add(icon(ic,x,819.5,24,sel?white:'#555'),mid(x,855,name,16,sel?650:450,sel?ink:'#555'));
        hit(i*W/5,799,W/5,67,name,go(key,{period:0}));
      });
    }
    function dateNav(y){
      add(icon('left',93,y,21,s.day||s.device==='unbound'?'#bbb':ink),mid(207,y+6,rangeText(s.day),18,600),icon('right',321,y,21,s.day?ink:'#bbb'));
      if(!s.day&&s.device!=='unbound')hit(65,y-23,55,46,'查看昨天',{day:1,offset:0});
      if(s.day)hit(294,y-23,55,46,'回到今天',{day:0,offset:0});
    }
    function ringRow(y){
      const bound=s.device!=='unbound',online=bound&&s.device!=='offline';
      add(card(y,82),ring(58,y+41,54),text(102,y+34,'智能戒指',19,650));
      if(bound){
        add(dot(194,y+27,3.5,online?ink:'#aaa'),text(204,y+33,online?'已连接':'未连接',16,500,muted));
        if(online)add(battery(289,y+20),text(325,y+34,'78%',16,550));
        add(text(102,y+61,s.device==='empty'?'今天暂无记录':'最近同步   12月16日 16:40',16,400,muted),icon('right',374,y+41,18));
      } else add(text(102,y+61,'未绑定',16,450,muted),end(355,y+47,'绑定设备',17,550),icon('right',374,y+41,18));
      hit(16,y,382,82,'智能戒指设备信息',go('device',{source:s.page}));
    }
    function plotBlock(y,detail){
      const [val,unit,caption]=reading(s,m),title=s.period?m.name+'趋势':m.key==='sleep'?'睡眠时段':m.key==='steps'?'每小时步数':'24小时'+m.name;
      add(card(y,detail?344:338),text(36,y+37,title,21,650));
      if(!detail){
        add(end(354,y+36,'详情',17,500),icon('right',370,y+30,17));
        hit(16,y,382,338,'查看'+m.name+'详情',go('detail',{period:0}));
      }else add(end(376,y+36,'智能戒指',16,450,muted));
      const unitX=36+val.length*23-(val.includes(',')?10:0)+9;
      add(text(36,y+93,val,m.key==='sleep'?32:40,650),text(unitX,y+91,unit,17,500),end(375,y+88,caption,16,450,muted));
      add(chart(s,y+112,118),line(36,y+272,378,y+272));
      const pairs=summary(s,m);
      if(m.key==='sleep'&&!s.period){
        add(icon('clock',48,y+306,21),text(68,y+312,'睡眠记录',17,450,muted),end(376,y+312,'1 段',18,600));
      }else{
        const stat=(n,x)=>{const [title,val]=pairs[n];add(mid(x,y+297,title,16,400,muted),mid(x,y+323,val,18,600))};
        stat(0,112);stat(1,302);add(line(207,y+288,207,y+322));
      }
    }
    function monitor(){
      top('监测');ringRow(78);dateNav(190);
      add(card(219,136));
      metrics.forEach((q,i)=>{
        const x=69+i*92,sel=q.key===s.metric;
        add(dot(x,256,24,sel?ink:'#f2f2f2'),metricIcon(q.key,x,256,26,sel?white:ink),
          mid(x,306,q.name,17,sel?650:450,sel?ink:muted),mid(x,332,available?(s.day?q.previous:q.now):'—',18,600));
        if(sel)add(rect(x-16,350,32,4,2,ink));
        hit(x-45,219,90,136,'切换至'+q.name,{metric:q.key});
      });
      if(available)plotBlock(372,false);
      else{
        add(card(372,338),text(36,411,'24小时'+m.name,21,650),metricIcon(m.key,207,489,46,'#777'),
          mid(207,557,s.device==='unbound'?'暂无已绑定的智能戒指':'今天暂无'+m.name+'记录',19,600));
        const unbound=s.device==='unbound',label=unbound?'绑定设备':'查看昨天';
        add(rect(124,590,166,50,25,ink),mid(207,622,label,18,600,white));
        hit(124,590,166,50,label,unbound?go('device',{source:'monitor'}):{day:1});
      }
      bottom('monitor');
    }

    function detail(){
      top(m.name,go('monitor',{period:0}),'监测');
      add(rect(16,78,382,50,15,'#e5e5e5'));
      ['日','周','月'].forEach((label,i)=>{
        const x=19+125.3*i;
        if(i===s.period)add(rect(x,81,125,44,12,white,'#d2d2d2'));
        add(mid(x+62.5,110,label,18,i===s.period?650:450,i===s.period?ink:muted));
        hit(x,80,125,46,'按'+label+'查看',{period:i,offset:0,day:s.device==='empty'&&i?1:s.day});
      });
      if(!s.period)dateNav(160);
      else add(mid(207,167,s.period===1?'12月'+(10-s.day)+'日 — 12月'+(16-s.day)+'日':'2026年12月',18,600));
      if(!available){
        add(card(192,340),mid(207,315,'今天暂无'+m.name+'记录',19,600),rect(124,351,166,50,25,ink),mid(207,383,'查看昨天',18,550,white));
        hit(124,351,166,50,'查看昨天',{day:1,offset:0});return;
      }
      plotBlock(192,true);
      const list=rows(s,m),start=s.offset||0;
      add(card(552,60+Math.min(5,list.length)*46),text(36,589,s.period?'每日记录':'采集记录',20,650));
      if(list.length>5){
        add(icon('left',273,583,19,start?'#222':'#bbb'),mid(320,589,(1+start/5)+' / '+Math.ceil(list.length/5),16,450,muted),icon('right',368,583,19,start+5<list.length?ink:'#bbb'));
        if(start)hit(248,557,49,48,'上一页记录',{offset:start-5});
        if(start+5<list.length)hit(343,557,49,48,'下一页记录',{offset:start+5});
      }
      list.slice(start,start+5).forEach(([t,v],i)=>{
        const y=611+i*46;add(line(36,y,378,y),text(36,y+29,t,17,450,muted),end(376,y+29,v,18,600));
      });
    }
    function device(){
      top('智能戒指',go(s.source));
      const bound=s.device!=='unbound',connected=bound&&s.device!=='offline';
      add(card(80,252),ring(207,167,119),mid(207,269,'智能戒指',23,650),mid(207,301,bound?(connected?'已连接':'未连接'):'未绑定',17,500,muted));
      if(bound){
        const data=[['绑定状态','已绑定'],['设备编号','RING-0001'],['设备型号','R-01'],['剩余电量',connected?'78%':'—'],['最近同步',s.device==='empty'?'—':'12月16日 16:40']];
        add(card(348,318));
        data.forEach(([q,a],i)=>{const y=348+i*63;if(i)add(line(36,y,378,y));add(text(36,y+39,q,18,450,muted),end(376,y+39,a,18,550))});
        add(rect(16,687,382,54,27,ink),mid(207,721,'查看监测数据',18,600,white));
        hit(16,687,382,54,'查看监测数据',go('monitor'));
      }else{
        add(card(348,164),text(36,387,'绑定设备',20,650),line(36,407,378,407),text(36,444,'设备编号',18),end(374,444,'请选择设备',17,400,muted),
          text(36,487,'设备型号',18),end(374,487,'—',18,400,muted));
      }
    }
    function mine(){
      top('我的');add(card(78,154),dot(60,127,26,'#efefef'),icon('user',60,127,30),text(99,120,'李淑芬',21,650),
        text(99,148,'女  ·  67岁',16,400,muted),text(187,133,'健康豆 2300',16,500),line(285,116,285,138,'#cfcfcf'),text(295,133,'积分 1370',16,500),icon('right',376,127,17));
      ['健康资料','评估报告','会员中心'].forEach((label,i)=>{
        const x=32+i*120;add(rect(x,169,110,46,12,i===2?ink:white,i===2?ink:'#c9c9c9'),mid(x+55,198,label,17,550,i===2?white:ink));
        if(i===2)hit(x,169,110,46,'进入会员中心',go('member'));
      });
      ringRow(248);
      add(card(346,169),text(36,385,'健康总览',20,650),line(36,404,378,404),
        text(37,462,'86',37,650),text(91,462,'分',18,500),text(139,458,'状态良好',18,600),text(36,493,'更新于 12月15日',16,400,muted),icon('right',371,449,18));
      add(card(531,177),text(36,568,'身体指征变化',20,650),end(355,567,'查看记录',16,500,muted),icon('right',371,561,17));
      metrics.forEach((q,i)=>{
        const x=69+i*92;add(metricIcon(q.key,x,609,24),mid(x,649,q.name,16,450,muted),mid(x,678,available?(s.day?q.previous:q.now):'—',18,600));
        hit(x-45,581,90,120,'查看'+q.name,go('monitor',{metric:q.key}));
      });
      hit(260,537,126,43,'查看监测记录',go('monitor'));bottom('mine');
    }
    function evaluation(y,link){
      add(card(y,321),text(36,y+39,'执行情况',21,650));
      if(link){add(end(354,y+38,'详情',17,500),icon('right',370,y+32,17));hit(16,y,382,321,'查看执行情况',go('progress'))}
      add(text(36,y+87,'第',18,500),text(61,y+88,'12',31,650),text(103,y+87,'天',18,500),end(376,y+85,'共30天  ·  还剩18天',16,450,muted));
      for(let i=0;i<30;i++)add(rect(36+i*11.42,y+104,8.6,11,2,i<12?ink:'#e6e6e6'));
      add(text(36,y+157,'今日执行评价',17,450,muted),icon('checked',284,y+151,21),end(377,y+158,'执行良好',18,600));
      add(line(53,y+266,360,y+266,'#d6d6d6',1.3),path('M72 '+(y+243)+' C128 '+(y+243)+' 151 '+(y+207)+' 207 '+(y+207)+' S286 '+(y+243)+' 340 '+(y+243),ink,2.2));
      [[72,243,1,'执行良好'],[207,207,7,'优秀'],[340,243,12,'执行良好']].forEach(([x,h,d,desc],i)=>{
        add(line(x,y+h,x,y+266,'#bcbcbc',1,'3 3'),dot(x,y+h,5,i===2?ink:white,ink,2),
          mid(x,y+h-(i===1?15:21),desc,16,500),mid(x,y+294,'第'+d+'天',16,450,muted));
      });
    }
    function member(){
      top('会员中心',go('mine'),'我的');
      if(s.member)evaluation(78,true);
      else add(card(78,189),text(36,116,'执行情况',20,650),mid(207,192,'暂无执行记录',18,450,muted));
      const y=s.member?429:297;add(text(20,y+18,'复盘报告',21,650),rect(279,y-14,115,44,12,white,hair),end(359,y+14,ranges[s.range][0],16,500),icon('down',374,y+7,16));
      hit(279,y-14,115,44,'按时间筛选报告',{sheet:true});
      const records=reports.map((r,i)=>[r,i]).filter(([r])=>s.member&&r[3]<=ranges[s.range][1]);
      if(!records.length)add(card(y+44,150),mid(207,y+126,'暂无复盘报告',18,450,muted));
      records.forEach(([[name,date],idx],i)=>{
        const top=y+44+i*93;add(card(top,82),rect(32,top+18,45,46,12,'#f1f1f1'),icon(['notes','cal','chart','doc'][idx],54.5,top+41,26),
          text(91,top+34,name,18,600),text(91,top+60,date,16,400,muted),end(352,top+47,'查看',16,500),icon('right',369,top+41,17));
        hit(16,top,382,82,'查看'+name,go('report',{report:idx}));
      });
      if(s.sheet){
        hits=[];add('<rect width="414" height="866" fill="#000" fill-opacity=".33"/>',rect(0,373,414,529,22),mid(207,415,'时间范围',21,650),icon('close',376,408,25));
        hit(0,0,W,365,'收起时间范围',{sheet:false});hit(349,382,55,52,'关闭',{sheet:false});
        ranges.forEach(([label],i)=>{const b=440+i*59;add(line(20,b,394,b),text(30,b+37,label,18,s.range===i?650:400));if(s.range===i)add(icon('checked',375,b+30,23));hit(15,b,384,59,label,{range:i,sheet:false})});
      }
    }
    function progress(){
      top('执行情况',go('member'));
      evaluation(78,false);
      add(card(417,263),text(36,456,'执行评价记录',20,650));
      [['第12天','12月16日','执行良好'],['第7天','12月11日','优秀'],['第1天','12月5日','执行良好']].forEach(([n,d,v],i)=>{
        const y=477+i*65;add(line(36,y,378,y),text(36,y+39,n,18,600),text(131,y+39,d,17,450,muted),end(376,y+39,v,18,550));
      });
      add(card(698,84),icon('doc',48,740,25),text(74,747,'复盘报告',18,600),icon('right',370,740,19));
      hit(16,698,382,84,'回到会员中心查看复盘报告',go('member'));
    }
    function report(){
      const [title,,span,,summary,grade]=reports[s.report];
      top(title,go('member'),'会员中心');
      const wrap=(str,n)=>Array.from(str.matchAll(new RegExp('.{1,'+n+'}','gu')),m=>m[0]);
      add(card(78,170),text(36,121,span,20,650),line(36,144,378,144),text(36,189,'执行评价',18,450,muted),icon('checked',277,183,23),end(376,190,grade,20,650));
      add(card(265,168),text(36,305,'执行回顾',20,650));
      wrap(summary,18).forEach((t,i)=>add(text(36,346+i*31,t,18)));
      const total=[1,7,30,30][s.report],completed=[1,6,24,24][s.report];
      add(card(450,216),text(36,491,'打卡记录',20,650),text(36,542,completed+' 天已打卡',22,600),end(376,541,'共 '+total+' 天',17,450,muted));
      const gap=total===30?3:6;
      for(let i=0;i<total;i++){
        const w=(340-gap*(total-1))/total,active=total===7?i!==3:total===30?![1,5,7,12,19,25].includes(i):true;
        add(rect(37+i*(w+gap),566,w,17,3,active?ink:'#e5e5e5'));
      }
      add(dot(42,621,5),text(56,627,'已打卡',16,450,muted),dot(177,621,5,'#ddd'),text(191,627,'无记录',16,450,muted));
    }

    // 保留其他三个一级页的位置和结构。此次只画与监测、会员中心有关的交互。
    function unchanged(){
      top(labels[s.page]);
      const bars=(x,y,w)=>rect(x,y,w,10,5,'#e2e2e2')+rect(x,y+24,w*.67,10,5,'#ededed');
      if(s.page==='ask'){
        add(dot(207,171,68,white,hair),icon('user',207,171,80),mid(207,286,'AI健康管家',26,650),mid(207,323,'随时陪你聊聊健康',18,450,muted));
        for(let i=0;i<3;i++)add(rect(32,396+i*68,350,54,27,white,hair),rect(57,418+i*68,190+24*i,10,5,'#ddd'),icon('right',351,423+i*68,18));
        ['个人建档','上传报告','指标检测'].forEach((q,i)=>add(rect(18+128*i,655,120,49,23,white,hair),mid(78+128*i,686,q,17,500)));
      }else if(s.page==='check'){
        ['今日待办','今日记录','日常福利'].forEach((q,i)=>{
          const y=81+i*215;add(card(y,197),text(36,y+40,q,20,650));
          for(let j=0;j<2;j++)add(dot(57,y+86+j*63,20,paper),bars(96,y+69+j*63,182),icon('right',364,y+86+j*63,19));
        });
      }else{
        add(rect(16,79,382,156,16,'#e3e3e3'),icon('bag',207,157,52,'#aaa'));
        for(let i=0;i<4;i++){
          const x=16+i%2*197,y=253+Math.floor(i/2)*232;
          add(rect(x,y,184,215,16,white,hair),rect(x+12,y+12,160,130,11,'#ededed'),icon('bag',x+92,y+77,35,'#aaa'),bars(x+13,y+160,133));
        }
      }
      bottom(s.page);
    }
    const pages={monitor,detail,device,mine,member,progress,report,ask:unchanged,check:unchanged,shop:unchanged};
    pages[s.page]();
    const title=s.page==='detail'?m.name:s.page==='report'?reports[s.report][0]:labels[s.page];
    return {title,hits,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="PingFang SC, Microsoft YaHei, sans-serif" role="img" aria-label="${title}"><title>${title}</title>${art}</svg>`};
  }
  const api={draw,initial,metrics,labels,width:W,height:H};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.PatientStudy=api;
})(globalThis);
