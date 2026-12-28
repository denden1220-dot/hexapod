// 電路與程式的規則（不含畫面）：接線、程式文字、每個腳位的輸出、故障題
const CIR=(()=>{
/* ESP32 的電由自己的電池板用 USB 線供應，所以 L298N 的 5V 端子不接 */
// [L298N 端子, ESP32 腳位, 顏色]，和 hexapod_esp32.ino、DECK.wiring() 一致
const WIRES=[['GND','GND','#2b3032'],['ENA',13,'#dd8a12'],['IN1',27,'#3c9a55'],['IN2',26,'#3576bd'],['IN3',25,'#8353b0'],['IN4',33,'#1e97a0'],['ENB',32,'#c23f78']];
const PIN={ENA:13,IN1:27,IN2:26,IN3:25,IN4:33,ENB:32},CMD={F:['前進',1,1],B:['後退',-1,-1],L:['左轉',-1,1],R:['右轉',1,-1],S:['停止',0,0]};
const code=({name='HEX-01',speed=180}={})=>`// 仿生六足機器人：ESP32（WROOM-32）＋ L298N
// 開發板選「ESP32 Dev Module」。手機用藍牙序列埠 App 傳 F B L R S，1、2 用來校正左右腳
#include "BluetoothSerial.h"
BluetoothSerial BT;

const char* NAME = "${name}";       // 每組改成自己的編號，避免連錯
const int ENA = 13, IN1 = 27, IN2 = 26;  // 左馬達
const int ENB = 32, IN3 = 25, IN4 = 33;  // 右馬達
const int SPEED = ${speed};             // 0 到 255
const int L_DIR = 1, R_DIR = 1;    // 往反方向轉，就把那一邊改成 -1

// 1 前進，-1 後退，0 停止
void drive(int left, int right) {
  left *= L_DIR;
  right *= R_DIR;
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
/* 網頁遙控版：和 2_make_files/hexapod_esp32_wifi 相同 */const wifi=({name='HEX-01'}={})=>`// 仿生六足機器人：ESP32（WROOM-32）＋ L298N，手機網頁遙控版，iPhone、Android 都能用
// 開發板選「ESP32 Dev Module」。手機連上機器人自己的 Wi-Fi，用瀏覽器打開 192.168.4.1
#include <WiFi.h>
#include <WebServer.h>
#include <Ticker.h>
WebServer web(80);
Ticker guard;                      // 每 0.1 秒檢查一次要不要停車

const char* NAME = "${name}";       // Wi-Fi 名稱，每組改成自己的編號，避免連錯
const char* PASS = "12345678";     // Wi-Fi 密碼，每組自己改，至少 8 個英文或數字
const int ENA = 13, IN1 = 27, IN2 = 26;  // 左馬達
const int ENB = 32, IN3 = 25, IN4 = 33;  // 右馬達
int speed = 180;                   // 0 到 255，網頁的滑桿可以改
const int L_DIR = 1, R_DIR = 1;    // 往反方向轉，就把那一邊改成 -1
volatile unsigned long last = 0;   // 上一次收到手機指令的時間

// 手機看到的遙控頁
const char PAGE[] = R"html(<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>六足遙控</title><style>
body{font:20px sans-serif;margin:0 auto;padding:12px;max-width:420px;text-align:center;color:#1b2322;background:#fff}
#pad{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}
button{font:inherit;font-weight:700;min-height:84px;border:2px solid #14594a;border-radius:8px;background:#fff;color:#14594a;touch-action:manipulation;-webkit-user-select:none;user-select:none}
button.on{background:#14594a;color:#fff}#more button{min-height:56px;padding:0 14px}input{width:100%;height:44px}
</style></head><body><p id="say">連線中</p><div id="pad">
<i></i><button data-k="F">前進</button><i></i>
<button data-k="L">左轉</button><button data-k="S">停止</button><button data-k="R">右轉</button>
<i></i><button data-k="B">後退</button><i></i></div>
<label>速度 <span id="n">180</span><input id="v" type="range" min="0" max="255" step="5" value="180"></label>
<div id="more">
<button data-o="1">左邊轉一點</button> <button data-o="2">右邊轉一點</button>
</div><script>
let now='S',once='';const $=i=>document.getElementById(i),all=document.querySelectorAll('button');
const show=()=>all.forEach(b=>b.classList.toggle('on',b.dataset.k===now));
all.forEach(b=>b.onclick=()=>{if(b.dataset.k)now=b.dataset.k;else{if('12'.includes(b.dataset.o))now='S';once=b.dataset.o;}show();});
$('v').oninput=()=>$('n').textContent=$('v').value;
document.onvisibilitychange=()=>{if(document.hidden){now='S';once='';show();}else if(!run)send();};
let run=0;async function send(){run=1;const off=document.hidden,k=once||now,a=new AbortController(),t=setTimeout(()=>a.abort(),1000);once='';
try{const r=await fetch('/c?k='+k+'&v='+$('v').value,{signal:a.signal,cache:'no-store'});if(!r.ok)throw 0;$('say').textContent='已連線';}
catch(e){now='S';show();$('say').textContent='斷線了，機器人會自己停';}
clearTimeout(t);if(off&&document.hidden)run=0;else setTimeout(send,150);}
show();send();
</script></body></html>)html";

// 1 前進，-1 後退，0 停止
void drive(int left, int right) {
  left *= L_DIR;
  right *= R_DIR;
  digitalWrite(IN1, left > 0);
  digitalWrite(IN2, left < 0);
  digitalWrite(IN3, right > 0);
  digitalWrite(IN4, right < 0);
  analogWrite(ENA, left != 0 ? speed : 0);
  analogWrite(ENB, right != 0 ? speed : 0);
}

// 校正左右腳：只轉一點點就停
void nudge(int left, int right) {
  drive(left, right);
  delay(60);
  drive(0, 0);
}

// 手機每 0.15 秒傳一次現在按的鍵
void command() {
  last = millis();
  String k = web.arg("k");
  if (web.hasArg("v")) speed = constrain(web.arg("v").toInt(), 0, 255);
  switch (k.length() == 1 ? k[0] : 'S') {
    case 'F': drive(1, 1);   break;  // 前進
    case 'B': drive(-1, -1); break;  // 後退
    case 'L': drive(-1, 1);  break;  // 左轉
    case 'R': drive(1, -1);  break;  // 右轉
    case 'S': drive(0, 0);   break;  // 停止
    case '1': nudge(1, 0);   break;  // 左邊轉一點
    case '2': nudge(0, 1);   break;  // 右邊轉一點
    default:  drive(0, 0);           // 看不懂的字，先停車
  }
  web.send(200, "text/plain", "ok");
}

// 0.8 秒沒收到指令就停車。用計時器檢查，網頁卡住時也會停
// 這裡只關動力、不動方向腳位，和 drive() 同時跑也不會讓馬達轉錯邊
void stopIfLost() {
  if ((long)(millis() - last) > 800) {
    analogWrite(ENA, 0);
    analogWrite(ENB, 0);
  }
}

void setup() {
  int pins[] = {ENA, IN1, IN2, IN3, IN4, ENB};
  for (int i = 0; i < 6; i++) pinMode(pins[i], OUTPUT);
  drive(0, 0);
  WiFi.softAP(NAME, PASS, 1, 0, 1);  // 最後的 1：一次只讓一支手機連
  web.on("/", []() { web.send(200, "text/html; charset=utf-8", PAGE); });
  web.on("/c", command);
  web.begin();
  guard.attach_ms(100, stopIfLost);
}

void loop() {
  web.handleClient();
  delay(2);
}
`;
/* 先測板子：板上的小燈一亮一暗。和 2_make_files/test_led 相同 */const led=()=>`// 第一份測試程式：板子和電腦通不通
// 板上的小燈每 0.5 秒亮、暗一次。有些板子沒有接在 2 的小燈，就看 Serial Monitor 有沒有出現字
const int LED = 2;

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  Serial.println("ON");
  delay(500);
  digitalWrite(LED, LOW);
  Serial.println("OFF");
  delay(500);
}
`;
/* 測馬達方向：左、右輪流往前、往後。和 2_make_files/test_motor 相同 */const spin=()=>`// 第二份測試程式：兩顆馬達會不會轉、方向對不對。不用手機
// 開機後等 3 秒，左馬達往前、往後，再換右馬達，一直重複
const int ENA = 13, IN1 = 27, IN2 = 26;  // 左馬達
const int ENB = 32, IN3 = 25, IN4 = 33;  // 右馬達
const int SPEED = 180;             // 0 到 255
const int L_DIR = 1, R_DIR = 1;    // 往反方向轉，就把那一邊改成 -1

// 1 前進，-1 後退，0 停止
void drive(int left, int right) {
  left *= L_DIR;
  right *= R_DIR;
  digitalWrite(IN1, left > 0);
  digitalWrite(IN2, left < 0);
  digitalWrite(IN3, right > 0);
  digitalWrite(IN4, right < 0);
  analogWrite(ENA, left != 0 ? SPEED : 0);
  analogWrite(ENB, right != 0 ? SPEED : 0);
}

// 轉 2 秒，停 1 秒，並在 Serial Monitor 印出現在該怎麼轉
void test(const char* say, int left, int right) {
  Serial.println(say);
  drive(left, right);
  delay(2000);
  drive(0, 0);
  delay(1000);
}

void setup() {
  int pins[] = {ENA, IN1, IN2, IN3, IN4, ENB};
  for (int i = 0; i < 6; i++) pinMode(pins[i], OUTPUT);
  drive(0, 0);
  Serial.begin(115200);
  delay(3000);
}

void loop() {
  test("LEFT  forward", 1, 0);
  test("LEFT  back", -1, 0);
  test("RIGHT forward", 0, 1);
  test("RIGHT back", 0, -1);
}
`;
const LINES=code().split('\n'),at=s=>LINES.findIndex(l=>l.trim().startsWith(s));
/* 接線步驟：[標題, 為什麼, 一行一件事, 手冊用的代號]。沒寫代號就是第幾步，3D 零件依 at 逐一出現 */
const steps=b=>[
['放好五種零件',`先關掉兩個電池的開關、拔掉 USB，再開始接線。畫面是從機器人後方往前看，左馬達在左邊，右馬達在右邊。馬達先平放在桌上，軸朝上，不用做支架。`,['ESP32 開發板，30 腳','L298N 馬達驅動板','TT 減速馬達 2 顆',`${b.name}，給馬達用`,'18650 單節電池板，給 ESP32 用']],
['拔掉兩個跳帽','L298N 的 ENA、ENB 出廠時插著跳帽，馬達會一直全速。拔掉才能用程式調速。',['拔掉 ENA、ENB 的跳帽','各露出兩根針，只接標示 ENA、ENB 的那根。另一根是 5 V，接錯會燒壞 ESP32，先用電表量','「5V 致能」跳帽要留著，L298N 自己的晶片靠它供電']],
['接兩顆馬達','每顆馬達兩條線，鎖進同一側的藍色端子。方向相反不用擔心，後面有一頁專門測。',['人站在機器人後面、面向前方，左手邊就是左馬達','左馬達接 OUT1、OUT2','右馬達接 OUT3、OUT4','鎖好後輕拉，不能鬆脫']],
['接共地','兩塊板子各用各的電池，GND 還是一定要相接，控制訊號才有共同的 0 伏特。分開供電是因為馬達一啟動，電壓會突然往下掉，共用電池時 ESP32 可能重新開機。',['L298N 的 GND 到 ESP32 的 GND，黑線','L298N 的 5V 端子空著，不要接到 ESP32']],
['接左馬達的控制線','ENA 決定快慢，IN1、IN2 決定方向。',['ENA 到 13，橘線','IN1 到 27，綠線','IN2 到 26，藍線']],
['接右馬達的控制線','和左邊相同的三條線。六條控制線加一條共地線，都在 ESP32 的同一排。',['IN3 到 25，紫線','IN4 到 33，青線','ENB 到 32，桃紅線']],
['接電源供應器',`第一次通電先不用電池。電源供應器可以限制電流，線接錯時會自動壓低，板子比較不會燒掉。`,['輸出先關著。電壓調 7.4 V，限流調 1 A','紅線到 12V 端子','黑線到 GND 端子，和 ESP32 的黑線鎖在一起','端子鎖緊，兩條線不能互相碰到'],'ps'],
['上傳馬達測試程式','ESP32 只有一個 USB 孔，測試時由電腦供電，走路時接電池板。',['電源供應器的輸出關著','插上電腦的 USB 線，ESP32 的燈會亮','複製下面的馬達測試程式，照「程式」的方法上傳','USB 線先不要拔'],8],
['開電源，看馬達轉',`馬達測試程式會讓左馬達往前、往後，再換右馬達。正常時電流只有零點幾安培。`,['按下電源供應器的輸出，同時看電流','電流一下子頂到 1 A，馬上關掉，找接錯或碰在一起的線','看左、右馬達有沒有照順序轉','方向相反，到「馬達方向」頁修正'],'spin'],
['換成遙控程式和馬達電池','兩顆馬達都往前轉，才換成遙控程式和電池。正負極接反會燒掉 L298N，鎖緊前再看一次。',['關掉電源供應器，把「程式」頁的遙控程式傳進 ESP32','方向是改程式修好的，遙控程式的 L_DIR、R_DIR 也要改成一樣','拆下電源供應器的紅、黑兩條線','電池盒的紅線到 12V，黑線到 GND','開關關著，最後才裝電池。先看盒子裡的 ＋、－ 記號，裝反會短路'],7],
['開電池，用手機連線','把機器人架高，讓腳懸空，再打開開關。先開 ESP32，再開馬達，馬達才不會亂動。有些電池板用電太少會自動關掉，ESP32 的燈熄了就再按一次開關。',['拔掉電腦的 USB，短 USB 線接電池板和 ESP32','先開電池板，ESP32 的燈要亮','再開馬達電池，L298N 的燈要亮','手機連上自己的機器人名稱','按前進（F），兩側都往前轉，才放到桌上'],9]];
/* 故障題：s 看到的現象，a 原因，why 怎麼修 */
const BUGS=[
{id:'swap',s:'按「前進」，機器人在原地左轉。按「左轉」，反而往前走。',a:'左馬達的兩條線接反了',why:'左馬達轉的方向永遠和程式相反。把 OUT1、OUT2 的兩條線對調，不用改程式。'},
{id:'cross',s:'前進、後退都正常，但按「左轉」會右轉，按「右轉」會左轉。',a:'左、右馬達接到對方的端子',why:'左馬達接到 OUT3、OUT4，右馬達接到 OUT1、OUT2。兩顆馬達的線要互換。'},
{id:'gnd',s:'兩塊板子的燈都亮，手機也連得上，但按什麼馬達都不動。',a:'L298N 和 ESP32 的 GND 沒有相接',why:'兩邊各用各的電池，沒有共同的 0 伏特，L298N 就讀不到訊號。把黑線接回 ESP32 的 GND。'},
{id:'jump',s:'前進時一直往右偏。把程式的 SPEED 調小，左馬達還是全速。',a:'ENA 的跳帽沒有拔掉',why:'跳帽讓 ENA 一直是高電位，程式管不到左馬達的速度。拔掉跳帽，把 ENA 接到 13。'},
{id:'pin',s:'按「前進」，左馬達不動。按「後退」，兩顆馬達都正常。',a:'IN1 的線插錯腳位',why:'綠線插在 14，程式控制的是 27。IN1 一直是低電位，左馬達就只能後退。把綠線改插 27。'},
{id:'low',s:'手機一直連得上，方向也都對，但兩側都轉得很慢，放到地上就走不動。',a:'馬達電池快沒電了',why:'ESP32 有自己的電池，所以不會斷線。馬達用的是另一個電池，換上兩顆充飽的 18650。'},
{id:'off',s:'L298N 的燈亮了，ESP32 的燈不亮，手機找不到機器人。',a:'ESP32 的電池板沒有打開',why:'兩個電池要分別打開。按電池板的開關，看到 ESP32 的燈亮，手機才找得到。'},
{id:'lost',s:'遙控都正常。但手機一斷線，機器人就一直往前走，停不下來。',a:'程式少了「斷線就停車」那一行',why:'接線沒有問題。loop 裡要有 if (!BT.hasClient())，斷線時才會停。'}];
/* 一個指令送進來，每個腳位與馬達會怎樣。link：手機是否連線 */
function run(cmd,{speed=180,bug='',link=true,weak=false}={}){
if(!link&&bug!=='lost')cmd='S';
const[,l,r]=CMD[cmd],low=weak||bug==='low',esp=bug!=='off';
const on=esp,pin={IN1:on&&l>0?1:0,IN2:on&&l<0?1:0,IN3:on&&r>0?1:0,IN4:on&&r<0?1:0,ENA:on&&l?speed:0,ENB:on&&r?speed:0};
// L298N 端子實際收到的訊號
const a=bug==='pin'?0:pin.IN1,ea=bug==='jump'?255:pin.ENA;let L=(a-pin.IN2)*ea,R=(pin.IN3-pin.IN4)*pin.ENB;
/* 沒有共地時訊號進不去；電池快沒電時轉得很慢 */const g=bug==='gnd'?0:low?.35:1;L*=g;R*=g;if(bug==='swap')L=-L;if(bug==='cross')[L,R]=[R,L];L=L||0;R=R||0;
const lines=!on?[]:!link&&bug!=='lost'?[at('if (!BT.hasClient'),...drv()]:[at(`case '${cmd}'`),...drv()];
return{cmd,esp,low,pin,L,R,lines,move:move(L,R)};}
const drv=()=>{const i=at('digitalWrite(IN1');return[0,1,2,3,4,5].map(k=>i+k);};
function move(L,R){if(!L&&!R)return'不動';const s=Math.sign;if(L&&R){if(s(L)!==s(R))return L<0?'原地左轉':'原地右轉';const d=Math.abs(L)-Math.abs(R),w=L>0?'前進':'後退';return Math.abs(d)<8?w:w+(d>0?'，往右偏':'，往左偏');}
return L?(L>0?'只有左側動，往右轉':'只有左側後退'):(R>0?'只有右側動，往左轉':'只有右側後退');}
return{WIRES,PIN,CMD,code,wifi,steps,BUGS,led,spin,run,move};})();
if(typeof module!=='undefined')module.exports=CIR;
