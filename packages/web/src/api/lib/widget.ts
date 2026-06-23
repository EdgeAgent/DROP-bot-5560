export type WidgetConfig = {
  botName: string;
  company: string;
  botType: string;
  greeting: string;
  subtitle: string;
  placeholder: string;
  systemPrompt: string;
  themeColor: string;
  position: string; // bottom-right | bottom-left | bottom-center
  avatar: string;
  btnSize: number;
  winWidth: number;
  borderRadius: number;
  fontStyle: string;
  darkMode: string; // auto | light | dark
  maxTokens: number;
  apiBase: string; // public base url of this app, e.g. https://xyz.runable.site
};

function posCss(p: string) {
  if (p === "bottom-left") return "bottom:24px;left:24px";
  if (p === "bottom-center") return "bottom:24px;left:50%;transform:translateX(-50%)";
  return "bottom:24px;right:24px";
}

const esc = (s: string) =>
  String(s).replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$");

/**
 * Builds a fully self-contained embeddable widget. Zero dependencies.
 * Talks to {apiBase}/api/widget-chat which proxies OpenRouter server-side
 * (no API keys exposed). Drop the <script> on any page and it works.
 */
export function buildWidget(c: WidgetConfig): string {
  const color = c.themeColor;
  const dark = c.darkMode;
  const sys = esc(c.systemPrompt.replace(/\{company\}/g, c.company));
  return `<!-- ============================================================
  ${c.botName} — ${c.botType.toUpperCase()} CHAT WIDGET  ·  v1.0
  Company: ${c.company}
  Built with Dropbot — drop a chatbot on any site. Powered by Nemotron.

  HOW TO USE:
    1. Paste this entire <script> tag right before </body> on any page.
    2. It works out of the box — calls a hosted proxy, no API keys here.
    3. To point at your own backend, change CONFIG.apiBase below.
  ============================================================ -->
<script>
(function(){
  var CONFIG = {
    botName: ${JSON.stringify(c.botName)},
    company: ${JSON.stringify(c.company)},
    botType: ${JSON.stringify(c.botType)},
    greeting: ${JSON.stringify(c.greeting)},
    subtitle: ${JSON.stringify(c.subtitle)},
    placeholder: ${JSON.stringify(c.placeholder)},
    avatar: ${JSON.stringify(c.avatar)},
    color: ${JSON.stringify(color)},
    radius: ${c.borderRadius},
    btnSize: ${c.btnSize},
    winWidth: ${c.winWidth},
    font: ${JSON.stringify(c.fontStyle)},
    darkMode: ${JSON.stringify(dark)},
    maxTokens: ${c.maxTokens},
    apiBase: ${JSON.stringify(c.apiBase.replace(/\/$/, ""))},
    system: \`${sys}\`
  };

  var isDark = CONFIG.darkMode === 'dark' ||
    (CONFIG.darkMode === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  var P = isDark
    ? { bg:'#16181d', panel:'#1d2026', text:'#e7e9ee', dim:'#9aa1ad', botBubble:'#23262e', border:'#2a2e36' }
    : { bg:'#ffffff', panel:'#f4f5f7', text:'#1a1c20', dim:'#6b7280', botBubble:'#eef0f3', border:'#e4e6ea' };

  var ID = 'svm-' + Math.random().toString(36).slice(2,8);
  var style = document.createElement('style');
  style.textContent = \`
  #\${ID}-btn{position:fixed;${posCss(c.position)};width:\${CONFIG.btnSize}px;height:\${CONFIG.btnSize}px;border-radius:50%;background:\${CONFIG.color};border:none;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;font-size:\${Math.round(CONFIG.btnSize*0.42)}px;z-index:2147483000;transition:transform .2s,box-shadow .2s;font-family:\${CONFIG.font}}
  #\${ID}-btn:hover{transform:scale(1.06);box-shadow:0 10px 32px rgba(0,0,0,.32)}
  #\${ID}-win{position:fixed;${posCss(c.position).replace('bottom:24px', 'bottom:' + (c.btnSize + 40) + 'px')};width:\${CONFIG.winWidth}px;max-width:95vw;height:560px;max-height:78vh;background:\${P.bg};border:1px solid \${P.border};border-radius:\${CONFIG.radius}px;box-shadow:0 24px 60px rgba(0,0,0,.35);display:none;flex-direction:column;overflow:hidden;z-index:2147483000;font-family:\${CONFIG.font};opacity:0;transform:translateY(12px) scale(.98);transition:opacity .22s,transform .22s}
  #\${ID}-win.open{display:flex;opacity:1;transform:translateY(0) scale(1)}
  #\${ID}-hd{background:\${CONFIG.color};padding:14px 16px;display:flex;align-items:center;gap:10px;color:#fff}
  #\${ID}-av{width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0}
  #\${ID}-hd .nm{font-weight:700;font-size:14px;line-height:1.2}
  #\${ID}-hd .sb{font-size:11px;opacity:.85}
  #\${ID}-x{margin-left:auto;background:transparent;border:none;color:#fff;font-size:20px;cursor:pointer;opacity:.8;line-height:1}
  #\${ID}-x:hover{opacity:1}
  #\${ID}-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:\${P.bg}}
  #\${ID}-msgs::-webkit-scrollbar{width:6px}#\${ID}-msgs::-webkit-scrollbar-thumb{background:\${P.border};border-radius:3px}
  .\${ID}-row{display:flex;flex-direction:column;max-width:82%}
  .\${ID}-row.u{align-self:flex-end;align-items:flex-end}
  .\${ID}-row.b{align-self:flex-start;align-items:flex-start}
  .\${ID}-bub{padding:9px 13px;border-radius:14px;font-size:13.5px;line-height:1.5;white-space:pre-wrap;word-wrap:break-word}
  .\${ID}-row.u .\${ID}-bub{background:\${CONFIG.color};color:#fff;border-bottom-right-radius:4px}
  .\${ID}-row.b .\${ID}-bub{background:\${P.botBubble};color:\${P.text};border-bottom-left-radius:4px}
  .\${ID}-ts{font-size:9.5px;color:\${P.dim};margin-top:3px;padding:0 4px}
  #\${ID}-typing{display:flex;gap:4px;padding:11px 14px;background:\${P.botBubble};border-radius:14px;border-bottom-left-radius:4px;width:fit-content}
  #\${ID}-typing span{width:6px;height:6px;border-radius:50%;background:\${P.dim};animation:\${ID}-bd 1.3s infinite}
  #\${ID}-typing span:nth-child(2){animation-delay:.2s}#\${ID}-typing span:nth-child(3){animation-delay:.4s}
  @keyframes \${ID}-bd{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
  #\${ID}-ft{border-top:1px solid \${P.border};padding:10px;display:flex;gap:8px;background:\${P.panel}}
  #\${ID}-in{flex:1;border:1px solid \${P.border};background:\${P.bg};color:\${P.text};border-radius:10px;padding:10px 12px;font-size:13.5px;outline:none;font-family:\${CONFIG.font};resize:none;max-height:90px}
  #\${ID}-in:focus{border-color:\${CONFIG.color}}
  #\${ID}-send{background:\${CONFIG.color};border:none;color:#fff;border-radius:10px;width:40px;flex-shrink:0;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center}
  #\${ID}-send:disabled{opacity:.5;cursor:not-allowed}
  #\${ID}-pwr{text-align:center;font-size:9px;color:\${P.dim};padding:4px;background:\${P.panel}}
  \`;
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.id = ID + '-btn'; btn.innerHTML = CONFIG.avatar; btn.setAttribute('aria-label','Open chat');
  document.body.appendChild(btn);

  var win = document.createElement('div');
  win.id = ID + '-win';
  win.innerHTML =
    '<div id="'+ID+'-hd"><div id="'+ID+'-av">'+CONFIG.avatar+'</div>'+
      '<div><div class="nm">'+CONFIG.botName+'</div><div class="sb">'+CONFIG.subtitle+'</div></div>'+
      '<button id="'+ID+'-x" aria-label="Close">&times;</button></div>'+
    '<div id="'+ID+'-msgs"></div>'+
    '<div id="'+ID+'-ft"><textarea id="'+ID+'-in" rows="1" placeholder="'+CONFIG.placeholder+'"></textarea>'+
      '<button id="'+ID+'-send">&#10148;</button></div>'+
    '<div id="'+ID+'-pwr">Powered by '+CONFIG.company+'</div>';
  document.body.appendChild(win);

  var msgsEl = win.querySelector('#'+ID+'-msgs');
  var inEl = win.querySelector('#'+ID+'-in');
  var sendEl = win.querySelector('#'+ID+'-send');
  var history = [];
  var greeted = false;

  function time(){var d=new Date();return d.getHours()+':'+('0'+d.getMinutes()).slice(-2);}
  function scroll(){msgsEl.scrollTop=msgsEl.scrollHeight;}
  function addMsg(role,text){
    var row=document.createElement('div');row.className=ID+'-row '+(role==='user'?'u':'b');
    var b=document.createElement('div');b.className=ID+'-bub';b.textContent=text;
    var t=document.createElement('div');t.className=ID+'-ts';t.textContent=time();
    row.appendChild(b);row.appendChild(t);msgsEl.appendChild(row);scroll();return b;
  }
  function typing(on){
    var ex=win.querySelector('#'+ID+'-typing');
    if(on){if(ex)return;var d=document.createElement('div');d.id=ID+'-typing';d.innerHTML='<span></span><span></span><span></span>';msgsEl.appendChild(d);scroll();}
    else if(ex)ex.remove();
  }
  function toggle(open){
    if(open){win.classList.add('open');if(!greeted){greeted=true;if(CONFIG.greeting)addMsg('bot',CONFIG.greeting);}setTimeout(function(){inEl.focus();},100);}
    else win.classList.remove('open');
  }
  btn.onclick=function(){toggle(!win.classList.contains('open'));};
  win.querySelector('#'+ID+'-x').onclick=function(){toggle(false);};

  async function send(){
    var text=inEl.value.trim();if(!text)return;
    inEl.value='';inEl.style.height='auto';sendEl.disabled=true;
    addMsg('user',text);history.push({role:'user',content:text});
    typing(true);
    try{
      var res=await fetch(CONFIG.apiBase+'/api/widget-chat',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({system:CONFIG.system,messages:history,maxTokens:CONFIG.maxTokens})
      });
      var data=await res.json();
      typing(false);
      var reply=(data&&data.reply)?data.reply:'Sorry, I had trouble responding. Please try again.';
      addMsg('bot',reply);history.push({role:'assistant',content:reply});
    }catch(e){typing(false);addMsg('bot','Connection error. Please try again.');}
    sendEl.disabled=false;inEl.focus();
  }
  sendEl.onclick=send;
  inEl.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}});
  inEl.addEventListener('input',function(){inEl.style.height='auto';inEl.style.height=Math.min(inEl.scrollHeight,90)+'px';});
})();
</script>`;
}
