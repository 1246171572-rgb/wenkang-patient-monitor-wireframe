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
    checkedHeart:'M12 21L4 13C-2 6 6 0 12 6C18 0 26 6 20 13Z M8 11L11 14L16 9',
    hrv:'M1 12H5L8 5L11 20L15 2L18 17L20 12H23',
    heart:'M3 10C1 4 8 1 12 6C16 1 23 4 21 10 M4 15L12 22 20 15 M1 12H7L9.5 8L13 16L16 11L17 12H23',
    flame:'M12 22C3 22 2 13 7 8Q7 12 10 12C8 7 13 6 12 2Q19 6 17 12Q20 11 19 8C24 15 19 22 12 22Z M10 18Q10 15 13 13Q17 19 12 19',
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
    const tick=day?['00:00','06:00','12:00','18:00','24:00']:s.period===1?v.map((_,i)=>10-s.day+i):['1日','8日','15日','22日','31日'];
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
      parts+=mid(tx,b+24,a,13,450,muted);
    });
    return parts;
  }
  function rows(s,m){
    const arr=series(s);
    if(s.period)return arr.map((n,i)=>['12月'+(17-s.day-arr.length+i)+'日',value(m.key,n)+(m.key==='sleep'?'':m.key==='oxygen'?'%':' '+m.unit)]).reverse();
    if(m.key==='sleep')return [['00:00 — '+(s.day?'07:12':'06:48'),s.day?m.previous:m.now]];
    if(m.key==='steps')return arr.map((n,i)=>[time(i*60)+' — '+time(Math.min((i+1)*60,s.day?1440:1000)),value(m.key,n)+' 步']).reverse();
    return arr.map((v,i)=>[time(i*20),v===null?'无记录':v+(m.key==='heart'?' 次/分':'%')]).reverse();
  }
  // 两种入口共用同一份指标定义。没有采集样本的项目始终留空。
  const capture={
    sleep:{name:'睡眠',unit:'h'},
    hrv:{name:'HRV',suffix:'(心率变异性)',unit:'ms'},
    heart:{name:'心率',unit:'次/分钟',measure:true},
    oxygen:{name:'血氧',unit:'%',measure:true},
    glucose:{name:'血糖',suffix:'趋势',unit:'mmol/L',measure:true},
    pressure:{name:'血压',suffix:'趋势',unit:'mmHg',measure:true},
    steps:{name:'运动',unit:'步'}
  };
  const captureKeys=Object.keys(capture);
  const glance=['sleep','glucose','oxygen','pressure','heart'];
  const captureCard=(y,h)=>rect(11,y,392,h,16,white,'#d6d6d6');
  const arrow=(x,y)=>dot(x,y,11,white,'#9b9b9b',1.2)+group(x,y,path('M-5 0H5 M1 -4L5 0 1 4',muted,1.5));
  const captureIcon=(key,x,y,size)=>metricIcon(({pressure:'heart',heart:'checkedHeart',oxygen:'flame',glucose:'oxygen'})[key]||key,x,y,size);
  const tile=(key,y)=>rect(24,y,66,66,15,paper,'#d0d0d0')+captureIcon(key,57,y+33,35);
  const hasSamples=s=>s.device==='linked'||s.device==='offline'||(s.device==='empty'&&s.day===1);
  function collection(s){
    const home=s.page==='monitor',key=s.metric,info=capture[key],sample=metrics.find(m=>m.key===key);
    const name=key==='steps'?'运动数据':info.name+(key==='hrv'?info.suffix:'');
    const title=home?'监测':name;
    const top=64,bottom=home?66:0,viewH=H-top-bottom;
    const hits=[];
    const hit=(x,y,w,h,title,change,fixed=false)=>hits.push({x,y,w,h,title,change,fixed});
    const go=(page,extra={})=>({page,offset:0,sheet:false,period:0,day:0,...extra});
    const toMetric=metric=>go('detail',{metric,source:'monitor'});
    const present=hasSamples({...s,day:0});
    const populated=!home&&sample&&hasSamples(s);
    const readings=populated?series(s).filter(n=>n!=null):[];
    const current=k=>present?metrics.find(m=>m.key===k)?.now:undefined;
    let body='',chrome='',footer='';
    const add=(...parts)=>body+=parts.join('');
    chrome+=rect(0,0,W,top)+mid(W/2,40,title,21,650)+line(0,top-1,W,top-1);
    if(!home){
      chrome+=icon('left',26,32,22);
      hit(0,3,58,57,'返回'+(s.source==='mine'?'我的':'监测'),go(s.source==='mine'?'mine':'monitor'),true);
    }else{
      const y=H-bottom;
      footer+=rect(0,y,W,bottom)+line(0,y,W,y);
      tabs.forEach(([id,label,glyph],i)=>{
        const x=(i+.5)*W/5,active=id==='monitor';
        if(active)footer+=rect(x-24,y+5,48,29,14.5,ink);
        footer+=icon(glyph,x,y+19,23,active?white:muted)+mid(x,y+54,label,15,active?650:450,active?ink:muted);
        hit(i*W/5,y,W/5,bottom,label,go(id),true);
      });
      chrome+=group(298,431,rect(0,0,145,46,23,white,'#777',1.2)+dot(23,23,18,paper,'#aaa')+
        icon('service',23,23,21)+text(46,19,'AI健康管家',13,600)+text(46,36,'健康问题',12,400,muted));
      hit(298,431,116,46,'打开问康',go('ask'),true);
    }
    function overview(){
      glance.forEach((k,i)=>{
        const x=47+80*i,v=current(k);
        const label=k==='sleep'&&v?v.replace('时',':').replace('分',''):v||(k==='pressure'?'—/—':'—');
        add(group(x,111,path('M-13 29.7 A32.5 32.5 0 1 1 13 29.7',ink,2.2)),
          mid(x,117,label,19,600),captureIcon(k,x,141,18),mid(x,170,capture[k].name,15,500));
        hit(x-39,72,78,108,'查看'+capture[k].name,toMetric(k));
      });
      add(text(12,210,'功能',19,650),captureCard(224,351),arrow(379,248),mid(207,291,'评分',19,550),
        path('M96 434 A111 111 0 0 1 318 434','#dedede',10),
        path('M96 434 A111 111 0 0 1 318 434',present?ink:'#bcbcbc',present?6:2),
        group(188,348,path('M2 6 L11 14 19 2 27 14 36 6 32 24H6Z M7 29H31',ink,2.3)+dot(2,5,2)+dot(19,2,2)+dot(36,5,2)),
        mid(207,440,present?'95':'—',64,650));
      if(present){
        add(mid(207,503,'昨晚睡眠 '+current('sleep')+'，',16,450),mid(207,529,'今天已走 '+current('steps')+' 步。',16,450));
      }else if(s.device==='unbound'){
        add(mid(207,496,'暂无已绑定的智能戒指',16,450,muted),rect(141,511,132,43,21,white,ink),mid(207,539,'绑定设备',16,550));
        hit(141,511,132,43,'绑定设备',go('device',{source:'monitor'}));
      }else add(mid(207,511,'今天暂无记录',16,450,muted));
      let y=586;
      for(const k of captureKeys){
        const m=capture[k],v=current(k),h=k==='steps'?112:89;
        add(captureCard(y,h),tile(k,y+(h-66)/2),text(111,y+32,m.name,18,600),arrow(379,y+23));
        if(m.suffix)add(text(155,y+32,m.suffix,14,450,muted));
        if(k==='sleep'){
          const [hr,min]=v?v.replace('分','').split('时'):['—','—'];
          add(text(111,y+69,hr,26,600),text(140,y+68,'h',14,500,muted),text(161,y+69,min,26,600),
            text(202,y+68,'min',14,500,muted),text(245,y+67,v?'06:48':'无数据',13,400,muted));
        }else if(k==='steps'){
          add(text(111,y+77,v||'—',27,600),text(194,y+76,'步',14,450,muted),
            text(248,y+64,'活动消耗',14,450,muted),end(379,y+64,'— 卡',14,500),
            text(248,y+91,'等效距离',14,450,muted),end(379,y+91,'— km',14,500));
        }else{
          const val=v?v.replace('%',''):k==='pressure'?'—/—':'—';
          const unitX=k==='pressure'?185:158;
          add(text(111,y+69,val,26,600),text(unitX,y+55,m.unit,13,500,muted),
            text(unitX,y+73,v?'16:40':'无数据',12,400,muted));
        }
        hit(11,y,392,h,'查看'+m.name+'详情',toMetric(k));
        y+=h+11;
      }
      return y+5;
    }
    function summaryBlock(){
      const y=75,glucose=key==='glucose',sleep=key==='sleep';
      const h=key==='steps'?316:glucose?77:93;
      add(captureCard(y,h));
      if(key==='steps'){
        add(tile('steps',y+16),text(107,y+43,s.day?'昨日活动':'今日活动',18,600),end(379,y+43,populated?'—':'0%',20,600),
          rect(107,y+60,272,6,3,'#e2e2e2'),text(108,y+88,'0卡',14,400,muted),end(380,y+88,'400卡',14,400,muted));
        const items=[['活动评分','—'],['活动消耗','— 卡'],['步数',populated?(s.day?sample.previous:sample.now)+' 步':'— 步'],['步行等效距离','— km']];
        items.forEach(([label,val],i)=>{
          const t=y+106+51*i;
          add(line(24,t,390,t),text(25,t+32,label,16,500),end(359,t+32,val,16,550),icon('right',381,t+26,16,muted));
        });
      }else if(sleep){
        add(text(24,y+25,'当日睡眠情况',16,600));
        const total=populated?(s.day?sample.previous:sample.now):'—';
        ['深睡','浅睡','睡眠时长','清醒次数'].forEach((label,i)=>{
          const x=60+i*97;
          add(mid(x,y+53,i===2?total:'—',16,600),mid(x,y+77,label,13,450,muted));
        });
      }else{
        if(glucose)add(text(24,y+32,'—',23,600),text(24,y+58,'暂无血糖测量值',14,400,muted));
        else{
          const empty=key==='pressure'?'—/—':'—',unit=key==='heart'?'bpm':info.unit;
          const latest=populated?(s.day?sample.previous:sample.now).replace('%',''):empty;
          add(text(24,y+28,'当前',15,500),text(65,y+28,latest,21,650),text(key==='pressure'?123:100,y+28,unit,14,400,muted));
          const stats=populated?[Math.round(readings.reduce((a,b)=>a+b,0)/readings.length),Math.max(...readings),Math.min(...readings)]:[empty,empty,empty];
          ['平均','最高','最低'].forEach((label,i)=>{
            const x=info.measure?60+i*98:79+i*127;
            add(mid(x,y+55,stats[i],17,600),mid(x,y+78,label,13,450,muted));
          });
        }
        if(info.measure){
          const cy=y+h/2;
          add(dot(358,cy,28,white,ink,1.4),mid(358,cy-2,info.name,13,550),mid(358,cy+15,'测量',13,550));
        }
      }
      return y+h+11;
    }
    function plot(y){
      add(captureCard(y,269));
      ['日','周','月'].forEach((period,i)=>{
        const x=34+i*43,active=i===s.period;
        add(mid(x,y+34,period,16,active?650:450,active?ink:muted));
        if(active)add(rect(x-8,y+41,16,3,1.5,ink));
        hit(x-21,y+3,42,47,'按'+period+'查看',{period:i,offset:0,day:s.device==='empty'&&i?1:s.day});
      });
      const date=s.period===2?'2026/12':s.period===1?'12/'+pad(10-s.day)+' — 12/'+(16-s.day):'2026/12/'+(16-s.day);
      add(end(362,y+34,date,15,500));
      if(!s.period){
        add(icon('left',240,y+28,16,s.day||s.device==='unbound'?'#bbb':ink),icon('right',381,y+28,16,s.day?ink:'#bbb'));
        if(!s.day&&s.device!=='unbound')hit(216,y+5,44,46,'查看昨天',{day:1,offset:0});
        if(s.day)hit(362,y+5,40,46,'回到今天',{day:0,offset:0});
      }
      if(populated)add(chart(s,y+70,157));
      else{
        for(let i=0;i<4;i++)add(line(34,y+70+i*52,380,y+70+i*52,'#e3e3e3',1,i===3?'':'4 5'));
        add(mid(207,y+151,'暂无数据',15,400,muted));
        const ticks=s.period===2?['1日','8日','15日','22日','31日']:s.period===1?Array.from({length:7},(_,i)=>10-s.day+i):['00:00','06:00','12:00','18:00','24:00'];
        ticks.forEach((t,i)=>add(mid(44+i*326/(ticks.length-1),y+250,t,13,400,muted)));
      }
      return y+280;
    }
    function analysis(y){
      const compact=key==='sleep';
      add(captureCard(y,compact?80:136),text(24,y+31,'最新数据分析',17,600));
      if(compact){
        add(text(24,y+60,populated?'睡眠时长  '+(s.day?sample.previous:sample.now):'暂无可分析的数据',15,400,muted));
        return y+91;
      }
      add(line(24,y+46,390,y+46),text(24,y+77,'评价',15,550),text(24,y+112,'建议',15,550));
      if(populated){
        add(rect(78,y+67,245,9,4.5,'#dedede'),rect(78,y+102,284,9,4.5,'#dedede'));
      }else add(text(78,y+77,'暂无可分析的数据',15,400,muted),text(78,y+112,'—',15,400,muted));
      return y+147;
    }
    function sleepBreakdown(y){
      add(captureCard(y,558),dot(99,y+89,57,'none','#e5e5e5',13),
        mid(99,y+89,'—',24,600),mid(99,y+111,'评分',13,450,muted));
      ['深睡','浅睡','快速眼动'].forEach((label,i)=>{
        const cy=y+53+i*36;
        add(dot(200,cy,5,[ink,'#888','#ccc'][i]),text(214,cy+5,label,15,450),end(376,cy+5,'—',15,550));
      });
      add(line(24,y+175,390,y+175),text(24,y+210,'睡眠贡献因素',17,600));
      ['总睡眠时间','效率','舒适度','快速眼动睡眠','深度睡眠','浅睡眠','时间安排'].forEach((label,i)=>{
        const t=y+246+i*47;
        add(text(24,t,label,15,450),end(380,t,!i&&populated?(s.day?sample.previous:sample.now):'—',15,550),rect(24,t+11,356,5,2.5,'#e6e6e6'));
      });
      return y+569;
    }
    function history(y){
      const list=populated?rows(s,sample):[],start=s.offset||0,h=list.length?56+Math.min(5,list.length)*45:161;
      add(captureCard(y,h),text(24,y+34,'历史记录',17,600));
      if(!list.length)add(icon('notes',207,y+84,33,'#999'),mid(207,y+130,'无历史记录',15,400,muted));
      if(list.length>5){
        add(icon('left',273,y+28,18,start?ink:'#bbb'),mid(323,y+34,(1+start/5)+' / '+Math.ceil(list.length/5),15,450,muted),icon('right',375,y+28,18,start+5<list.length?ink:'#bbb'));
        if(start)hit(250,y+3,46,46,'上一页记录',{offset:start-5});
        if(start+5<list.length)hit(350,y+3,48,46,'下一页记录',{offset:start+5});
      }
      list.slice(start,start+5).forEach(([t,v],i)=>{
        const r=y+51+i*45;
        add(line(24,r,390,r),text(24,r+29,t,15,450,muted),end(382,r+29,v,16,550));
      });
      return y+h+16;
    }
    function detail(){
      let y=analysis(plot(summaryBlock()));
      if(key==='sleep')y=sleepBreakdown(y);
      if(key==='heart'||key==='oxygen'){
        add(captureCard(y,58),text(24,y+35,'指标解读',16,550),icon('right',378,y+29,18,muted));
        y+=69;
      }
      return history(y);
    }
    const endY=Math.max(H-bottom,home?overview():detail()),bodyH=endY-top;
    const wrap=(content,height=H,origin=0)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 '+origin+' '+W+' '+height+'" width="'+W+'" height="'+height+'" font-family="PingFang SC, Microsoft YaHei, sans-serif" role="img" aria-label="'+title+'"><title>'+title+'</title>'+content+'</svg>';
    const offset=Math.max(0,Math.min(s.scrollTop||0,bodyH-viewH));
    const svg=wrap(rect(0,0,W,H,0,paper)+group(0,-offset,body)+chrome+footer);
    const fullSvg=wrap(rect(0,0,W,endY+bottom,0,paper)+body+chrome+group(0,bodyH-viewH,footer),endY+bottom);
    return {title,svg,fullSvg,hits,scroll:{top,bottom,bodyH,body:wrap(body,bodyH,top),fixed:wrap(chrome+footer)}};
  }
  function draw(input={}){
    const s={...initial,...input};
    if(s.page==='monitor'||s.page==='detail')return collection(s);
    let art=rect(0,0,W,H,0,paper),hits=[];
    const add=(...a)=>art+=a.join('');
    const hit=(x,y,w,h,title,change)=>hits.push({x,y,w,h,title,change});
    const go=(page,extra={})=>({page,offset:0,sheet:false,period:0,...extra});

    const available=hasSamples(s);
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
        hit(x-45,581,90,120,'查看'+q.name,go('detail',{metric:q.key,source:'mine',day:0}));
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
    const pages={device,mine,member,progress,report,ask:unchanged,check:unchanged,shop:unchanged};
    pages[s.page]();
    const title=s.page==='report'?reports[s.report][0]:labels[s.page];
    return {title,hits,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="PingFang SC, Microsoft YaHei, sans-serif" role="img" aria-label="${title}"><title>${title}</title>${art}</svg>`};
  }
  const api={draw,initial,metrics,capture,labels,width:W,height:H};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.PatientStudy=api;
})(globalThis);
