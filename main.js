const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const toggle = one('.menu');
function menu(open) {
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open ? '关闭导航' : '展开导航');
}
toggle.onclick = () => menu(toggle.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click',event=>{if(!toggle.contains(event.target))menu(false)});
document.addEventListener('keydown',event=>{if(event.key==='Escape')menu(false)});

// Cache a small playback copy locally so that chapters work even without HTTP byte ranges.
const film = one('#movie'), play = one('#start'), chapters = all('[data-second]');
const loading=one('#loading');
let preparing,requested=0,ready=false;
function indicate() {
  const chapter=chapters.filter(c=>+c.dataset.second<=film.currentTime).pop();
  for(const c of chapters){
    if(c===chapter&&!film.ended)c.setAttribute('aria-current','true');
    else c.removeAttribute('aria-current');
  }
}
function prepare(){
  if(preparing)return preparing;
  preparing=(async()=>{
    if(location.protocol==='file:'){
      film.src='synora-demo.mp4';
    } else {
      try {
        const res=await fetch('assets/play.mp4');
        if(!res.ok)throw new Error('Video unavailable');
        let blob;
        if (res.body && res.body.getReader) {
          const reader=res.body.getReader(), parts=[];
          let size=0;
          while(true){
            const {done,value}=await reader.read();
            if(done)break;
            parts.push(value);size+=value.length;
            loading.textContent='视频加载中 '+Math.min(100,Math.round(100*size/3336329))+'%';
          }
          blob=new Blob(parts,{type:'video/mp4'});
        } else blob=await res.blob();
        if(!blob.size)throw new Error('Video unavailable');
        film.src=URL.createObjectURL(blob);
      } catch(error) {film.src='assets/play.mp4'}
    }
    film.controls=true; ready=true;
  })();
  return preparing;
}
function begin(second){
  loading.hidden=true;
  const seek=()=>{film.currentTime=second;indicate()};
  if(film.readyState)seek();
  else film.addEventListener('loadedmetadata',seek,{once:true});
  film.play().catch(()=>{play.hidden=false;play.onclick=()=>begin(second)});
}
function startAt(second,center) {
  if(center)film.scrollIntoView({block:'center'});
  requested=second;
  if (ready)begin(second);
  else if(loading.hidden){
    play.hidden=true;loading.hidden=false;
    prepare().then(()=>begin(requested));
  }
}
function startButton(){startAt(film.ended ? 0 : film.currentTime,false)}
play.onclick=startButton;
one('#watch').onclick=e=>{e.preventDefault();startAt(0,true)};
for(const c of chapters)c.onclick=()=>startAt(Number(c.dataset.second),true);
film.addEventListener('play',()=>{play.hidden=true;play.onclick=startButton;indicate()});
film.addEventListener('timeupdate',indicate);
film.addEventListener('ended',()=>{play.hidden=false;indicate()});
film.addEventListener('error',()=>{
  play.hidden=true;loading.hidden=false;
  loading.innerHTML='<a href="synora-demo.mp4">直接打开原片</a>';
});
if('IntersectionObserver' in window){
  const observer = new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting) {prepare();observer.disconnect()}
  },{rootMargin:navigator.connection?.saveData?'0px':'380px'});
  observer.observe(film);
  new IntersectionObserver(entries=>{
    if(!entries[0].isIntersecting&&!film.paused&&!document.fullscreenElement&&!film.webkitDisplayingFullscreen&&!document.pictureInPictureElement)film.pause();
  },{threshold:0}).observe(film);
}else prepare();

const screens={
 home:['床边首页与小溪语音入口','“你好小溪，我今天状态怎么样？”','首页集中显示灯带、枕头压力和雷达信号。点按说话或唤醒小溪，就能从查看设备切换到一次状态记录。','这张截图展示设备未同步时的首页。没有读数的项目以横线显示。'],
 mood:['情绪自评与放松练习选择','“你好小溪，我有点累。”','你可以用自己的话描述感受，也可以点选疲惫、紧张等状态。小溪会询问是否想听舒缓音乐或做一段正念练习，得到同意后再播放。','面部感知是可选项。你也可以只写日记，记录练习前后的压力自评。'],
 focus:['合成脑电与专注度回放界面','“你好小溪，我要开始工作了。”','开启专注模式后，小溪以这段记录的起始水平为基线。当专注指标持续回落，它会问你要不要休息。你可以选正念、音乐，也可以选「先不用」。','图中使用合成脑电回放。曲线表示相对基线的变化，不能据此判断个人认知能力。'],
 report:['模拟睡眠报告与离枕统计','“你好小溪，我昨晚睡得怎么样？”','听小溪讲昨晚的概况，或在手机上回看离枕时段和心率、呼吸趋势。报告把枕头失压与雷达离开分开记录，方便核对同一时刻发生的事。','这里展示的是模拟的一晚。离枕次数不能直接当作实际下床次数。'],
 compare:['放松练习前后感受和信号对照','这次练习，感觉如何？','页面把同一段音乐前后的压力自评、情绪记录和心率、呼吸放在一起。下次选择放松方式时，你可以回看自己更喜欢哪一种。','图中数值均为演示数据。一次前后对比无法证明练习带来的效果。']
};
const picks=all('[data-screen]'),screenImage=one('#screen'),large=one('#large');
for(const p of picks)p.onclick=()=>{
  for (const x of picks)x.setAttribute('aria-pressed',String(p===x));
  const name=p.dataset.screen, data=screens[name];
  screenImage.src='assets/'+name+'.png';screenImage.alt=data[0];
  one('#quote').textContent=data[1];one('#detail').textContent=data[2];one('#scope').textContent=data[3];
};
one('#zoom').onclick=()=>{
  one('#full').src=screenImage.src;one('#full').alt=screenImage.alt;
  large.showModal();
};
one('#close').onclick=()=>large.close();
large.onclick=event=>{if(event.target===large)large.close()};

const sensor={pad:true,radar:true};
let light=false;
function renderSignals(){
  const {pad,radar}=sensor;
  const previous=light;
  if(!pad&&!radar)light=true;
  if(pad&&radar)light=false;
  one('#pad').setAttribute('aria-checked',String(pad));
  one('#radar').setAttribute('aria-checked',String(radar));
  one('#pad span').textContent=pad?'有压力':'无压力';
  one('#radar span').textContent=radar?'有人':'无人';
  one('#simulation').classList.toggle('on',light);
  one('#light-title').textContent=light?'暖黄灯亮起':'夜灯熄灭';
  one('#reason').textContent=pad&&radar ? (previous?'枕头重新受压，雷达也确认有人。小溪熄灯，等你再次入睡。':'已经入枕，两个信号都显示有人。小溪保持安静。')
   : !pad&&!radar ? '枕头失压，雷达也确认无人。小溪点亮夜灯，全程没有语音提示。'
   : light ? '回枕还需要另一个信号确认，夜灯暂时保持亮起。'
   : radar ? '枕头失压，但雷达仍然检测到人。可能只是翻身，夜灯保持熄灭。'
   : '雷达没有检测到人，但枕头还有压力。小溪等两个信号一致后再开灯。';
}
for(const key of Object.keys(sensor))one('#'+key).onclick=()=>{sensor[key]=!sensor[key];renderSignals()};
one('#reset').onclick=()=>{sensor.pad=sensor.radar=true;light=false;renderSignals()};
