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
function gradient(a,b,x=1536,y=1920){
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
    code=Array.from(data,n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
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
// Canvas fallback HTML is not painted by the browser. Draw both groups into the PNG.
function paintGroup(selector, draw){
  const {x,y}=canvas.querySelector(selector).dataset;
  ctx.save();
  ctx.translate(Number(x),Number(y));
  try { draw(); } finally { ctx.restore(); }
}
function drawHeaderRight(){
  get('previewIp').textContent=ip;
  paintGroup('.preview-header-right',()=>{
    box(115,0,703,46,12,'#ffebec');
    write(get('previewNotice')?.textContent?.trim() || 'CẬP NHẬT QUÁ TRÌNH THEO THỜI GIAN THỰC',466,24,26,675,red);
    write('○  LICENSED & REGULATED BY',818,71,24,780,'#927b54',700,'right');
    write('Isle of Man GSC (Gambling Supervision Commission)',818,106,29,800,navy,700,'right');
    write('ISLE OF MAN • BRITISH CROWN DEPENDENCY',818,141,21,790,'#687580',700,'right','monospace');
    write(get('ipLabel').textContent,516,184,24,115,navy,700,'right');
    box(534,158,284,50,17,navy);
    write(ip,676,185,28,260,'#ffe6ad');
  });
}

function drawFooterRight(){
  get('previewReference').textContent = reference;

  paintGroup('.preview-footer-right',()=>{

    // MÃ ĐỐI SOÁT
    box(-260,81,490,122,24,'#edf6fc','#c4d7e2');
    write('MÃ ĐỐI SOÁT:',-15,119,25,450,navy);
    write(reference,-15,166,37,450,navy,700,'center','monospace');

    ctx.save();
    ctx.translate(405,140);
    ctx.rotate(-0.20);
    ctx.globalAlpha = 0.78;

    const stampColor = '#a32632';

    // VẼ 3 VÒNG TRÒN
    for(const r of [115,106,73]){
      ctx.beginPath();
      ctx.arc(0,0,r,0,2*Math.PI);
      ctx.strokeStyle = stampColor;
      ctx.lineWidth = r === 115 ? 5 : 2;
      ctx.setLineDash(r === 106 ? [5,4] : []);
      ctx.stroke();
    }

    ctx.setLineDash([]);

    // HÀM VẼ CHỮ CONG
    function curvedText(text,radius,centerAngle,fontSize,spacing,bottom=false){
      ctx.save();

      ctx.font = `bold ${fontSize}px Arial`;
      ctx.fillStyle = stampColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const chars = Array.from(text.normalize('NFC'));

      const widths = chars.map(
        char => ctx.measureText(char).width + spacing
      );

      const totalWidth = widths.reduce((a,b)=>a+b,0);
      const direction = bottom ? -1 : 1;

      let angle = centerAngle -
        direction * totalWidth / (2 * radius);

      chars.forEach((char,i)=>{
        const step = widths[i] / radius;

        angle += direction * step / 2;

        ctx.save();

        ctx.translate(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius
        );

        ctx.rotate(
          angle + (bottom ? -Math.PI/2 : Math.PI/2)
        );

        ctx.fillText(char,0,0);

        ctx.restore();

        angle += direction * step / 2;
      });

      ctx.restore();
    }

    // CHỮ CONG PHÍA TRÊN
    curvedText(
      'CHỨNG THỰC AN TOÀN',
      89,
      -Math.PI/2,
      15,
      2.5
    );

    // CHỮ CONG PHÍA DƯỚI
    curvedText(
      'ISLE OF MAN GSC',
      89,
      Math.PI/2,
      15,
      2.5,
      true
    );

    // NỘI DUNG BÊN TRONG
    write('GSC',0,-46,30,55,stampColor);
    write('★',0,48,23,50,stampColor);

    // KHUNG CHỮ NGANG
    box(-101,-22,202,44,6,'white',stampColor,3);

    write(
      'XÁC THỰC QUY TRÌNH',
      0,2,20,190,stampColor
    );

    ctx.restore();

    // CHỨC DANH
    write(
      'GIÁM ĐỐC THẨM ĐỊNH QUỐC TẾ',
      838,220,24,465,navy,700,'right'
    );
  });
}
function render(){
  const site=get('site').value.trim()||'V79';
  const done=labels.map((_,i)=>get('status'+i).selectedIndex);
  const count=done.reduce((a,b)=>a+b,0);
  const missing=done.flatMap((v,i)=>v?[]:[i+1]);
  ctx.fillStyle=gradient('#ffffff','#edf3fa');
  ctx.fillRect(0,0,1536,1920);
  box(24,22,1488,1876,46,'#ffffff50',navy,5);
  box(44,43,1448,1834,30,'#ffffff40','#b8c3cb');
  box(76,79,152,98,22,gradient('#029dc7','#103354',200,180));
  write(site,152,130,50,136,'white');
  write('VIP PORTAL',248,105,22,210,blue,700,'left','"Courier New", "Liberation Mono", monospace');
  write('HỆ THỐNG '+site,248,144,28,320,navy,700,'left');
  box(76,205,265,56,28,'#e8f7ff','#b5d3df');
  write(get('old').value+'   →   '+site,208,235,26,238,blue);
  drawHeaderRight();
  box(76,282,1384,2,0,'#d3dee6');
  box(76,308,1384,158,30,'#eaf6ff','#c4d7e2');
  write('CHỨNG THỰC CHUYỂN ĐỔI VIP '+site,768,363,54,1320);
  write('Xác nhận điều kiện kích hoạt đặc quyền hội viên & giải ngân liên máy chủ',768,425,34,1320,navy,400);
  box(69,510,1398,808,32,'#f6fbff','#dbe6eb');
  labels.forEach((label,i)=>{
    const y=529+i*194, ok=done[i], color=ok?green:red;
    box(85,y,1366,180,24,'white','#d5e2e8');
    box(107,y+62,56,56,28,ok?'#009645':'#d52730');
    if(ok)tick(135,y+90,'white');else write('−',135,y+92,39,45,'white');
    write('Bước '+(i+1)+': '+label+(i===0?' '+site:'')+':',195,y+52,36,1160,'#0c1825',700,'left');
    box(195,y+95,822,61,13,'#fbfdff','#6392aa');
    const value=get('value'+i).value.trim();
    write(value,606,y+127,34,790);
    box(1054,y+53,366,74,31,ok?'#ddffea':'#ffe2e6',ok?'#b3ebcf':'#f4cdd4');
    write(i===3?'VNĐ':states[ok],1237,y+91,34,345,color);
  });
  const [date,time]=get('date').value.split('T');
  write('Ngày gửi phê duyệt:',80,1387,34,330,navy,700,'left');
  box(438,1355,275,61,14,'white','#8ca4b2');
  box(738,1355,224,61,14,'white','#8ca4b2');
  write(date?date.split('-').reverse().join('/'):'____/____/____',575,1387,34,252,navy,400);
  write(time?time.length===5?time+':00':time:'__:__:__',850,1387,34,205,navy,400);
  box(1045,1355,414,61,30,'#e2fff1','#91cfb2');
  tick(1093,1387,green);
  write('Hoàn thành '+count+' / 4',1276,1387,35,315,'#00683d');
  box(78,1445,1380,18,9,'#d6e4f3');
  if(count)box(78,1445,345*count,18,9,'#009760');
  if(missing.length){
    box(78,1492,1380,68,33,'#ffe8eb','#efcbd2');
    write('Thực hiện '+(missing.length>1?'các ':'')+'bước '+missing.join(', ')+' để tiếp tục quy trình chuyển đổi & giải ngân VIP.',768,1527,34,1320,red);
  }
  box(78,1594,1380,2,0,'#d3dee6');
  if(qr.naturalWidth)ctx.drawImage(qr,88,1620,231,231);
  drawFooterRight();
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
