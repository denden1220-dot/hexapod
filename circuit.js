// 電路與程式的規則（不含畫面）：接線、程式文字、每個腳位的輸出、故障題
const CIR=(()=>{
// [L298N 端子, ESP32 腳位, 顏色]，和 hexapod_esp32.ino、DECK.wiring() 一致
const WIRES=[['5V','VIN','#c8382c'],['GND','GND','#2b3032'],['ENA',13,'#dd8a12'],['IN1',27,'#3c9a55'],['IN2',26,'#3576bd'],['IN3',25,'#8353b0'],['IN4',33,'#1e97a0'],['ENB',32,'#c23f78']];
const PIN={ENA:13,IN1:27,IN2:26,IN3:25,IN4:33,ENB:32},CMD={F:['前進',1,1],B:['後退',-1,-1],L:['左轉',-1,1],R:['右轉',1,-1],S:['停止',0,0]};
const code=({name='HEX-01',speed=180}={})=>`// 仿生六足機器人：ESP32（WROOM-32）＋ L298N
// 開發板選「ESP32 Dev Module」。手機用藍牙序列埠 App 傳 F B L R S，1、2 用來校正左右腳
#include "BluetoothSerial.h"
BluetoothSerial BT;

const char* NAME = "${name}";       // 每組改成自己的編號，避免連錯
const int ENA = 13, IN1 = 27, IN2 = 26;  // 左馬達
const int ENB = 32, IN3 = 25, IN4 = 33;  // 右馬達
const int SPEED = ${speed};             // 0 到 255

// 1 前進，-1 後退，0 停止
void drive(int left, int right) {
  digitalWrite(IN1, left > 0);
  digitalWrite(IN2, left < 0);
  digitalWrite(IN3, right > 0);
  digitalWrite(IN4, right < 0);
  analogWrite(ENA, left != 0 ? SPEED : 0);
  analogWrite(ENB, right != 0 ? SPEED : 0);
}

// 校正左右腳：只轉一點點就停
void nudge(int left, int right) {
  drive(left, right);
  delay(60);
  drive(0, 0);
}

void setup() {
  int pins[] = {ENA, IN1, IN2, IN3, IN4, ENB};
  for (int i = 0; i < 6; i++) pinMode(pins[i], OUTPUT);
  drive(0, 0);
  BT.begin(NAME);
}

void loop() {
  if (!BT.hasClient()) {               // 藍牙斷線就停車，沒讀完的指令也丟掉
    drive(0, 0);
    while (BT.available()) BT.read();
  } else if (BT.available()) {
    char c = BT.read();
    switch (c) {
      case 'F': drive(1, 1);   break;  // 前進
      case 'B': drive(-1, -1); break;  // 後退
      case 'L': drive(-1, 1);  break;  // 左轉
      case 'R': drive(1, -1);  break;  // 右轉
      case 'S': drive(0, 0);   break;  // 停止
      case '1': nudge(1, 0);   break;  // 左邊轉一點
      case '2': nudge(0, 1);   break;  // 右邊轉一點
    }
  }
  delay(5);
}
`;
const LINES=code().split('\n'),at=s=>LINES.findIndex(l=>l.trim().startsWith(s));
/* 接線步驟。3D 零件依 at 逐一出現 */
const steps=b=>[
['放好四種零件',`先關掉電池盒開關、拔掉 USB，再開始接線。畫面是從機器人後方往前看，左馬達在左邊，右馬達在右邊。馬達先平放在桌上，軸朝上，不用做支架。`,['ESP32 開發板，30 腳','L298N 馬達驅動板','TT 減速馬達 2 顆',`電池盒：${b.name}`]],
['拔掉兩個跳帽','L298N 的 ENA、ENB 出廠時插著跳帽，馬達會一直全速。拔掉才能用程式調速。',['拔掉 ENA、ENB 的跳帽','各露出兩根針，只接標示 ENA、ENB 的那根。另一根是 5 V，接錯會燒壞 ESP32，先用電表量','「5V 致能」跳帽要留著']],
['接兩顆馬達','每顆馬達兩條線，鎖進同一側的藍色端子。方向相反時，對調同一顆馬達的兩條線就好。',['人站在機器人後面、面向前方，左手邊就是左馬達','左馬達接 OUT1、OUT2','右馬達接 OUT3、OUT4','鎖好後輕拉，不能鬆脫']],
['接 5 V 和共地','ESP32 的電由 L298N 供應。兩塊板子的 GND 一定要相接，控制訊號才有共同的基準。',['L298N 的 5V 到 ESP32 的 VIN，紅線','L298N 的 GND 到 ESP32 的 GND，黑線']],
['接左馬達的控制線','ENA 決定快慢，IN1、IN2 決定方向。',['ENA 到 13，橘線','IN1 到 27，綠線','IN2 到 26，藍線']],
['接右馬達的控制線','和左邊相同的三條線。六條控制線加兩條電源線，都在 ESP32 的同一排。',['IN3 到 25，紫線','IN4 到 33，青線','ENB 到 32，桃紅線']],
['接電池','開關保持關閉再接線。正負極接反會燒掉 L298N，鎖緊前再看一次。',['電池盒的紅線到 12V 端子','黑線到 GND 端子，和 ESP32 的黑線鎖在一起','線都鎖好，最後才裝電池。先看盒子裡的 ＋、－ 記號，裝反會短路']],
['上傳程式','電池開關關著，才插 USB。上傳完先拔 USB。',['電池盒開關保持關閉','插上 USB 線，ESP32 的燈會亮','照「控制」頁把程式傳進去','上傳成功後，拔掉 USB']],
['開電池，用手機連線','先把機器人架高，讓腳懸空，再打開開關。',['打開電池開關，兩塊板子的燈都要亮','Android 手機連上自己的機器人名稱','按 F，兩側都往前轉，才放到桌上']]];
/* 故障題：s 看到的現象，a 原因，why 怎麼修 */
const BUGS=[
{id:'swap',s:'按「前進」，機器人在原地左轉。按「左轉」，反而往前走。',a:'左馬達的兩條線接反了',why:'左馬達轉的方向永遠和程式相反。把 OUT1、OUT2 的兩條線對調，不用改程式。'},
{id:'cross',s:'前進、後退都正常，但按「左轉」會右轉，按「右轉」會左轉。',a:'左、右馬達接到對方的端子',why:'左馬達接到 OUT3、OUT4，右馬達接到 OUT1、OUT2。兩顆馬達的線要互換。'},
{id:'gnd',s:'打開電池開關，L298N 的燈亮了，ESP32 的燈不亮，按什麼都沒反應。',a:'L298N 和 ESP32 的 GND 沒有相接',why:'電流從 5V 流進 VIN 後沒有路可以回來。把黑線接回 ESP32 的 GND。'},
{id:'jump',s:'前進時一直往右偏。把程式的 SPEED 調小，左馬達還是全速。',a:'ENA 的跳帽沒有拔掉',why:'跳帽讓 ENA 一直是高電位，程式管不到左馬達的速度。拔掉跳帽，把 ENA 接到 13。'},
{id:'pin',s:'按「前進」，左馬達不動。按「後退」，兩顆馬達都正常。',a:'IN1 的線插錯腳位',why:'綠線插在 14，程式控制的是 27。IN1 一直是低電位，左馬達就只能後退。把綠線改插 27。'},
{id:'low',s:'不動的時候一切正常，一按「前進」就斷線，ESP32 重新開機。',a:'電池電壓太低',why:'馬達啟動時電壓再往下掉，5 V 撐不住。換上充飽的電池，或改用電壓足夠的電池。'},
{id:'lost',s:'遙控都正常。但手機一斷線，機器人就一直往前走，停不下來。',a:'程式少了「斷線就停車」那一行',why:'接線沒有問題。loop 裡要有 if (!BT.hasClient())，斷線時才會停。'}];
/* 一個指令送進來，每個腳位與馬達會怎樣。link：手機是否連線 */
function run(cmd,{speed=180,bug='',link=true,weak=false}={}){
if(!link&&bug!=='lost')cmd='S';
const[,l,r]=CMD[cmd],low=weak||bug==='low',esp=bug!=='gnd',reset=esp&&low&&cmd!=='S'&&speed>0;
const on=esp&&!reset,pin={IN1:on&&l>0?1:0,IN2:on&&l<0?1:0,IN3:on&&r>0?1:0,IN4:on&&r<0?1:0,ENA:on&&l?speed:0,ENB:on&&r?speed:0};
// L298N 端子實際收到的訊號
const a=bug==='pin'?0:pin.IN1,ea=bug==='jump'?255:pin.ENA;let L=(a-pin.IN2)*ea,R=(pin.IN3-pin.IN4)*pin.ENB;
if(bug==='swap')L=-L;if(bug==='cross')[L,R]=[R,L];L=L||0;R=R||0;
const lines=!on?[]:!link&&bug!=='lost'?[at('if (!BT.hasClient'),...drv()]:[at(`case '${cmd}'`),...drv()];
return{cmd,esp,reset,pin,L,R,lines,move:move(L,R)};}
const drv=()=>{const i=at('digitalWrite(IN1');return[0,1,2,3,4,5].map(k=>i+k);};
function move(L,R){if(!L&&!R)return'不動';const s=Math.sign;if(L&&R){if(s(L)!==s(R))return L<0?'原地左轉':'原地右轉';const d=Math.abs(L)-Math.abs(R),w=L>0?'前進':'後退';return Math.abs(d)<8?w:w+(d>0?'，往右偏':'，往左偏');}
return L?(L>0?'只有左側動，往右轉':'只有左側後退'):(R>0?'只有右側動，往左轉':'只有右側後退');}
return{WIRES,PIN,CMD,code,steps,BUGS,run,move};})();
if(typeof module!=='undefined')module.exports=CIR;
