// 電路與程式的規則（不含畫面）：接線、程式文字、每個腳位的輸出、故障題
const CIR=(()=>{
/* ESP32 的電由自己的單節電池盒用 USB 線供應，所以 L298N 的 5V 端子不接 */
// [L298N 端子, ESP32 腳位, 顏色]，和 hexapod_esp32.ino、DECK.wiring() 一致。ENA、ENB 的跳帽不拔，所以只有 4 條控制線（D13 留給夾爪）
const WIRES=[['GND','GND','#2b3032'],['IN1',27,'#3c9a55'],['IN2',26,'#3576bd'],['IN3',33,'#8353b0'],['IN4',32,'#1e97a0']];
const PIN={IN1:27,IN2:26,IN3:33,IN4:32},CMD={F:['前進',1,1],B:['後退',-1,-1],L:['左轉',-1,1],R:['右轉',1,-1],S:['停止',0,0]};
const code=({name='HEX-01',speed=180}={})=>`// 仿生六足機器人：ESP32（WROOM-32）＋ L298N
// 開發板選「ESP32 Dev Module」。手機用藍牙序列埠 App 傳 F B L R S，1、2 用來校正左右腳
#include "BluetoothSerial.h"  // 借用寫好的藍牙功能
BluetoothSerial BT;           // 幫藍牙取代號 BT

const char* NAME = "${name}";       // 每組改成自己的編號，避免連錯
const int IN1 = 27, IN2 = 26;  // 左馬達
const int IN3 = 33, IN4 = 32;  // 右馬達
const int PWM_FREQ = 5000, PWM_BITS = 8;  // ENA、ENB 的跳帽插著不拔，速度由 IN 腳的 PWM 控制
const int SPEED = ${speed};             // 0 到 255
const int L_DIR = 1, R_DIR = 1;    // 往反方向轉，就把那一邊改成 -1

// 1 前進，-1 後退，0 停止
void drive(int left, int right) {
  left *= L_DIR;                      // 接反的時候，方向對調
  right *= R_DIR;
  ledcWrite(IN1, left > 0 ? SPEED : 0);   // 左前進
  ledcWrite(IN2, left < 0 ? SPEED : 0);   // 左後退
  ledcWrite(IN3, right > 0 ? SPEED : 0);  // 右前進
  ledcWrite(IN4, right < 0 ? SPEED : 0);  // 右後退
}

// 手機 App 按一次只傳一個字，所以每個動作都有時間上限，到了就自己停。要繼續走就再按一次
unsigned long since = 0, limit = 0;
void go(int left, int right, unsigned long ms) {
  drive(left, right);
  since = millis();  // 記下開始的時間
  limit = ms;        // 最多走多久
}
void stopIfTooLong() {
  if (limit > 0 && millis() - since > limit) go(0, 0, 0);
}

// 校正左右腳：只轉一點點就停
void nudge(int left, int right) {
  drive(left, right);
  delay(60);         // 轉 0.06 秒
  drive(0, 0);
}

// 開機時只做 1 次
void setup() {
  int pins[] = {IN1, IN2, IN3, IN4};
  // 四支腳都變成 PWM 輸出，需要 core 3.x
  for (int i = 0; i < 4; i++) ledcAttach(pins[i], PWM_FREQ, PWM_BITS);
  drive(0, 0);
  BT.begin(NAME);    // 打開藍牙，手機會看到 NAME
}

// 一直重複：看手機傳了什麼
void loop() {
  if (!BT.hasClient()) {               // 藍牙斷線就停車，沒讀完的指令也丟掉
    drive(0, 0);
    while (BT.available()) BT.read();
  } else if (BT.available()) {
    char c = BT.read();                // 讀一個字
    switch (c) {
      case 'F': go(1, 1, 15000);   break;  // 前進，最多 15 秒
      case 'B': go(-1, -1, 15000); break;  // 後退，最多 15 秒
      case 'L': go(-1, 1, 8000);   break;  // 左轉，最多 8 秒
      case 'R': go(1, -1, 8000);   break;  // 右轉，最多 8 秒
      case 'S': go(0, 0, 0);       break;  // 停止
      case '1': nudge(1, 0);   break;  // 左邊轉一點
      case '2': nudge(0, 1);   break;  // 右邊轉一點
    }
  }
  stopIfTooLong();
  delay(5);
}
`;
/* 網頁遙控版：和 2_make_files/hexapod_esp32_wifi 相同 */const wifi=({name='HEX-01'}={})=>`// 仿生六足機器人：ESP32（WROOM-32）＋ L298N，手機網頁遙控版，iPhone、Android 都能用
// 開發板選「ESP32 Dev Module」。手機連上機器人自己的 Wi-Fi，用瀏覽器打開 192.168.4.1
#include <WiFi.h>       // 借用寫好的 Wi-Fi 功能
#include <WebServer.h>  // 借用寫好的網頁功能
WebServer web(80);      // 80 是網頁固定用的門號

const char* NAME = "${name}";       // Wi-Fi 名稱，每組改成自己的編號，避免連錯
const char* PASS = "12345678";     // Wi-Fi 密碼，每組自己改，至少 8 個英文或數字
const int CHANNEL = 1;             // 頻道：1、6、11 選一個，和隔壁組錯開
const int IN1 = 27, IN2 = 26;  // 左馬達
const int IN3 = 33, IN4 = 32;  // 右馬達
const int PWM_FREQ = 5000, PWM_BITS = 8;  // ENA、ENB 的跳帽插著不拔，速度由 IN 腳的 PWM 控制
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
  left *= L_DIR;                      // 接反的時候，方向對調
  right *= R_DIR;
  ledcWrite(IN1, left > 0 ? speed : 0);   // 左前進
  ledcWrite(IN2, left < 0 ? speed : 0);   // 左後退
  ledcWrite(IN3, right > 0 ? speed : 0);  // 右前進
  ledcWrite(IN4, right < 0 ? speed : 0);  // 右後退
}

// 校正左右腳：只轉一點點就停
void nudge(int left, int right) {
  drive(left, right);
  delay(60);         // 轉 0.06 秒
  drive(0, 0);
}

// 手機每 0.15 秒傳一次現在按的鍵
void command() {
  last = millis();              // 記下收到的時間
  String k = web.arg("k");      // 按了哪個鍵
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
  web.send(200, "text/plain", "ok");  // 回覆手機：收到了
}

// 0.8 秒沒收到指令就停車。每圈 loop() 都檢查，和 drive() 在同一個流程裡，不會互相打斷
// 四個腳位都歸零就是煞車
void stopIfLost() {
  if ((long)(millis() - last) > 800) {
    for (int i = 0; i < 4; i++) ledcWrite(i == 0 ? IN1 : i == 1 ? IN2 : i == 2 ? IN3 : IN4, 0);
  }
}

// 開機時只做 1 次
void setup() {
  int pins[] = {IN1, IN2, IN3, IN4};
  // 四支腳都變成 PWM 輸出，需要 core 3.x
  for (int i = 0; i < 4; i++) ledcAttach(pins[i], PWM_FREQ, PWM_BITS);
  drive(0, 0);
  // 打開自己的 Wi-Fi。最後的 1：一次只讓一支手機連
  WiFi.softAP(NAME, PASS, CHANNEL, 0, 1);
  // 手機打開網址，送出遙控頁；按了鍵，去做 command
  web.on("/", []() { web.send(200, "text/html; charset=utf-8", PAGE); });
  web.on("/c", command);
  web.begin();
}

// 一直重複：等手機，並檢查有沒有斷線
void loop() {
  web.handleClient();
  stopIfLost();
  delay(2);
}
`;
/* 先測板子：板上的小燈一亮一暗。和 2_make_files/test_led 相同 */const led=()=>`// LAB01 閃爍：2 號腳的燈，亮 0.5 秒、暗 0.5 秒
// 板上沒有小燈也沒關係，看監控窗有沒有印字
const int LED = 2;          // 燈接在 2 號腳

// setup：開機時只做 1 次
void setup() {
  Serial.begin(115200);     // 打開監控窗，速度 115200
  pinMode(LED, OUTPUT);     // 2 號腳設成「輸出」
}

// loop：做到最後一行，再從頭重做
void loop() {
  // 1. 燈亮 0.5 秒
  digitalWrite(LED, HIGH);  // 輸出 3.3 V，燈亮
  Serial.println("ON");     // 監控窗印出 ON
  delay(500);               // 等 500 毫秒

  // 2. 燈滅 0.5 秒
  digitalWrite(LED, LOW);   // 輸出 0 V，燈滅
  Serial.println("OFF");    // 監控窗印出 OFF
  delay(500);               // 等 500 毫秒
}
`;
/* 測馬達方向：左、右輪流往前、往後。和 2_make_files/test_motor 相同 */const spin=()=>`// 馬達測試：會不會轉、方向對不對。不用手機
// 開機等 3 秒，左馬達往前、往後，再換右馬達

// 1. 哪一支腳接到哪裡
const int IN1 = 27, IN2 = 26;  // 左馬達
const int IN3 = 33, IN4 = 32;  // 右馬達

// 2. 可以改的設定。ENA、ENB 的跳帽不拔
const int PWM_FREQ = 5000, PWM_BITS = 8;  // PWM 每秒 5000 次，0 到 255
const int SPEED = 180;             // 速度，0 到 255
const int L_DIR = 1, R_DIR = 1;    // 往反方向轉，就把那一邊改成 -1

// 3. 讓兩顆馬達動。1 前進，-1 後退，0 停止
void drive(int left, int right) {
  left *= L_DIR;                      // 接反的時候，方向對調
  right *= R_DIR;
  ledcWrite(IN1, left > 0 ? SPEED : 0);   // 左前進
  ledcWrite(IN2, left < 0 ? SPEED : 0);   // 左後退
  ledcWrite(IN3, right > 0 ? SPEED : 0);  // 右前進
  ledcWrite(IN4, right < 0 ? SPEED : 0);  // 右後退
}

// 4. 測一次：印出該怎麼轉，轉 2 秒，停 1 秒
void test(const char* say, int left, int right) {
  Serial.println(say);
  drive(left, right);
  delay(2000);
  drive(0, 0);
  delay(1000);
}

// 5. 開機時只做 1 次
void setup() {
  int pins[] = {IN1, IN2, IN3, IN4};
  // 四支腳都變成 PWM 輸出，需要 core 3.x
  for (int i = 0; i < 4; i++) ledcAttach(pins[i], PWM_FREQ, PWM_BITS);
  drive(0, 0);
  Serial.begin(115200);
  delay(3000);                        // 等 3 秒，手先離開
}

// 6. 一直重複：對照印出的字，看方向對不對
void loop() {
  test("LEFT  forward", 1, 0);
  test("LEFT  back", -1, 0);
  test("RIGHT forward", 0, 1);
  test("RIGHT back", 0, -1);
}
`;

/* LAB02 呼吸燈（PWM）。和 2_make_files/test_pwm 相同 */const pwm=()=>`// LAB02 呼吸燈：用 PWM 讓燈漸亮、漸暗
// 需要 ESP32 Arduino core 3.x
const int LED = 2;            // 燈接在 2 號腳
const int PWM_FREQ = 5000;    // 每秒開關 5000 次
const int PWM_BITS = 8;       // 亮度分成 0 到 255

// setup：開機時只做 1 次
void setup() {
  Serial.begin(115200);
  // 把 2 號腳變成 PWM 輸出
  ledcAttach(LED, PWM_FREQ, PWM_BITS);
}

void loop() {
  // 1. 漸亮：duty 從 0 開始，每次加 1，到 255
  for (int duty = 0; duty <= 255; duty++) {
    ledcWrite(LED, duty);     // 送出這個亮度
    if (duty % 32 == 0) Serial.println(duty);  // 每 32 印一次
    delay(5);                 // 等一下，眼睛才看得到變化
  }
  // 2. 漸暗：duty 從 255 開始，每次減 1，到 0
  for (int duty = 255; duty >= 0; duty--) {
    ledcWrite(LED, duty);
    if (duty % 32 == 0) Serial.println(duty);
    delay(5);
  }
}
`;
/* LAB03 單顆馬達：只控制左馬達。和 2_make_files/test_motor_one 相同 */const one=()=>`// LAB03 單顆馬達：左馬達前進 2 秒、停、後退 2 秒、停
// 右馬達接著也不會轉。監控窗選 115200

// 1. 哪一支腳接到哪裡
const int IN1 = 27, IN2 = 26;  // 左馬達
const int IN3 = 33, IN4 = 32;  // 右馬達，這次固定不動

// 2. 可以改的設定
const int PWM_FREQ = 5000, PWM_BITS = 8;  // PWM 每秒 5000 次，0 到 255
const int SPEED = 180;             // 速度，0 到 255
const int L_DIR = 1;               // 方向相反，就改成 -1

// 3. 讓左馬達動。dir：1 前進，-1 後退，0 停止
void leftMotor(const char* say, int dir) {
  dir *= L_DIR;                 // 接反的時候，方向對調
  int a = dir > 0 ? SPEED : 0;  // 前進：IN1 送 PWM
  int b = dir < 0 ? SPEED : 0;  // 後退：IN2 送 PWM
  ledcWrite(IN1, a);
  ledcWrite(IN2, b);
  // 監控窗印出動作，和兩支腳的數字
  Serial.printf("%s IN1=%d IN2=%d\\n", say, a, b);
}

// 4. 開機時只做 1 次
void setup() {
  // 右馬達兩支腳都是 0，不會轉
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, LOW);
  // 左馬達兩支腳變成 PWM 輸出
  ledcAttach(IN1, PWM_FREQ, PWM_BITS);  // 需要 core 3.x
  ledcAttach(IN2, PWM_FREQ, PWM_BITS);
  Serial.begin(115200);
  leftMotor("STOP", 0);
  delay(3000);                  // 等 3 秒，手先離開
}

// 5. 一直重複
void loop() {
  leftMotor("FORWARD", 1);      // 前進 2 秒
  delay(2000);
  leftMotor("STOP", 0);         // 停 1 秒
  delay(1000);
  leftMotor("BACK", -1);        // 後退 2 秒
  delay(2000);
  leftMotor("STOP", 0);         // 停 1 秒
  delay(1000);
}
`;
/* LAB04 兩顆馬達：動作寫成函式，delay 放在主程式。和 2_make_files/test_functions 相同 */const fns=()=>`// LAB04 雙馬達：每個動作寫成一個函式
// 開機等 3 秒後，照 loop 的順序走。監控窗選 115200

// 1. 哪一支腳接到哪裡
const int IN1 = 27, IN2 = 26;  // 左馬達
const int IN3 = 33, IN4 = 32;  // 右馬達

// 2. 可以改的設定
const int PWM_FREQ = 5000, PWM_BITS = 8;  // PWM 每秒 5000 次，0 到 255
const int SPEED = 180;                    // 速度，0 到 255
const int L_DIR = 1, R_DIR = 1;           // 和 LAB03 一樣，方向相反就改成 -1

// 3. 四支腳各送多少：左馬達 a、b，右馬達 c、d
void setMotors(int a, int b, int c, int d) {
  ledcWrite(IN1, L_DIR > 0 ? a : b);  // 接反時，a 和 b 對調
  ledcWrite(IN2, L_DIR > 0 ? b : a);
  ledcWrite(IN3, R_DIR > 0 ? c : d);  // 接反時，c 和 d 對調
  ledcWrite(IN4, R_DIR > 0 ? d : c);
}

// 4. 五個動作：先印出名字，再讓馬達動
// 前進：兩邊往前
void forward()   { Serial.println("FORWARD");  setMotors(SPEED, 0, SPEED, 0); }
// 後退：兩邊往後
void backward()  { Serial.println("BACKWARD"); setMotors(0, SPEED, 0, SPEED); }
// 左轉：左邊往後，右邊往前
void turnLeft()  { Serial.println("LEFT");     setMotors(0, SPEED, SPEED, 0); }
// 右轉：左邊往前，右邊往後
void turnRight() { Serial.println("RIGHT");    setMotors(SPEED, 0, 0, SPEED); }
// 停止：四支腳都是 0
void stopMotor() { Serial.println("STOP");     setMotors(0, 0, 0, 0); }

// 5. 開機時只做 1 次
void setup() {
  int pins[] = {IN1, IN2, IN3, IN4};
  // 四支腳都變成 PWM 輸出
  for (int i = 0; i < 4; i++) ledcAttach(pins[i], PWM_FREQ, PWM_BITS);
  Serial.begin(115200);
  stopMotor();
  delay(3000);                // 等 3 秒，手先離開
}

// 6. 一直重複。每個動作 0.5 秒，中間停一下再換
void loop() {
  forward();    delay(500);  stopMotor(); delay(150);
  turnRight();  delay(500);  stopMotor(); delay(150);
  turnLeft();   delay(500);  stopMotor(); delay(150);
  backward();   delay(500);
  stopMotor();  delay(1000);  // 走完一輪，停 1 秒
}
`;
/* LAB05 連上學校 Wi-Fi，印出 IP。和 2_make_files/test_wifi 相同 */const sta=()=>`// LAB05 A 段：主控板連上教室 Wi-Fi，印出手機要打的網址
// 監控窗選 115200
#include <WiFi.h>       // 借用寫好的 Wi-Fi 功能
#include <WebServer.h>  // 借用寫好的網頁功能
WebServer web(80);      // 80 是網頁固定用的門號

// 1. 換成教室的。真的密碼不要放進公開的檔案
const char* SSID = "你的 Wi-Fi 名稱";
const char* PASS = "你的 Wi-Fi 密碼";

void setup() {
  Serial.begin(115200);

  // 2. 開始連線
  WiFi.begin(SSID, PASS);
  Serial.print("連線中");
  unsigned long start = millis();         // 記下開始的時間
  while (WiFi.status() != WL_CONNECTED) { // 還沒連上，就一直等
    delay(500);
    Serial.print(".");                    // 每 0.5 秒印一點
    if (millis() - start > 20000) {       // 等了 20 秒，放棄
      Serial.println();
      Serial.println("連不上：檢查名稱和密碼；ESP32 只能連 2.4 GHz。改好後重新上傳或按 EN 鍵。");
      WiFi.disconnect(true);
      return;                             // 離開 setup，後面不做
    }
  }

  // 3. 連上了，印出網址
  Serial.println();
  Serial.print("手機瀏覽器輸入 http://");
  Serial.println(WiFi.localIP());

  // 4. 有人打開網址，就送出這個網頁
  web.on("/", []() { web.send(200, "text/html; charset=utf-8", "<meta name='viewport' content='width=device-width'><h1>手機連到主控板了</h1>"); });
  web.begin();
}

// 5. 一直等手機來開網頁
void loop() {
  web.handleClient();
  delay(2);
}
`;
/* 夾爪（選做加分）：伺服馬達接 13 號腳。和 2_make_files/test_servo 相同 */const servo=()=>`// 夾爪（選做）：伺服馬達轉到 0、90、180 度，各停 1 秒
// 電源接降壓模組的 5 V，不接 3V3；GND 要共地
const int SERVO = 13;             // 訊號線接 13 號腳
const int SERVO_FREQ = 50;        // 每秒送 50 次脈衝，20 毫秒一次
const int SERVO_BITS = 16;        // 脈衝長短分成 65536 格

// 1. 角度換成脈衝：0 度 0.5 毫秒，180 度 2.4 毫秒
void servoAngle(int deg) {
  deg = constrain(deg, 0, 180);               // 超過範圍就拉回來
  int us = map(deg, 0, 180, 500, 2400);       // 角度換成微秒
  ledcWrite(SERVO, (uint32_t)us * 65535UL / 20000UL);  // 微秒換成格數
}

// 2. 開機先轉到中間
void setup() {
  ledcAttach(SERVO, SERVO_FREQ, SERVO_BITS);  // 需要 core 3.x
  servoAngle(90);
  delay(1000);
}

// 3. 一直重複三個角度
void loop() {
  servoAngle(0);
  delay(1000);
  servoAngle(90);
  delay(1000);
  servoAngle(180);
  delay(1000);
}
`;
/* 這一組自己的設定：方向與速度設一次，之後每支馬達程式都帶入。只留在這次開著的網頁，不存進設計檔 */
const own={l:1,r:1,speed:180},mine=t=>t.replace(/(const int L_DIR = )1(, R_DIR = )1;/,(m,a,b)=>a+own.l+b+own.r+';').replace(/(const int L_DIR = )1;/,(m,a)=>a+own.l+';').replace(/((?:const int SPEED|int speed) = )180;/,(m,a)=>a+own.speed+';').replace(/(<span id="n">)180(<\/span>.*value=")180"/,(m,a,b)=>a+own.speed+b+own.speed+'"');
/* 開機、關機的順序：每一頁都用這一份 */const POWER={on:['機器人架高，腳懸空；還沒裝機身就把馬達固定在桌上。','開主控板的電（電腦 USB 或單節電池盒），燈要亮。','手機連線，畫面顯示已連線。','最後才開馬達電源。'],off:['手機按「停止」。','先關馬達電源。','再關主控板的電。'],stop:'緊急時按「停止」；沒有反應，就直接關馬達電源。'};
/* 每一階段領什麼：[圖庫代號, 名稱, 數量, 備註]。領料清單、手冊、試算表都照這一份 */const NEED={led:[['esp','主控板',1],['usb','USB 傳輸線（能傳資料）',1],['bb','麵包板',1],['led','LED',2],['res','電阻 220 Ω',2],['dupM','杜邦線 公對母',4]],motor:[['esp','主控板',1],['usb','USB 傳輸線（能傳資料）',1],['drv','馬達驅動模組',1],['motor','TT 減速馬達',2],['dupF','杜邦線 母對母',WIRES.length],['psu','電源供應器（借用）',1],['','標籤紙',1]]};
/* 問 AI 的提示詞：LAB06 和加分頁共用 */const ask=(want='（寫你要的功能）',pin='')=>`我用 ESP32 Dev Module（WROOM-32）、Arduino IDE 和 esp32 套件 3.3 版，用 L298N 控制兩顆 TT 馬達。
接線：左馬達 IN1=GPIO27、IN2=GPIO26，右馬達 IN3=GPIO33、IN4=GPIO32。ENA、ENB 的跳帽不拔，速度用 ledcAttach／ledcWrite 在 IN 腳上送 PWM。
GPIO13 留給夾爪的伺服馬達，GPIO18、19 給 LED 和蜂鳴器，請不要動這些腳位。
我想做的功能：${want}${pin}
請只改需要改的地方，保留原本的腳位、停止指令，以及斷線就停車的部分。
請列出改了哪幾行，並用高中生看得懂的話說明每一行的作用。
如果編譯出錯，我會把完整的紅字貼回來給你。
下面是我們組現在的程式：
（把程式貼在這裡）`;
const LINES=code().split('\n'),WEB=wifi().split('\n'),at=(s,L=LINES)=>L.findIndex(l=>l.trim().startsWith(s));
/* 接線步驟：[標題, 為什麼, 一行一件事, 手冊用的代號]。沒寫代號就是第幾步，3D 零件依 at 逐一出現 */
const steps=b=>[
['放好五種零件',`先關電池、拔 USB。畫面從機器人後方看，左馬達在左邊。`,['主控板，30 腳位','馬達驅動模組','TT 減速馬達 2 顆',`${b.name}，給馬達用`,'18650 單節電池盒，給主控板用']],
['跳帽都留著','跳帽插著，馬達就一直啟用。速度用程式調。',['ENA、ENB 的跳帽不拔','「5V 致能」的跳帽也不拔','ENA、ENB 的針不用接線']],
['接兩顆馬達','方向相反沒關係，後面會測。',['站在機器人後面，左手邊是左馬達','左馬達接 OUT1、OUT2','右馬達接 OUT3、OUT4','鎖好後輕拉，不能鬆脫']],
['接共地','兩塊板子的 0 V 要一樣，訊號才讀得懂。',['馬達驅動模組的 GND 到主控板的 GND，黑線','5V 端子空著，不接']],
['接左馬達的控制線','哪支腳送 PWM，馬達就往那邊轉。',['IN1 到 27，綠線','IN2 到 26，藍線']],
['接右馬達的控制線','四條控制線加一條共地線，一共五條。',['IN3 到 33，紫線','IN4 到 32，青線']],
['接電源供應器',`電源供應器會限制電流，接錯線比較不會燒板子。`,['輸出先關著。電壓調 7.4 V，限流調 1 A','紅線到 12V 端子','黑線到 GND 端子','鎖緊，兩條線不能碰到'],'ps'],
['上傳馬達測試程式','測試時，主控板由電腦供電。',['電源供應器的輸出關著','插上電腦的 USB 線，主控板的燈會亮','複製測試程式，上傳','USB 線先不拔'],8],
['開電源，看馬達轉',`正常時電流只有零點幾安培。`,['打開輸出，看電流','頂到 1 A 就馬上關，找短路','左、右馬達照順序轉','方向相反，到「馬達方向檢查」'],'spin'],
['換成遙控程式和馬達電池','正負極接反會燒掉模組，鎖緊前再看一次。',['關電源供應器，上傳遙控程式','L_DIR、R_DIR 改成和測試時一樣','拆下電源供應器的兩條線','電池盒紅線到 12V，黑線到 GND','開關關著，最後才裝電池，看清楚 ＋、－'],7],
['開電池，用手機連線','主控板先開，馬達最後開，才不會亂轉。',['機器人架高，短 USB 線接單節電池盒','先開單節電池盒，主控板燈亮','手機連上自己的機器人','最後開馬達電池，模組燈亮','按前進，兩側都往前，才放到桌上'],9]];
/* 故障題：s 看到的現象，a 原因，why 怎麼修 */
const BUGS=[
{id:'swap',s:'按「前進」，機器人在原地左轉。按「左轉」，反而往前走。',a:'左馬達的兩條線接反了',why:'左馬達轉的方向永遠和程式相反。把 OUT1、OUT2 的兩條線對調，不用改程式。'},
{id:'cross',s:'前進、後退都正常，但按「左轉」會右轉，按「右轉」會左轉。',a:'左、右馬達接到對方的端子',why:'左馬達接到 OUT3、OUT4，右馬達接到 OUT1、OUT2。兩顆馬達的線要互換。'},
{id:'gnd',s:'兩塊板子的燈都亮，手機也連得上，但按什麼馬達都不動。',a:'馬達驅動模組和主控板的 GND 沒有相接',why:'兩邊各用各的電池，沒有共同的 0 伏特，馬達驅動模組就讀不到訊號。把黑線接回主控板的 GND。'},
{id:'jump',s:'前進時右馬達在轉，左馬達完全不動，往後退也一樣。線和方向都檢查過了。',a:'ENA 的跳帽被拔掉了',why:'沒有跳帽，ENA 沒有訊號，左邊的馬達就不會啟用。把跳帽插回 ENA 的兩根針。'},
{id:'pin',s:'按「前進」，左馬達不動。按「後退」，兩顆馬達都正常。',a:'IN1 的線插錯腳位',why:'綠線插在 14，程式控制的是 27。IN1 一直沒有訊號，左馬達就只能後退。把綠線改插 27。'},
{id:'low',s:'手機一直連得上，方向也都對，但兩側都轉得很慢，放到地上就走不動。',a:'馬達電池快沒電了',why:'主控板有自己的電池，所以不會斷線。馬達用的是另一個電池，換上兩顆充飽的 18650。'},
{id:'off',s:'馬達驅動模組的燈亮了，主控板的燈不亮，手機找不到機器人。',a:'主控板的單節電池盒沒有打開',why:'兩個電池要分別打開。按單節電池盒的開關，看到主控板的燈亮，手機才找得到。'},
{id:'lost',s:'遙控都正常。但手機一斷線，機器人就一直往前走，停不下來。',a:'程式少了「斷線就停車」那一行',why:'接線沒有問題。手機網頁版的 loop 裡要有 stopIfLost()，藍牙版要有 if (!BT.hasClient())，斷線時才會停。'}];
/* 一個指令送進來，每個腳位與馬達會怎樣。link：手機是否連線 */
function run(cmd,{speed=180,bug='',link=true,weak=false,web=false}={}){
if(!link&&bug!=='lost')cmd='S';
const[,l,r]=CMD[cmd],low=weak||bug==='low',esp=bug!=='off';
const on=esp,pin={IN1:on&&l>0?speed:0,IN2:on&&l<0?speed:0,IN3:on&&r>0?speed:0,IN4:on&&r<0?speed:0};
// 馬達驅動模組端子實際收到的訊號
const a=bug==='pin'?0:pin.IN1,ea=bug==='jump'?0:1;let L=(a-pin.IN2)*ea,R=pin.IN3-pin.IN4;
/* 沒有共地時訊號進不去；電池快沒電時轉得很慢 */const g=bug==='gnd'?0:low?.35:1;L*=g;R*=g;if(bug==='swap')L=-L;if(bug==='cross')[L,R]=[R,L];L=L||0;R=R||0;
const L0=web?WEB:LINES,lines=!on?[]:!link&&bug!=='lost'?web?[at('if ((long)',L0),at('for (int i = 0; i < 4; i++) ledcWrite',L0),at('stopIfLost();',L0)]:[at('if (!BT.hasClient'),...drv(L0)]:[at(`case '${cmd}'`,L0),...drv(L0)];
return{cmd,esp,low,pin,L,R,lines,move:move(L,R)};}
const drv=L=>{const i=at('ledcWrite(IN1, left',L);return[0,1,2,3].map(k=>i+k);};
function move(L,R){if(!L&&!R)return'不動';const s=Math.sign;if(L&&R){if(s(L)!==s(R))return L<0?'原地左轉':'原地右轉';const d=Math.abs(L)-Math.abs(R),w=L>0?'前進':'後退';return Math.abs(d)<8?w:w+(d>0?'，往右偏':'，往左偏');}
return L?(L>0?'只有左側動，往右轉':'只有左側後退'):(R>0?'只有右側動，往左轉':'只有右側後退');}
return{WIRES,PIN,CMD,POWER,NEED,ask,code,wifi,steps,BUGS,led,spin,one,pwm,fns,sta,servo,own,mine,run,move};})();
if(typeof module!=='undefined')module.exports=CIR;
