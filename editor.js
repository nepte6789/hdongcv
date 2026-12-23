'use strict';
const get = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const qr = new Image();
const labels = ['Tên tài khoản','Tài khoản liên kết máy chủ quốc tế','Tài khoản mới phát sinh giao dịch','Chuyển VIP thành công nhận được'];
const states = ['Chưa hoàn thành','Hoàn thành'];
labels.forEach((title,i)=>{
  get('steps').insertAdjacentHTML('beforeend',
    `<label>Bước ${i+1} · ${title}<input maxlength="28" id="value${i}" ${i===3?'inputmode="numeric"':''}></label>
    <label>Trạng thái bước ${i+1}<select id="status${i}"><option>${states[0]}</option><option>${states[1]}</option></select></label>`);
  get('status'+i).selectedIndex = Number(i<2);
});
get('date').value = new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,19);
const navy='#142e42', green='#01884a', red='#b42129', blue='#16668b';
function box(x,y,w,h,r,fill,line,width=2){
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
  ctx.fillStyle=fill;
  ctx.fill();
  if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke()}
}
function write(str,x,y,size,max,color=navy,weight=700,align='center',font='Arial, "Liberation Sans"'){
  do {ctx.font=weight+' '+size--+'px '+font} while(ctx.measureText(str).width>max && size>12);
  ctx.fillStyle=color;
  ctx.textAlign=align;
  ctx.textBaseline='middle';
  ctx.fillText(str,x,y,max);
}
function gradient(a,b,x=1080,y=1920){
  const g=ctx.createLinearGradient(0,0,x,y);
  g.addColorStop(0,a);g.addColorStop(1,b);
  return g;
}
function tick(x,y,color){
  ctx.beginPath();
  ctx.moveTo(x-12,y);ctx.lineTo(x-4,y+8);ctx.lineTo(x+13,y-10);
  ctx.strokeStyle=color;ctx.lineWidth=5;ctx.stroke();
}
function nextCode(bytes, previous){
  let code;
  do {
    const data=crypto.getRandomValues(new Uint8Array(bytes));
    code='DEMO-'+Array.from(data,n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
  } while(code===previous);
  return code;
}
let ip=nextCode(3), reference=nextCode(6);
get('newCodes').onclick=()=>{
  ip=nextCode(3,ip);
  reference=nextCode(6,reference);
  render();
  message.textContent='';
};
function render(){
  const site=get('site').value.trim()||'V79';
  const done=labels.map((_,i)=>get('status'+i).selectedIndex);
  const count=done.reduce((a,b)=>a+b,0);
  const missing=done.flatMap((v,i)=>v?[]:[i+1]);
  ctx.fillStyle=gradient('#ffffff','#edf3fa');
  ctx.fillRect(0,0,1080,1920);
  box(24,22,1032,1876,46,'#ffffff50',navy,5);
  box(44,43,992,1834,30,'#ffffff40','#b8c3cb');
  box(76,79,152,98,22,gradient('#029dc7','#103354',200,180));
  write(site,152,130,50,136,'white');
  write('VIP PORTAL',248,105,22,210,blue,700,'left','"Courier New", "Liberation Mono", monospace');
  write('HỆ THỐNG '+site,248,144,28,320,navy,700,'left');
  box(76,205,265,56,28,'#e8f7ff','#b5d3df');
  write(get('old').value+'   →   '+site,208,235,26,238,blue);
  write('BẢN XEM TRƯỚC',1000,92,25,430,'#886c3e',700,'right');
  write('CHƯA XÁC THỰC',1000,143,35,430,red,700,'right');
  write('MÃ IP:',700,227,25,115,navy,700,'right');
  box(718,198,284,56,17,navy);
  write(ip,860,228,29,260,'#ffe6ad');
  box(76,282,928,2,0,'#d3dee6');
  box(76,308,928,158,30,'#eaf6ff','#c4d7e2');
  write('CHỨNG THỰC CHUYỂN ĐỔI VIP '+site,540,363,43,890);
  write('Xác nhận điều kiện kích hoạt đặc quyền hội viên & giải ngân liên máy chủ',540,418,26,890,navy,400);
  box(69,510,942,808,32,'#f6fbff','#dbe6eb');
  labels.forEach((label,i)=>{
    const y=529+i*194, ok=done[i], color=ok?green:red;
    box(85,y,910,180,24,'white','#d5e2e8');
    box(107,y+23,56,56,28,ok?'#009645':'#d52730');
    if(ok)tick(135,y+51,'white');else write('−',135,y+53,39,45,'white');
    write('Bước '+(i+1)+': '+label+(i===0?' '+site:'')+':',181,y+52,31,790,'#0c1825',700,'left');
    box(181,y+95,488,61,13,'#fbfdff','#6392aa');
    const value=get('value'+i).value.trim();
    write(value,425,y+127,29,460);
    box(686,y+95,287,61,31,ok?'#ddffea':'#ffe2e6',ok?'#b3ebcf':'#f4cdd4');
    write(i===3?'VNĐ':states[ok],829,y+127,28,266,color);
  });
  const [date,time]=get('date').value.split('T');
  write('Ngày gửi phê duyệt:',80,1387,27,265,navy,700,'left');
  box(352,1355,188,61,14,'white','#8ca4b2');
  box(550,1355,145,61,14,'white','#8ca4b2');
  write(date?date.split('-').reverse().join('/'):'____/____/____',446,1387,27,171,navy,400);
  write(time?time.length===5?time+':00':time:'__:__:__',622,1387,26,131,navy,400);
  box(721,1355,282,61,30,'#e2fff1','#91cfb2');
  tick(751,1387,green);
  write('Hoàn thành '+count+' / 4',881,1387,26,226,'#00683d');
  box(78,1445,924,18,9,'#d6e4f3');
  if(count)box(78,1445,231*count,18,9,'#009760');
  if(missing.length){
    box(78,1492,924,68,33,'#ffe8eb','#efcbd2');
    write('Thực hiện '+(missing.length>1?'các ':'')+'bước '+missing.join(', ')+' để tiếp tục quy trình chuyển đổi & giải ngân VIP.',540,1527,26,888,red);
  }
  box(78,1594,924,2,0,'#d3dee6');
  if(qr.naturalWidth)ctx.drawImage(qr,88,1620,231,231);
  write('MÃ ĐỐI SOÁT:',355,1706,25,360,navy,700,'left');
  write(reference,355,1751,29,360,navy,700,'left','"Courier New", "Liberation Mono", monospace');
  ctx.save();
  ctx.translate(864,1738);
  ctx.rotate(-0.17);
  box(-108,-108,216,216,108,'transparent',red,5);
  box(-97,-97,194,194,97,'transparent',red,2);
  write('BẢN MẪU',0,-57,22,150,red);
  box(-134,-28,268,56,8,'#fffafa',red,4);
  write('CHƯA XÁC THỰC',0,2,26,249,red);
  write('DEMO',0,61,23,126,red);
  ctx.restore();
}
const message=document.querySelector('output');
document.querySelector('form').oninput=()=>{message.textContent='';render()};
document.querySelector('form').onsubmit=e=>e.preventDefault();
qr.onload=()=>{render();get('copy').disabled=false};
qr.onerror=()=>message.textContent='Không tải được ảnh QR.';
qr.src='qr.webp';
render();
get('copy').onclick=async()=>{
  try{
    const png=new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(),'image/png'));
    await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);
    message.textContent='Đã sao chép hình ảnh.';
  }catch{
    message.textContent='Không thể sao chép tự động. Nhấn chuột phải vào ảnh và chọn Sao chép hình ảnh.';
  }
};
