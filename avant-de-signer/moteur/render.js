// node render.js planche|video episode.json dossier [part total]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const [,,mode,ep,out,a=0,b=1]=process.argv;
const types={html:'text/html',js:'text/javascript',json:'application/json',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{
  const f=q.url=='/episode.json'?ep:q.url=='/voix.json'?path.join(out,'voix.json'):path.join(__dirname,q.url);
  if(!fs.existsSync(f)){r.statusCode=404;return r.end()}
  r.setHeader('content-type',types[f.split('.').pop()]||'');r.end(fs.readFileSync(f));
}).listen(0,async()=>{
  const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const fail=async m=>{console.error('ERREUR',m);await br.close();process.exit(1)};
  const p=await br.newPage();p.on('pageerror',e=>console.error('ERREUR page',e.message));
  await p.goto(`http://localhost:${srv.address().port}/studio.html`);
  if(!await p.waitForFunction('window.ready',null,{timeout:30000}).catch(()=>0))return fail('le studio ne démarre pas');
  const buf=u=>Buffer.from(u.split(',')[1],'base64');
  const inf=await p.evaluate(()=>init());if(inf.er)return fail('\n'+inf.er.join('\n'));
  if(mode=='planche'){
    fs.writeFileSync(path.join(out,'plans.json'),JSON.stringify(inf));let i=0;
    for(const s of inf.shots){const f=Math.floor((s[0]+(s[1]-s[0])*.72)*25);fs.writeFileSync(path.join(out,'plans',String(i++).padStart(2,'0')+'.jpg'),buf(await p.evaluate(f=>frame(f),f)))}
    fs.writeFileSync(path.join(out,'couverture.png'),buf(await p.evaluate(()=>cover())));console.log(i,'plans');
  }else{
    const n=inf.frames,A=Math.floor(n*a/b),B=Math.floor(n*(+a+1)/b);
    const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-r','25','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-threads','1',path.join(out,`seg${a}.mp4`)]);
    for(let f=A;f<B;f++)if(!ff.stdin.write(buf(await p.evaluate(f=>frame(f),f))))await new Promise(r=>ff.stdin.once('drain',r));
    ff.stdin.end();const c=await new Promise(r=>ff.on('close',r));if(c)return fail('ffmpeg '+c);console.log('segment',a,'ok');
  }
  await br.close();process.exit(0);
});
