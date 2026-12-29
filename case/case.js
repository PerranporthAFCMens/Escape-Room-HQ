"use strict";
const app=document.getElementById("app"), dialog=document.getElementById("dialog");
const KEY="vanishing-reel-case-v1", DURATION=45*60000;
// The access log has minute resolution; the CCTV clock is four minutes fast.
// At 18:56 the figure approaches/enters. At 18:57 the corridor is empty.
// At 18:58 the figure exits, walks away and clears the camera's view in eight seconds.
const CCTV_STILLS = [
  {time:"18:55:55", panel:0},
  {time:"18:56:02", panel:1},
  {time:"18:57:01", panel:0},
  {time:"18:58:02", panel:2},
  {time:"18:58:06", panel:3},
  {time:"18:58:10", panel:0}
];
const SYSTEMS=["terminal","camera","interview","archive","tracking","vault","report"];
const OFFICIAL="https://www.nationalgallery.org.uk/paintings/hans-holbein-the-younger-the-ambassadors";
const VIDEO="https://www.youtube.com/watch?v=Mczs4muSUHc";
const FILES={
brief:["Case briefing","Control desk","▤"],
booth:["Projection booth","Scene evidence","▣"],
programme:["Running order","Scene evidence","▤"],
pinmemo:["Terminal note","Scene evidence","◈"],
crew:["Crew passes","Witnesses","♙"],
statements:["Witness statements","Witnesses","☏"],
press:["Press photographs","Witnesses","▣"],
safety:["Safety circular","Scene evidence","▤"],
flyer:["Film reference poster","Scene evidence","▣"],
chat:["Staff message thread","Scene evidence","☏"],
terminal:["Staff terminal","Restricted systems","🔒"],
audit:["Access and alarm audit","Terminal files","▤","terminal"],
passes:["Pass desk record","Terminal files","▤","terminal"],
cam:["CCTV retrieval","Restricted systems","🔒"],
footage:["CCTV playback","Terminal files","▣","camera"],
interview:["Interview request","Restricted systems","🔒"],
message:["Recorded interview","New lead","☏","interview"],
archive:["Storyboard archive","Restricted systems","🔒"],
storyboard:["Original contact sheet","Archive files","▣","archive"],
edit:["Final edit notes","Archive files","▤","archive"],
tracking:["Archive tracking search","Restricted systems","🔒"],
ledger:["Transfer docket","Archive files","▤","tracking"],
map:["Archive locker wall","Archive files","▣","tracking"],
vault:["Recovery lock","Restricted systems","🔒"],
report:["Final incident report","Control desk","▤"],
notebook:["Team notebook","Control desk","✎"]
};
const GROUPS=[
["Case desk",["brief","notebook"]],["Scene evidence",["booth","programme","pinmemo","safety","flyer","chat"]],["Witnesses",["crew","statements","press"]],["Restricted systems",["terminal","cam","interview","archive","tracking","vault","report"]],["Recovered records",["audit","passes","footage","message","storyboard","edit","ledger","map"]]
];
const LOCK_FOR={terminal:"terminal",cam:"camera",interview:"interview",archive:"archive",tracking:"tracking",vault:"vault",report:"report"};
const LOCK_INFO={
terminal:{title:"Staff terminal",description:"Projection booth workstation. Staff PIN required.",fields:[["pin","Event PIN","input","4 digits"]],answers:["5628"],hints:["The note beside the terminal explains what the PIN represents. The booth photograph shows when the master arrived.","Compare the handover slip’s time with the actual, revised running order. The master was received during The Glass Door.","Use the four-digit reference for The Glass Door: 5628."],next:"audit",toast:"Terminal opened. Audit and pass desk records recovered."},
camera:{title:"CCTV retrieval",description:"Enter the camera-system timestamp for the first entry to the booth during the disappearance. Use HHMM (24-hour format).",fields:[["time","Incident time on camera clock","input","HHMM"]],answers:["1856"],hints:["The access audit identifies the first booth entry during the incident. The camera and access logs don't use the same clock.","Find the staff message comparing the two clocks. The camera is four minutes ahead of the real time.","The booth entry was 18:52. Add four minutes: 18:56."],next:"footage",toast:"CCTV clip recovered. Review the key frames."},
interview:{title:"Interview request",description:"Security will only recall a crew member if your identification is supported by the records. Establish who was in the booth, which pass they used, and why the registered passholder cannot have been there.",fields:[["name","Crew member","select",["Nora Vale","Finn Brook","Ruby Finch","Theo Lane","Imani Cole"]],["pass","Pass used","select",["N31","F17","R26","T42","I53","G62"]],["alibi","Registered passholder's location during the incident","select",["Editing suite","Poster wall","Lighting gantry","Sound studio","Projection booth"]],["visual","Visual feature on the CCTV","select",["Moon on bag","Star on bag","Diamond on bag","Triangle on bag","Red hat"]]],answers:["Ruby Finch","F17","Sound studio","Star on bag"],needs:"camera",hints:["Look at the bag as the figure leaves the projection booth. Then compare the crew passes and witness statements.","Two people have that symbol. The pass belongs to one of them, but the pass desk record shows something unusual.","The press photo and sound studio witness establish Finn was elsewhere. Compare the other star bag and the borrowed pass."],next:"message",toast:"The crew member has returned your call. New interview added."},
archive:{title:"Storyboard archive",description:"The director left a one-word password based on the visual reference for the film's opening. Recover the reference from the interview and original poster.",fields:[["word","Archive password","input","One word"]],answers:["SKULL"],needs:"interview",hints:["Find the film's reference poster. Its small print identifies a real 1533 painting of two ambassadors.","Search the National Gallery website for The Ambassadors by Hans Holbein the Younger. Look for the unusual shape at the men's feet.","The shape is an anamorphic skull. Enter SKULL."],links:{1:[["Official National Gallery painting",OFFICIAL],["National Gallery video",VIDEO]]},next:"storyboard",toast:"Storyboard archive decrypted. Contact sheet and final edit notes recovered."},
tracking:{title:"Archive tracking search",description:"Search the dispatch system for the original master, using its asset reference and the time it was accepted at the emergency dispatch shelf. Copy cases have separate references.",fields:[["id","Original asset reference","input","e.g. X-123"],["time","Dispatch intake time (HHMM)","input","4 digits"]],answers:["M731","1855"],needs:"archive",hints:["Which reference belongs to the original master, not the empty case left in the booth? Look at the booth image.","Look for the dispatch shelf intake event in the terminal audit. It lists both time and asset.","The original was M-731, scanned onto the dispatch shelf at 18:55."],next:"ledger",toast:"Dispatch chain found. Follow the valid transfer records to the current locker."},
vault:{title:"Recovery lock",description:"Choose the current locker and enter the four-digit recovery PIN. The archive rules and the film's final cut are both needed.",fields:[["locker","Locker ID","input","e.g. A11"],["pin","Recovery PIN","input","4 digits"]],answers:["C14","7294"],needs:"tracking",hints:["Follow the original asset through the transfer docket. Ignore void entries and other asset references.","The final valid movement of M-731 is into C14. The contact sheet and edit notes establish the four retained scenes.","The retained scenes are lighthouse, clock, lantern and station. Read their visual slate/prop digits in that order: 7, 2, 9, 4."],next:"report",toast:"Master recovered. Submit the incident report to restore the screening."},
report:{title:"Final incident report",description:"The recovered drive is safe, but the cinema needs an accurate account before the premiere can restart. Submit your team's conclusion from the case evidence.",fields:[["who","Who moved the original?","select",["Nora Vale","Finn Brook","Ruby Finch","Theo Lane","Imani Cole"]],["why","Why was the master moved?","select",["To spoil the screening as a prank","To protect it after a temperature alarm","To steal the master for another festival","To replace it with a better copy"]],["asset","Original asset reference","input","Asset ID"],["location","Recovered locker","input","Locker ID"]],answers:["Ruby Finch","To protect it after a temperature alarm","M731","C14"],needs:"vault",hints:["Review the recorded interview, safety circular and audit. Was this really a theft?","The booth reached 47°C, exceeding the 35°C limit. The original was moved to safe storage.","The report should identify the crew member, safety motive, original asset and recovered locker."],toast:"Incident resolved."}
};
const crew=[
{name:"Nora Vale",role:"Film editor",pass:"N31",patch:"◆",coat:"Cream cardigan",bag:"Diamond patch",note:"Master editor; signed the handover receipt."},
{name:"Finn Brook",role:"Floor runner",pass:"F17",patch:"★",coat:"Dark navy hoodie",bag:"Star patch",note:"Regular pass F17. Worked the sound check."},
{name:"Ruby Finch",role:"Publicity lead",pass:"R26",patch:"★",coat:"Charcoal hoodie",bag:"Star patch",note:"Personal pass clip broke earlier in the evening."},
{name:"Theo Lane",role:"Sound engineer",pass:"T42",patch:"☾",coat:"Olive jacket",bag:"Moon patch",note:"Managed the audio console."},
{name:"Imani Cole",role:"Lighting assistant",pass:"I53",patch:"▲",coat:"Grey sweatshirt",bag:"Triangle patch",note:"Worked in the lighting gantry."}
];
let S=null, chosen="brief",showHints=false,cctvFrame=0,cctvPlay=null,toastId=null,pausedDialog=false;
function fresh(){return {started:Date.now(),end:Date.now()+DURATION,paused:false,remaining:DURATION,unlocked:{},seen:{brief:true},hints:{},hintCount:0,notes:"",selectedLocker:"",done:false,attempts:0}}
try{S=JSON.parse(localStorage.getItem(KEY)||"null");if(!S||typeof S.unlocked!=="object"||typeof S.end!=="number")S=null}catch{S=null}
function save(){try{S?localStorage.setItem(KEY,JSON.stringify(S)):localStorage.removeItem(KEY)}catch{}}
const esc=v=>String(v).replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const norm=v=>String(v??"").toUpperCase().replace(/[^A-Z0-9]/g,"");
function remaining(){return S.paused?S.remaining:S.end-Date.now()}
function format(ms){const v=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(v/60)).padStart(2,"0")+":"+String(v%60).padStart(2,"0")}
function table(head,rows){return '<div class="tablewrap"><table><thead><tr>'+head.map(x=>'<th>'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>'}
const chip=(s,c="")=>'<span class="chip '+c+'">'+esc(s)+'</span>';
const paper=(title,body,kicker="Harbourlight Cinema")=>'<article class="paper"><div class="kicker">'+esc(kicker)+'</div><h3>'+esc(title)+'</h3>'+body+'</article>';
const photo=(id,cap)=>'<canvas class="filephoto" data-art="'+id+'" role="img" aria-label="'+esc(cap)+'" width="1000" height="540"></canvas><p class="caption">'+esc(cap)+' · Click to enlarge</p>';
function external(label,url){return '<a class="secondary" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>'}
function showHome(){clearInterval(cctvPlay);app.innerHTML='<main class="screen"><div class="top"><div class="logo"><span>◈</span> ESCAPE ROOM HQ</div><button id="full" class="secondary">Full screen</button></div><section class="hero"><div><div class="kicker">Interactive investigation · Ages 12+</div><h1>The Vanishing Reel</h1><p><strong>Harbourlight Cinema, 19:15.</strong> A sold-out premiere is about to begin. The director opens the projection booth and discovers the master film has vanished. The case left behind is empty.</p><p>Five crew members, a broken security system, and a trail of records that don’t quite agree. You have until 20:00 to recover the master and explain what really happened.</p><p>Explore the evidence in any order. You decide what matters, which systems to unlock and who to question. Keep notes and compare records; a clue from the start may be needed much later.</p><button class="primary" id="start">'+(S&&!S.done?"Resume investigation":"Begin investigation")+'</button>'+(S&&!S.done?'<button class="secondary" id="restart">Start a new case</button>':'')+'<div class="brief-foot"><span><b>45 minutes</b> on the clock</span><span><b>One team</b> · one mystery</span><span><b>Paper and pens</b> optional</span></div></div><div class="hero-art"><img src="case/assets/cinema.webp" alt="An atmospheric cinema auditorium awaiting the premiere"></div></section></main>';drawAll();bindFull();document.getElementById("start").onclick=()=>{if(!S||S.done){S=fresh();chosen="brief"}else if(S.paused){S.paused=false;S.end=Date.now()+S.remaining;chosen=Object.keys(S.seen).at(-1)||"brief"}save();render()};document.getElementById("restart")?.addEventListener("click",()=>{if(confirm("Discard the saved investigation and start again?")){S=fresh();chosen="brief";save();render()}})}
function bindFull(){document.getElementById("full")?.addEventListener("click",()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>alert("Use F11 for full screen."))})}
function fileAvailable(id){const f=FILES[id];return !f[3]||S.unlocked[f[3]]}
function lockState(id){return !!LOCK_FOR[id]&&!S.unlocked[LOCK_FOR[id]]}
function navigate(id){if(!FILES[id]||!fileAvailable(id))return;clearInterval(cctvPlay);cctvPlay=null;chosen=id;S.seen[id]=true;showHints=false;save();render();window.scrollTo({top:0,behavior:"instant"})}
function reportLock(){return S.unlocked.vault?"":" · awaiting recovery"}
function render(){if(!S)return showHome();if(S.done)return showSuccess();if(!FILES[chosen]||!fileAvailable(chosen))chosen="brief";
const f=FILES[chosen];const active=SYSTEMS.filter(k=>S.unlocked[k]).length;const priorScroll=document.querySelector(".sidebar")?.scrollTop||0;
app.innerHTML='<main class="screen"><header class="gameHead"><div class="headleft"><div class="kicker">Harbourlight Cinema · Case file</div><h1>The Vanishing Reel</h1></div><div class="timer" id="timer"><small>UNTIL PREMIERE</small><span id="clock"></span></div><div class="headerActions"><button class="secondary" id="notebook">Notebook</button><button class="secondary" id="pause">Pause</button><button class="secondary" id="full">Full screen</button><button class="ghost" id="menu">Menu</button></div></header><div class="statusline">'+SYSTEMS.map(k=>'<span class="'+(S.unlocked[k]?"done":"")+'"></span>').join("")+'<span class="statustext">'+active+' / 7 case milestones</span></div><div class="desk"><aside class="sidebar" aria-label="Evidence files">'+GROUPS.map(([label,ids])=>{const available=ids.filter(fileAvailable);return available.length?'<div class="menuGroup"><h3>'+label+'</h3>'+available.map(id=>{const k=FILES[id],state=lockState(id);return '<button class="filebtn '+(id===chosen?"active ":"")+(state?"locked":"")+'" data-file="'+id+'"><span><span class="icon">'+(state?"▣":k[2]==="🔒"?"✓":k[2])+'</span> '+esc(k[0])+'</span>'+(state?'<span class="lock">LOCKED</span>':!S.seen[id]&&k[3]?'<span class="new">NEW</span>':'')+'</button>'}).join("")+'</div>':""}).join("")+'</aside><section class="mainpanel"><header class="filehead"><div><div class="kicker">'+esc(f[1])+'</div><h2>'+esc(f[0])+'</h2></div><button class="secondary" id="caseDesk">Case desk</button></header><div class="content">'+content(chosen)+'</div></section></div></main>';
document.querySelectorAll("[data-file]").forEach(b=>b.onclick=()=>navigate(b.dataset.file));const side=document.querySelector(".sidebar"),activeBtn=side?.querySelector(".filebtn.active");if(side){side.scrollTop=priorScroll;if(activeBtn){const a=activeBtn.getBoundingClientRect(),b=side.getBoundingClientRect();if(a.bottom>b.bottom-12)side.scrollTop+=a.bottom-b.bottom+20;else if(a.top<b.top+12)side.scrollTop-=b.top+20-a.top}}document.getElementById("caseDesk").onclick=()=>navigate("brief");document.getElementById("notebook").onclick=()=>navigate("notebook");document.getElementById("menu").onclick=()=>{pauseState();showHome()};document.getElementById("pause").onclick=pause;bindFull();bindContent();clock();if(S.paused)pauseDialog()
}
function pauseState(){if(!S.paused){S.remaining=remaining();S.paused=true;save()}}
function pause(){pauseState();pauseDialog()}
function pauseDialog(){pausedDialog=true;dialog.innerHTML='<div class="lockbox"><h3>Investigation paused</h3><p>Time remaining: '+format(remaining())+'</p><button class="primary" id="resume">Resume case</button><div><button class="ghost" id="pauseMenu">Back to menu</button></div></div>';if(!dialog.open)dialog.showModal();document.getElementById("resume").onclick=resume;document.getElementById("pauseMenu").onclick=()=>{pausedDialog=false;dialog.close();showHome()}}
function resume(){pausedDialog=false;dialog.close();S.end=Date.now()+S.remaining;S.paused=false;save();render()}
dialog.addEventListener("cancel",e=>{if(pausedDialog){e.preventDefault();resume()}});
function clock(){const c=document.getElementById("clock");if(!c||!S||S.done)return;const left=remaining();c.textContent=format(left);const el=document.getElementById("timer");el.classList.toggle("warn",left<5*60000);el.querySelector("small").textContent=left<=0?"OVERTIME · KEEP INVESTIGATING":"UNTIL PREMIERE"}
setInterval(clock,250);
function content(id){
 if(LOCK_FOR[id]){const k=LOCK_FOR[id];if(S.unlocked[k]&&k!=="report"){const n=LOCK_INFO[k].next;return '<div class="empty"><h3>Access granted</h3><p>The records are available in the evidence list.</p><button class="primary" data-file="'+n+'" style="margin-top:15px">Review recovered evidence</button></div>'}return lockPage(k)}
 switch(id){
 case "brief":return '<div class="docgrid"><div>'+paper("Incident at Harbourlight Cinema","<p><strong>19:15 – Incident report from director Alex King</strong></p><div class='line'></div><p>Tonight's youth film festival closes with the premiere of <em>The Glass Door</em>. The original master drive was signed into the projection booth earlier this evening. At 19:15 I found a different, empty case on the desk.</p><p>We have a complete running order, access records, staff details and CCTV. Several systems are locked. We must recover the original master before the 20:00 screening and establish why it was moved.</p><p><strong>Every conclusion needs supporting evidence. Check the source of any record before treating it as fact.</strong></p><div class='stamp'>URGENT · 20:00 PREMIERE</div>","Director’s incident note")+'</div><div>'+photo("booth","Projection booth, photo taken at 19:15")+'<p style="margin-top:12px">Investigate the evidence from the folders on the left. Locked systems can be opened whenever you have the relevant information. Keep a notebook. There is no prescribed puzzle order.</p></div></div><div class="filecards">'+[["booth","Inspect the scene"],["crew","Compare the crew"],["terminal","Access the terminal"]].map(([k,v])=>'<button data-file="'+k+'" class="filecard"><b>'+v+'</b><span>'+esc(FILES[k][0])+'</span></button>').join("")+'</div>';
 case "booth":return photo("booth","Scene photograph · captured at 19:15, projection booth")+"<p class='filerefs'>The original scene is intact. Enlarge the photograph if the small details are difficult to read.</p>";
 case "programme":return paper("Evening running order",'<p>Screen 1 · 29 December<br><strong>Updated at 18:05</strong> after the projector delay. These are actual cue slots, not the original printed programme.</p>'+table(["Scheduled","Actual cue","Film","Cue reference"],[
["18:00–18:12","18:12–18:24","Lantern Street","2816"],["18:12–18:24","18:24–18:36","Saffron Skies","3907"],["18:24–18:37","18:36–18:49","The Glass Door","5628"],["18:37–18:50","18:49–19:02","Tide Lines","9145"],["18:50–19:01","19:02–19:13","Last Bus Home","1834"],["19:01–19:12","19:13–19:24","Winter Light","7082"]])+'<div class="stamp">LIVE REVISED COPY</div>',"Screen 1 · Operations");
 case "pinmemo":return '<div class="docgrid">'+paper("Note stuck to the workstation",'<p style="font-size:1.35rem;font-family:Georgia,serif;line-height:1.6">Alex — changed the terminal PIN this evening. It is the cue reference of the film running when the <strong>original master was signed in</strong>. Use the actual running order, not the old printed programme. No letters.</p><div class="line"></div><p>PS: The access audit uses the building’s real clock.</p>',"Handwritten note")+'<div>'+photo("terminalnote","Staff workstation at the booth")+'</div></div>';
 case "crew":return '<div class="crewgrid">'+crew.map((p,i)=>'<article class="person"><div class="badge p'+i+'" role="img" aria-label="Fictional portrait and '+esc(p.bag)+'"><span class="patch">'+p.patch+'</span></div><div><div class="kicker">'+esc(p.role)+'</div><h3>'+esc(p.name)+'</h3><p>Registered pass: <strong>'+esc(p.pass)+'</strong></p><p>'+esc(p.coat)+' · '+esc(p.bag)+'</p><p class="small">'+esc(p.note)+'</p></div></article>').join("")+'</div><p class="filerefs">Digital photo-pass directory, issued 18:10. A registered pass can be temporarily lent via reception.</p>';
 case "statements":return '<p class="small">Initial statements collected at 19:16. No conclusions have been drawn.</p>'+[
["Nora Vale · Film editor","I signed the master into the booth, then worked in the editing suite. I did not return to projection after 18:49."],
["Finn Brook · Floor runner","My pass clip was loose, so I gave the pass back at reception and got another. I helped Theo with the sound check just before 19:00."],
["Ruby Finch · Publicity lead","I was dealing with posters. I used a borrowed pass earlier to carry programmes. I didn't take anything out of the booth."],
["Theo Lane · Sound engineer","Finn was standing beside the sound console from 18:50 until 18:56. I remember because we took a publicity photograph halfway through."],
["Imani Cole · Lighting assistant","The temperature warning came up on the booth monitor. I was on the gantry at the time. I heard the dispatch shelf scanner beep later."]].map(([n,v])=>'<article class="alibi"><b>'+esc(n)+'</b><p>“'+esc(v)+'”</p></article>').join("");
 case "press":return '<div class="docgrid"><div>'+photo("pressA","Press image A · sound studio")+'</div><div>'+photo("pressB","Press image B · poster wall")+'</div></div><p class="filerefs">Both photographs were stored by the event photographer’s phone, which was automatically synchronised to the building clock. The timestamps are in the images.</p>';
 case "safety":return paper("Emergency media handling procedure",'<p><strong>Policy 4.2 · Master drives</strong></p><p>Master copies must be stored below 25°C. If the projection booth exceeds <strong>35°C</strong>, the master must be moved to the emergency dispatch shelf immediately. Leave a clearly marked duplicate case at the booth to prevent a mistaken screening.</p><p>The dispatch shelf will automatically record the original asset reference and time. Cold-storage staff will move the master onwards to a locker.</p><div class="line"></div><p><strong>Important:</strong> The master and empty sample/duplicate cases have different asset references.</p><div class="stamp">SAFETY FIRST</div>',"Operations · Approved circular");
 case "flyer":return '<div class="docgrid"><div>'+photo("flyer","Original festival reference poster")+'</div>'+paper("Director’s reference card",'<p><strong>The Glass Door</strong></p><p>Opening visual reference: a double portrait of two French envoys painted in <strong>1533</strong> by <strong>Hans Holbein the Younger</strong>.</p><p>Our first scene plays with the idea that something familiar can be hidden in an ordinary view. The research folder contains the visual reference in full.</p><p>The director calls it “the picture you have to see from the side”.</p>'+external("Open web search","https://www.google.com/"),"Programme design")+'</div>';
 case "chat":return '<div class="chat">'+[
["18:40 · Alex","Has anyone checked the right-side camera? It rebooted after the projector delay."],
["18:45 · Imani","Just checked. My phone says 18:45. The CCTV monitor is showing 18:49. We need to correct it after tonight."],
["18:46 · Alex","Leave it alone for now. Access control, alarms and staff phones are all on the correct building time."],
["18:48 · Reception","One of the publicity team asked for a spare pass. Make sure it comes back before closing."],
["18:50 · Theo","Sound check has started. Finn is here helping with the cables."],
["19:06 · Archive stores","Cold storage reorganised. Check the recorded movements, as one planned transfer was cancelled."]].map(([n,v])=>'<article class="bubble"><b>'+esc(n)+'</b><p>'+esc(v)+'</p></article>').join("")+'</div>';
 case "audit":return '<p>Workstation audit recovered. All timestamps in this system are the actual <strong>building clock</strong>.</p>'+table(["Time","Location / sensor","Pass or asset","Event"],[
["18:37","Projection booth","M-731","Original master received"],
["18:49","Editing suite","N31","Entry"],
["18:51","Projection booth","Temperature","<span class='chip red'>47°C warning</span>"],
["18:52","Projection booth","F17","Entry granted"],
["18:54","Projection booth","F17","Exit"],
["18:55","Emergency dispatch shelf","M-731","Original asset intake confirmed"],
["18:56","Projection booth","D-604","Duplicate sample case registered"],
["18:58","Lighting gantry","I53","Exit"],
["19:15","Projection booth","Director","Incident opened"]])+'<p class="filerefs">The corridor camera is not part of this system. Retrieve its clip using the corresponding camera timestamp.</p>';
 case "passes":return '<p>Reception’s temporary pass record explains how the issued pass number can differ from the person carrying it.</p>'+table(["Time","Pass","Action","Notes"],[
["18:10","F17","Issued to Finn Brook","Floor runner"],
["18:47","F17","Returned at reception","Loose clip"],
["18:47","G62","Temporary replacement issued","Finn Brook"],
["18:48","F17","Temporary loan approved","Publicity / poster task – name illegible"],
["18:50","R26","Marked damaged","Clip cracked"],
["19:01","F17","Returned to desk","Loan closed"]])+'<div class="warnbox"><strong>Reminder:</strong> Issued pass identification is not conclusive if the pass is temporarily loaned.</div>';
 case "footage":return '<div class="cctvwrap"><canvas id="cctv" width="1000" height="540" role="img" aria-label="Security recording, corridor outside projection booth"></canvas><div class="controls"><button class="secondary" id="play">Play sequence</button><input id="scrub" type="range" min="0" max="'+(CCTV_STILLS.length-1)+'" step="1" value="0" aria-label="Recording position"><span id="frameTime" class="small"></span><button class="secondary" id="enlargeCCTV">Enlarge still</button></div><div class="frames">'+CCTV_STILLS.map(({time:t},i)=>'<button data-frame="'+i+'" class="secondary">'+t+'</button>').join("")+'</div></div><p class="filerefs">Six sampled security stills from CAM-2. The sequence skips the uneventful intervals; the timestamps show the actual camera times, not playback time. The camera clock was not synchronised after reboot.</p>';
 case "message":return '<div class="voicebox"><div class="kicker">Interview recording · 19:19</div><h3>Ruby Finch, publicity lead</h3><p>Follow-up secured using the case evidence. The interview was recorded by the fictional security team.</p><button class="secondary" id="voice">Play voice message</button><blockquote id="voiceText">“All right, I did move the master. I saw the temperature warning when I came upstairs. The safety circular says to get it out of the booth, so I took the master to the emergency dispatch shelf and registered an empty sample case in its place. I was worried they would blame me for stopping the premiere. I don’t know which cold-storage locker the master ended up in. The archive password is the object hidden at the feet of the two men in the opening artwork. It looks like a strange smear from the front. Use the reference poster.”</blockquote></div><p class="filerefs">The interview confirms the intake location but not the final locker. The original asset’s movement log is held by the archive system.</p>';
 case "storyboard":return '<p>Six frames from the rough cut of <em>The Glass Door</em>. The frame codes are part of the physical scene. Inspect the stills and compare them against the final edit notes.</p><div class="choicegrid">'+[
["shot-train","Railway station"],["shot-gull","Gull"],["shot-lighthouse","Lighthouse"],["shot-ticket","Ticket"],["shot-lantern","Lantern"],["shot-clock","Clock"]].map(([a,b])=>'<button class="shot" data-zoom="'+a+'"><canvas data-art="'+a+'" width="720" height="720" role="img" aria-label="'+b+' film still"></canvas><small>'+esc(b)+'</small></button>').join("")+'</div><p class="filerefs">Archive protocol: the four retained frame digits, in final screening order, are the recovery keypad PIN.</p>';
 case "edit":return '<div class="docgrid">'+paper("Final edit note · director",'<p>Rough cut contained six shots. We’ve dropped two because they interrupted the story: the shot of the living creature and the shot of the paper object.</p><p>The film must start on the coast, at the structure that guides vessels. The station shot must be last.</p><p>The shot with the clock chime occurs immediately before the lantern is lit.</p><div class="stamp">FINAL CUT · 4 SHOTS</div>',"Editor’s final instructions")+paper("Archive security protocol",'<p>At the premiere, a recovery key is encoded in the exact final cut of the film. Each frame contains a single in-world number recorded in its scenery.</p><p>Write down the digits from the <strong>retained shots, in screening order</strong>. Do not use the order in which the rough contact sheet happens to be arranged.</p><p>Use this four-digit PIN together with the current locker ID to recover the master.</p>',"Archive workstation")+'</div>';
 case "ledger":return '<p>Tracking search returned the emergency dispatch records for original and duplicate assets. These are sorted by time.</p>'+table(["Time","Asset","From","To","Status"],[
["18:55","M-731","Projection booth","Dispatch tray 2",chip("Confirmed")],
["18:56","D-604","Reception","Projection booth",chip("Confirmed")],
["18:59","M-731","Dispatch tray 2","B12",chip("Confirmed")],
["19:02","M-713","Dispatch tray 1","D06",chip("Confirmed")],
["19:05","M-731","B12","D06",chip("VOID","red")],
["19:06","M-731","B12","C14",chip("Confirmed")],
["19:09","D-604","Projection booth","A11",chip("Confirmed")],
["19:10","M-713","D06","B13",chip("Confirmed")]])+'<p class="filerefs">Only confirmed transfers change an asset’s location. A void entry was never completed. D06 is a temporary holding bay, not a locker.</p>';
 case "map":return '<p>Cold-store locker wall. Select the compartment you believe contains the original master and proceed to the recovery lock. The transfer docket establishes the current location.</p><div class="board">'+["A","B","C","D"].flatMap(row=>[11,12,13,14].map(n=>{const v=row+n;return '<button class="locker '+(S.selectedLocker===v?"chosen":"")+'" data-locker="'+v+'">'+v+'</button>'})).join("")+'</div><button class="primary" data-file="vault">Open recovery lock</button>';
 case "notebook":return '<p>Write down names, times, numbers and connections as you investigate. Notes are saved automatically on this device.</p><textarea class="notebook" id="notes" placeholder="What do we know so far?">'+esc(S.notes)+'</textarea><p class="filerefs">Nothing in the notebook is submitted or shared.</p>';
 default:return '<p>File unavailable.</p>';
 }}
function lockPage(k){const L=LOCK_INFO[k];if(L.needs&&!S.unlocked[L.needs]){return '<div class="lockbox"><div class="biglock">▣</div><h3>'+esc(L.title)+'</h3><p>This system is not available until its evidence has been recovered.</p><button class="secondary" id="lockedHint">Need a nudge?</button><div class="hint" id="prereq" hidden>'+esc(({camera:"Retrieve the camera footage.",interview:"Identify and interview the crew member seen on the camera.",archive:"Unlock the storyboard archive.",tracking:"Obtain the storage tracking records.",vault:"Recover the master from the locker."})[L.needs]||"Check the case files.")+'</div></div>'}
 return '<div class="lockbox"><div class="biglock">◈</div><h3>'+esc(L.title)+'</h3><p>'+esc(L.description)+'</p><form class="unlockForm" id="unlock" data-lock="'+k+'">'+L.fields.map(([id,label,kind,opts])=>'<div><label for="field-'+id+'">'+esc(label)+'</label>'+(kind==="select"?'<select required id="field-'+id+'"><option value="">Choose...</option>'+opts.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("")+'</select>':'<input required id="field-'+id+'" autocomplete="off" spellcheck="false" placeholder="'+esc(opts)+'" value="'+(id==="locker"&&S.selectedLocker?esc(S.selectedLocker):"")+'">')+'</div>').join("")+'<button class="primary" type="submit">'+(k==="report"?"Submit incident report":"Unlock")+'</button><p class="feedback" id="feedback" role="status"></p></form><div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap"><button class="secondary" id="hint">Show hint</button>'+(k==="archive"?external("Investigate the web","https://www.google.com/"):"")+'</div><div id="hints"></div></div>';
}
function hintRender(k){const n=S.hints[k]||0,L=LOCK_INFO[k],b=document.getElementById("hint"),h=document.getElementById("hints");if(!b||!h)return;b.textContent=showHints&&n<L.hints.length?"Next hint":showHints?"Hide hints":n?"View hints":"Show hint";h.innerHTML=showHints&&n?'<div class="hint">'+L.hints.slice(0,n).map((v,i)=>'<p><b>Hint '+(i+1)+':</b> '+esc(v)+'</p>'+(L.links?.[i]?'<div class="labelstrip">'+L.links[i].map(([a,b])=>external(a,b)).join("")+'</div>':"")).join("")+'</div>':""}
function submitLock(k){const L=LOCK_INFO[k];const v=L.fields.map(([id])=>document.getElementById("field-"+id).value);const ok=v.every((x,i)=>norm(x)===norm(L.answers[i]));S.attempts++;if(!ok){save();document.getElementById("feedback").textContent="That combination is not supported by the evidence. Check the records again.";return}
 S.unlocked[k]=true;save();if(k==="report"){S.done=true;S.finished=remaining();save();window.scrollTo(0,0);setTimeout(showSuccess,120);return}if(k==="camera")cctvFrame=0;navigate(L.next);toast(L.toast)}
function toast(t){document.querySelector(".toast")?.remove();const e=document.createElement("div");e.className="toast";e.textContent=t;e.setAttribute("role","status");document.body.append(e);clearTimeout(toastId);toastId=setTimeout(()=>e.remove(),4000)}
function bindContent(){document.querySelectorAll(".content [data-file]").forEach(b=>b.onclick=()=>navigate(b.dataset.file));document.getElementById("notes")?.addEventListener("input",e=>{S.notes=e.target.value;save()});document.getElementById("lockedHint")?.addEventListener("click",()=>document.getElementById("prereq").hidden=false);
 const form=document.getElementById("unlock");if(form){const k=form.dataset.lock;form.onsubmit=e=>{e.preventDefault();e.stopPropagation();submitLock(k)};document.getElementById("hint").onclick=()=>{const n=S.hints[k]||0;if(!showHints&&n){showHints=true}else if(n<LOCK_INFO[k].hints.length){S.hints[k]=n+1;S.hintCount++;showHints=true;save()}else showHints=!showHints;hintRender(k)};hintRender(k)}
 document.querySelectorAll("[data-locker]").forEach(b=>b.onclick=()=>{S.selectedLocker=b.dataset.locker;save();navigate("vault")});
 drawAll();
 document.querySelectorAll("canvas.filephoto").forEach(c=>c.onclick=()=>zoomArt(c.dataset.art));
 document.querySelectorAll("[data-zoom]").forEach(b=>b.onclick=()=>zoomArt(b.dataset.zoom));
 document.getElementById("voice")?.addEventListener("click",()=>{if("speechSynthesis" in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(document.getElementById("voiceText").textContent);u.lang="en-GB";u.rate=.92;speechSynthesis.speak(u)}else alert("Voice playback is unavailable. Read the transcript.")});
 if(chosen==="footage"){drawCCTV();document.getElementById("scrub").oninput=e=>{cctvFrame=Number(e.target.value);drawCCTV()};document.querySelectorAll("[data-frame]").forEach(b=>b.onclick=()=>{cctvFrame=Number(b.dataset.frame);drawCCTV()});document.getElementById("play").onclick=()=>{if(cctvPlay){clearInterval(cctvPlay);cctvPlay=null;document.getElementById("play").textContent="Play sequence";return}cctvFrame=0;drawCCTV();document.getElementById("play").textContent="Pause sequence";cctvPlay=setInterval(()=>{if(chosen!=="footage"||cctvFrame===CCTV_STILLS.length-1){clearInterval(cctvPlay);cctvPlay=null;const p=document.getElementById("play");if(p)p.textContent="Play sequence";return}cctvFrame++;drawCCTV()},1800)};document.getElementById("enlargeCCTV").onclick=()=>zoomArt("cctv-"+cctvFrame)}
}
function zoomArt(id){dialog.innerHTML='<div class="dialog-top"><button class="secondary" id="closeDialog">Close enlarged evidence</button></div><canvas data-art="'+esc(id)+'" width="'+(id.startsWith("shot-")?1100:1500)+'" height="'+(id.startsWith("shot-")?1100:810)+'"></canvas>';dialog.showModal();drawAll(dialog);document.getElementById("closeDialog").onclick=()=>dialog.close()}
function showSuccess(){clearInterval(cctvPlay);const timed=S.finished>0;app.innerHTML='<main class="screen bigresult"><section class="lockbox"><div class="kicker">Harbourlight Cinema · Case closed</div><h1>Premiere saved!</h1><p>You recovered master M-731 from locker C14. The film was never stolen: Ruby moved it to protect it after the overheating warning, but the transfer records obscured its destination.</p><p><strong>'+ (timed?'You completed the investigation with '+format(S.finished)+' remaining.':'You solved the case in overtime!')+'</strong></p><div class="stats"><div><b>'+format(DURATION-S.finished)+'</b>Time taken</div><div><b>'+S.hintCount+'</b>Hints used</div><div><b>7 / 7</b>Milestones</div></div><div class="review-actions"><button class="primary" id="reviewEvidence">Review visual evidence</button><button class="secondary" id="again">Return to menu</button></div></section></main>';document.getElementById("again").onclick=showHome;document.getElementById("reviewEvidence").onclick=()=>showEvidenceReview("footage")}
// Original fictional photographic-style illustrations. Exact numbers and symbols
// are drawn as part of the evidence, so every clue is stable and zoomable.
// Photographic evidence is stored as contact sheets to preserve character and scene continuity.
// Keep the recorded timestamps in the game rather than asking an image model to invent them.
const PHOTO_SHEETS = {
  cctv: { file: "cctv-contact-v7.webp", cols: 2, rows: 2 },
  press: { file: "press-contact.webp", cols: 1, rows: 2 },
  stills1: { file: "film-contact1.webp", cols: 3, rows: 1 },
  stills2: { file: "film-contact2.webp", cols: 3, rows: 1 }
};
const PHOTO_FRAME = {
  ...Object.fromEntries(CCTV_STILLS.map(({panel},i)=>["cctv-"+i,["cctv",panel]])),
  pressA: ["press",0], pressB: ["press",1],
  "shot-lighthouse": ["stills1",0], "shot-clock": ["stills1",1], "shot-lantern": ["stills1",2],
  "shot-train": ["stills2",0], "shot-gull": ["stills2",1], "shot-ticket": ["stills2",2]
};
const photoCache = {};
function loadEvidenceSheet(key) {
  if(!photoCache[key]){
    const img = new Image();
    photoCache[key] = new Promise((resolve,reject)=>{
      img.onload=()=>resolve(img);
      img.onerror=reject;
      img.src="case/assets/"+PHOTO_SHEETS[key].file;
    });
    photoCache[key].catch(()=>{});
  }
  return photoCache[key];
}
Object.keys(PHOTO_SHEETS).forEach(loadEvidenceSheet);

function paintEvidencePhoto(canvas,id,image){
  const [key,index] = PHOTO_FRAME[id], sheet=PHOTO_SHEETS[key];
  const ctx=canvas.getContext("2d"), w=canvas.width, h=canvas.height;
  const cropW=image.naturalWidth/sheet.cols, cropH=image.naturalHeight/sheet.rows;
  const inset=2, sx=(index%sheet.cols)*cropW+inset, sy=Math.floor(index/sheet.cols)*cropH+inset;
  const sw=cropW-2*inset, sh=cropH-2*inset;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
  ctx.fillStyle="#0c1013";ctx.fillRect(0,0,w,h);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  const scale=Math.min(w/sw,h/sh), dw=sw*scale,dh=sh*scale, dx=(w-dw)/2,dy=(h-dh)/2;
  ctx.drawImage(image,sx,sy,sw,sh,dx,dy,dw,dh);
  // These are original camera/phone metadata, not part of the generated image.
  if(key==="cctv"||key==="press"){
    const sc=w/1000;
    ctx.setTransform(sc,0,0,sc,0,0);
    const H=h/sc;
    function label(x,y,content,size,align="left",colour="#f0f3e8"){
      ctx.fillStyle=colour;ctx.font="600 "+size+"px monospace";ctx.textBaseline="middle";ctx.textAlign=align;
      ctx.shadowColor="#000";ctx.shadowBlur=5;ctx.shadowOffsetX=1;ctx.shadowOffsetY=1;ctx.fillText(content,x,y);ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;
    }
    if(key==="cctv"){
      const f=Number(id.slice(5));
      ctx.fillStyle="rgba(5,9,10,.78)";ctx.fillRect(0,0,1000,39);ctx.fillRect(0,H-40,1000,40);
      label(18,20,"CAM-2  /  PROJECTION CORRIDOR",19);
      label(18,H-20,"29 DEC  "+CCTV_STILLS[f].time,23);
      label(982,H-20,"● REC",20,"right","#cee5c1");
    }else{
      const A=id==="pressA";
      // A photographer's metadata strip keeps the time perfectly readable even when zoomed.
      ctx.fillStyle="rgba(10,13,16,.82)";ctx.fillRect(0,H-42,1000,42);
      label(16,H-21,A?"29 DEC  18:53:04":"29 DEC  18:46:21",23);
      label(984,H-21,A?"PHOTO 21 / SOUND STUDIO":"PHOTO 17 / POSTER WALL",17,"right");
    }
  }
  ctx.restore();
}
function artCanvas(canvas,id){
 if(PHOTO_FRAME[id]){
   const token=Symbol(id);canvas._photoToken=token;
   const ctx=canvas.getContext("2d");ctx.fillStyle="#11171a";ctx.fillRect(0,0,canvas.width,canvas.height);
   loadEvidenceSheet(PHOTO_FRAME[id][0]).then(image=>{
     if(canvas._photoToken===token)paintEvidencePhoto(canvas,id,image);
   }).catch(()=>{if(canvas._photoToken===token)drawIllustratedEvidence(canvas,id)});
   return;
 }
 drawIllustratedEvidence(canvas,id)
}
function drawIllustratedEvidence(canvas,id){
 const c=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
 const logical=id==="hero"?[780,700]:id.startsWith("shot-")?[580,400]:[1000,540];const [W,H]=logical;
 c.save();c.setTransform(w/W,0,0,h/H,0,0);c.clearRect(0,0,W,H);
 const R=(x,y,ww,hh,f,s=null,l=1)=>{c.fillStyle=f;c.fillRect(x,y,ww,hh);if(s){c.strokeStyle=s;c.lineWidth=l;c.strokeRect(x,y,ww,hh)}};
 const line=(x,y,a,b,f="#111",l=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=f;c.lineWidth=l;c.stroke()};
 const poly=(p,f,s=null,l=1)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}};
 const ellipse=(x,y,rx,ry,f,s=null,l=1)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}};
 const tx=(x,y,t,size=20,f="#fff",font="700 system-ui",align="left")=>{c.fillStyle=f;c.font=font.replace("system-ui",size+"px system-ui").replace("monospace",size+"px monospace");c.textAlign=align;c.textBaseline="middle";c.fillText(t,x,y)};
 const gradient=(x,y,a,b,stops)=>{let g=c.createLinearGradient(x,y,a,b);stops.forEach(([n,f])=>g.addColorStop(n,f));return g};
 const star=(x,y,r,f)=>{let p=[];for(let i=0;i<10;i++){let a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}poly(p,f)};
 let seed=83913;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const grain=(opacity=.07)=>{c.save();for(let i=0;i<2800;i++){c.globalAlpha=rand()*opacity;R(rand()*W,rand()*H,1+rand()*3,1+rand()*3,rand()>.5?"#fff":"#000")}c.restore()};
 const vignette=()=>{let g=c.createRadialGradient(W*.5,H*.45,Math.min(W,H)*.18,W*.5,H*.45,Math.max(W,H)*.64);g.addColorStop(0,"#0000");g.addColorStop(1,"#0007");R(0,0,W,H,g)};
 function badge(x,y,text,fill="#ccba8f"){R(x,y,120,52,"#171e22","#53636a",2);R(x+6,y+6,108,40,fill);tx(x+60,y+27,text,20,"#283139","800 system-ui","center")}
 function casebox(x,y,ww,hh,label,open=false){poly([[x,y+30],[x+ww-34,y],[x+ww,y+24],[x+40,y+hh]],"#1c262a","#4f585b",3);poly([[x+40,y+hh],[x+ww,y+24],[x+ww,y+55],[x+40,y+hh+32]],"#101719","#455054",3);poly([[x,y+30],[x+40,y+hh],[x+40,y+hh+32],[x,y+60]],"#202c2e","#566064",2);for(let i=0;i<4;i++)line(x+25+i*ww/5,y+38,x+55+i*ww/5,y+hh-13,"#3b494c",3);if(open){poly([[x,y+28],[x+ww-35,y],[x+ww-34,y-82],[x+7,y-60]],"#263238","#698087",3);poly([[x+9,y+16],[x+ww-44,y-10],[x+ww-43,y-67],[x+16,y-50]],"#0d171f","#40525b",1);poly([[x+18,y+35],[x+ww-42,y+13],[x+ww-8,y+31],[x+52,y+hh-12]],"#080d10","#53616a",3)}
 c.save();c.translate(x+ww*.48,y+hh*.55);c.rotate(-.12);R(-73,-17,146,35,"#e5ce9d","#fff0c9");tx(0,1,label,23,"#1b292d","800 monospace","center");c.restore()}
 if(id==="hero"){
 R(0,0,W,H,gradient(0,0,780,700,[[0,"#30413f"],[.5,"#24282a"],[1,"#0d141d"]]));R(64,35,652,270,"#111d21","#8b7660",6);R(83,52,614,234,gradient(83,52,697,286,[[0,"#342d2b"],[.5,"#493d2c"],[1,"#1a252b"]]));tx(390,90,"HARBOURLIGHT",29,"#e9c48a","800 system-ui","center");tx(390,127,"CINEMA",19,"#c6a774","700 system-ui","center");ellipse(390,200,84,65,"#15282d","#ba9562",5);for(let i=0;i<5;i++){let a=i*Math.PI*2/5;ellipse(390+Math.cos(a)*47,200+Math.sin(a)*37,16,15,"#b9a37d")}ellipse(390,200,12,12,"#d7c9a2");R(0,445,W,255,gradient(0,445,0,700,[[0,"#614f39"],[1,"#242320"]]));for(let i=0;i<9;i++)line(0,460+i*32,W,450+i*39,"#6e5b41",1);casebox(155,455,440,150,"D-604",true);ellipse(600,325,50,50,"#cebd91","#181c20",8);tx(600,325,"20:00",19,"#253137","800 monospace","center");grain(.13);vignette();
 }else if(id==="booth"){
 R(0,0,W,H,gradient(0,0,1000,540,[[0,"#34444a"],[.55,"#202e34"],[1,"#131b20"]]));R(0,0,620,280,"#454f4b");for(let y=20;y<280;y+=55)line(0,y,620,y,"#505b53",2);
 R(665,27,275,225,"#172329","#748184",6);R(680,42,245,195,gradient(680,42,925,237,[[0,"#0b151d"],[1,"#203e49"]]));tx(802,75,"BOOTH SENSOR",22,"#9bb4b4","800 monospace","center");tx(802,125,"47°C",52,"#ff9d7b","800 monospace","center");tx(802,171,"WARNING",24,"#fdba83","800 monospace","center");R(800,252,12,50,"#1d2729");R(746,300,110,8,"#263638");
 R(52,43,294,200,"#997c4f","#2b2722",5);c.save();c.translate(72,57);c.rotate(.025);R(0,0,255,170,"#f5e7c7","#bca879",2);R(0,0,255,38,"#cfb981");tx(12,19,"MASTER HANDOVER",22,"#283139","800 monospace");tx(13,59,"Asset: M-731",26,"#25313a","800 monospace");tx(13,96,"Received: 18:37",25,"#25313a","800 monospace");tx(13,134,"Signed: N. Vale",20,"#3b4544","700 system-ui");c.restore();R(185,34,30,16,"#ccbd90");
 R(380,68,221,127,"#766f57","#222a2d",4);tx(490,98,"SCREEN 1",25,"#f0dfb5","800 monospace","center");tx(490,144,"GLASS DOOR",28,"#f0dfb5","800 monospace","center");tx(490,176,"Premiere 20:00",17,"#ded1ac","700 system-ui","center");
 R(0,300,W,240,gradient(0,300,0,540,[[0,"#827055"],[1,"#352f29"]]));for(let j=0;j<6;j++)line(0,315+j*45,W,307+j*47,"#685b47",1.5);casebox(342,386,450,98,"D-604",true);
 c.save();c.translate(82,333);c.rotate(-.12);R(0,0,212,135,"#efe2bd","#bfa674",2);tx(12,18,"SAMPLE CASE",23,"#25313a","800 monospace");tx(12,56,"D-604",28,"#263139","800 monospace");tx(12,92,"EMPTY",22,"#b05c45","800 monospace");c.restore();R(0,0,W,32,"#07111bd4");tx(15,16,"BOOTH / DSC_1915",18,"#c2c7be","700 monospace");grain(.11);vignette()
 }else if(id==="terminalnote"){
 R(0,0,W,H,gradient(0,0,W,H,[[0,"#455154"],[1,"#1a242a"]]));R(105,65,790,370,"#12191d","#6f7773",7);R(126,86,748,328,"#0d2129");tx(500,175,"STAFF WORKSTATION",42,"#c3d6cc","800 monospace","center");tx(500,249,"PIN REQUIRED",34,"#e8bd79","800 monospace","center");R(413,298,174,45,"#16353d","#76928b",2);tx(500,321,"● ● ● ●",24,"#a7c7bf","700 monospace","center");
 }else if(id==="pressA"||id==="pressB"){
 const A=id==="pressA";R(0,0,W,H,gradient(0,0,W,H,[[0,"#46594f"],[1,"#1b2c35"]]));if(A){R(0,320,W,220,"#594e3c");R(70,57,270,202,"#101f26","#6f827d",4);for(let i=0;i<9;i++){R(85+i*26,91,20,117,"#283b3d");line(95+i*26,100,95+i*26,181,"#90a3a0",2);R(87+i*26,120+(i%3)*18,16,12,"#d1ab6a")}tx(205,240,"SOUND CONTROL",20,"#a0b2ac","800 system-ui","center");}
 else{R(54,65,350,300,"#b1a079","#6e5b44",4);tx(229,101,"YOUTH FILM",30,"#34312b","800 system-ui","center");tx(229,144,"PREMIERE",44,"#34312b","800 system-ui","center");star(229,237,62,"#8c5144")}
 function person(x,y,name,colour,patch){ellipse(x,y,46,57,"#b28d75","#5d5348",2);poly([[x-45,y-15],[x-49,y-47],[x-18,y-65],[x+28,y-60],[x+48,y-28],[x+39,y-4],[x+14,y-19],[x-19,y-26]],"#262d30");ellipse(x-16,y+4,3,3,"#2f3532");ellipse(x+18,y+4,3,3,"#2f3532");line(x-12,y+28,x+12,y+28,"#6d4c42",2);poly([[x-95,y+190],[x-87,y+89],[x-45,y+61],[x+46,y+61],[x+87,y+88],[x+95,y+190]],colour,"#152226",3);R(x+21,y+92,65,70,"#283940","#829091",2);if(patch==="★")star(x+54,y+126,22,"#e1c78c");else if(patch==="☾"){ellipse(x+54,y+126,19,19,"#dec784");ellipse(x+64,y+120,15,15,"#283940")}R(x-70,y+161,122,34,"#e0d3b6");tx(x-9,y+178,name,22,"#253139","800 monospace","center")}
 if(A){person(480,207,"FINN","#273b4a","★");person(725,197,"THEO","#6d7251","☾")}else{person(584,198,"RUBY","#3a3a3a","★");person(810,216,"NORA","#c1ac86","◆")}
 R(0,0,W,37,"#101c21d9");tx(16,19,A?"PHOTO 21 / SOUND STUDIO":"PHOTO 17 / POSTER WALL",18,"#edeee3","800 monospace");R(0,490,W,50,"#162127db");tx(24,514,A?"29 DEC  18:53:04":"29 DEC  18:46:21",23,"#eeeddd","800 monospace");grain(.14);vignette()
 }else if(id==="flyer"){
 R(0,0,W,H,"#252c31");R(80,28,840,484,"#e5d2ab","#e9dbbd",6);R(97,45,806,450,"#293c42");tx(500,82,"HARBOURLIGHT YOUTH FILM FESTIVAL",24,"#e3c994","800 system-ui","center");
 poly([[180,132],[485,132],[485,356],[180,356]],"#7a8d82","#dccca5",4);poly([[515,132],[820,132],[820,356],[515,356]],"#8f9c87","#dccca5",4);
 function flatman(x){ellipse(x,190,38,39,"#c9ae7d");poly([[x-75,338],[x-58,235],[x-20,221],[x+20,221],[x+60,235],[x+74,338]],"#39403a","#d6c9a3",2)}
 flatman(330);flatman(665);poly([[383,319],[620,381],[570,370],[340,329]],"#c4b58b");tx(500,398,"THE GLASS DOOR",54,"#f1e4bf","800 system-ui","center");tx(500,447,"A visual homage to H. Holbein the Younger, 1533",22,"#dac397","700 system-ui","center");tx(500,479,"PREMIERE 20:00",18,"#dac397","800 monospace","center");grain(.1);vignette()
 }else if(id.startsWith("cctv-")){
 const frameIndex=Number(id.split("-")[1]), f=CCTV_STILLS[frameIndex].panel;R(0,0,W,H,gradient(20,0,980,540,[[0,"#4f5552"],[.55,"#222f30"],[1,"#141e20"]]));poly([[0,0],[1000,0],[775,78],[222,78]],"#4c5351");poly([[0,540],[1000,540],[775,365],[220,365]],"#505c58");poly([[0,0],[222,78],[222,365],[0,540]],"#394542");poly([[1000,0],[775,78],[775,365],[1000,540]],"#343d3c");R(222,78,553,287,"#66706a");R(413,97,177,268,"#273432","#82928b",4);R(426,109,150,245,"#26322f");R(551,232,11,40,"#b2bdb1");R(427,124,148,49,"#d3d2ba");tx(501,145,"PROJECTION",19,"#253432","800 monospace","center");
 for(let i=0;i<7;i++)line(i*180,540,250+i*78,365,"#75807a",1);for(let i=0;i<4;i++)line(0,390+i*40,1000,390+i*40,"#68736b",1);
 if(f===1||f===2||f===3){const x=f===1?326:f===2?538:670,y=f===1?240:f===2?234:240;ellipse(x+3,430,73,13,"#101b1ca0");poly([[x-40,y+72],[x-31,y+172],[x-53,y+187],[x-14,y+187],[x+2,y+117],[x+26,y+174],[x+18,y+190],[x+55,y+190],[x+47,y+70]],"#192626","#3a4945",2);poly([[x-58,y+82],[x-44,y-6],[x-17,y-25],[x+23,y-27],[x+47,y-7],[x+58,y+82]],"#2c3535","#79827d",2);ellipse(x,y-36,29,39,"#292f30","#68746e",3);ellipse(x+5,y-34,18,26,"#606963");poly([[x-20,y-42],[x+14,y-64],[x+30,y-24],[x+6,y-11],[x-24,y-20]],"#31393a");line(x-48,y+6,x+37,y+78,"#b4b5a7",5);R(x+5,y+40,87,79,"#313c3d","#b4bfb3",2);star(x+49,y+75,21,"#ddd4a6");if(f>=2){R(x-96,y+69,64,47,"#253032","#b7bdb4",2);R(x-84,y+61,40,11,"#292f2f","#b7bdb4",2);}}
 for(let y=0;y<H;y+=5)R(0,y,W,1,"#17252638");R(0,0,W,40,"#081314e5");tx(18,20,"CAM-2  /  PROJECTION CORRIDOR",20,"#d1dbcd","800 monospace");R(0,495,W,45,"#0a1516d9");tx(20,518,"29 DEC   "+CCTV_STILLS[frameIndex].time,23,"#e2e7cc","800 monospace");tx(980,517,"● REC",20,"#c1d8b4","800 monospace","right");grain(.17);vignette()
 }else if(id.startsWith("shot-")){
 R(0,0,W,H,gradient(0,0,W,H,[[0,"#435f69"],[.57,"#b7a88b"],[1,"#2a3a40"]]));const a=id.slice(5);
 if(a==="lighthouse"){R(0,232,W,168,gradient(0,230,0,400,[[0,"#66838a"],[1,"#293a42"]]));poly([[0,400],[120,260],[263,246],[341,273],[399,400]],"#5d5e51");poly([[175,266],[235,65],[283,65],[334,266]],"#d4c6a3","#756c5c",3);poly([[224,65],[294,65],[283,35],[236,35]],"#632e2a");R(235,45,51,28,"#efcf87","#5b493c",2);R(235,182,37,84,"#573a31");R(285,229,34,31,"#efe0b9","#6c5a46");tx(302,245,"7",24,"#2c3639","800 monospace","center");poly([[294,65],[580,35],[580,120]],"#e8c8914a")}
 else if(a==="clock"){R(0,0,W,H,gradient(0,0,W,H,[[0,"#8e7b61"],[1,"#423a33"]]));ellipse(290,187,144,144,"#413a36","#bfae88",9);ellipse(290,187,127,127,"#e8d7b0","#71624d",3);for(let j=1;j<=12;j++){const ang=(j-3)*Math.PI/6;tx(290+100*Math.cos(ang),187+100*Math.sin(ang),String(j),21,"#333431","700 monospace","center")}line(290,187,245,126,"#25343a",7);line(290,187,290,267,"#25343a",5);ellipse(290,187,8,8,"#25343a");R(408,294,52,39,"#decba3","#5f5546",2);tx(434,313,"2",28,"#293439","800 monospace","center")}
 else if(a==="lantern"){R(0,0,W,H,gradient(0,0,W,H,[[0,"#162934"],[1,"#4e4339"]]));let glow=c.createRadialGradient(290,203,25,290,203,180);glow.addColorStop(0,"#fbd887b0");glow.addColorStop(1,"#e5b76c00");R(0,0,W,H,glow);R(198,94,184,216,"#574e3c","#93836a",4);R(217,115,147,173,"#e4b45d","#605744",5);poly([[198,94],[382,94],[352,55],[228,55]],"#41413c");poly([[208,309],[372,309],[392,341],[188,341]],"#3e4644");ellipse(290,202,32,70,"#ffe6a0");line(290,113,290,285,"#65553c",6);R(316,309,49,30,"#e0ce9d","#504b3b",2);tx(340,325,"9",23,"#293539","800 monospace","center")}
 else if(a==="train"){R(0,0,W,H,gradient(0,0,W,H,[[0,"#a0aaa0"],[1,"#42505c"]]));R(0,247,W,153,"#625e53");poly([[25,400],[205,251],[251,251],[109,400]],"#282f32");poly([[400,400],[326,251],[366,251],[487,400]],"#282f32");for(let y=270;y<400;y+=30)line(50,y,528,y,"#8a806d",3);R(105,117,382,172,"#3d4d4d","#182731",4);R(129,138,335,85,"#9ba591","#243c3e",3);for(let j=0;j<4;j++)R(143+j*80,151,65,59,"#536e72","#263741",3);R(105,250,382,39,"#625d46");ellipse(173,288,29,29,"#252e32");ellipse(418,288,29,29,"#252e32");R(466,103,79,54,"#e2d4ac","#4c5955",2);tx(506,130,"4",32,"#283437","800 monospace","center")}
 else if(a==="ticket"){R(0,0,W,H,"#795e42");for(let i=0;i<6;i++)line(0,i*81,W,i*81,"#a1845f",2);c.save();c.translate(110,75);c.rotate(.15);R(0,0,370,200,"#e9d4a1","#635847",4);tx(185,45,"HARBOURLIGHT",30,"#393c34","800 monospace","center");tx(185,96,"ADMIT ONE",40,"#393c34","800 monospace","center");R(20,132,70,45,"#c78867");tx(55,155,"8",30,"#343a35","800 monospace","center");c.restore()}
 else if(a==="gull"){R(0,0,W,H,gradient(0,0,W,H,[[0,"#6b8793"],[1,"#b2b9a5"]]));R(0,285,W,115,"#526b72");poly([[40,194],[187,151],[270,207],[331,169],[507,132],[435,215],[334,240],[287,267],[244,245],[151,217]],"#e0d9ba","#536b6e",3);ellipse(292,217,30,21,"#dcd4b7");poly([[319,213],[347,222],[317,229]],"#b28246");R(42,284,75,50,"#c0ad82","#5e5242",2);tx(79,311,"1",30,"#29393d","800 monospace","center")}
 grain(.12);vignette()
 }
 c.restore()
}
function drawAll(root=document){root.querySelectorAll("canvas[data-art]").forEach(c=>artCanvas(c,c.dataset.art))}
function drawCCTV(){const c=document.getElementById("cctv");if(!c)return;artCanvas(c,"cctv-"+cctvFrame);document.getElementById("scrub").value=cctvFrame;document.getElementById("frameTime").textContent=CCTV_STILLS[cctvFrame].time;document.querySelectorAll("[data-frame]").forEach(b=>b.classList.toggle("current",Number(b.dataset.frame)===cctvFrame))}
// Read-only visual evidence gallery. Useful after the case is completed, and does not reset scores.
function showEvidenceReview(file="footage"){
  if(!["footage","press","storyboard"].includes(file))file="footage";
  clearInterval(cctvPlay);cctvPlay=null;chosen=file;
  const labels={footage:"CCTV playback",press:"Press photographs",storyboard:"Original film stills"};
  app.innerHTML='<main class="screen evidence-review"><header class="gameHead"><div class="headleft"><div class="kicker">Harbourlight Cinema · Visual archive</div><h1>The Vanishing Reel</h1></div><div class="headerActions"><button class="secondary" id="full">Full screen</button><a class="secondary" href="./">Main menu</a></div></header><div class="review-intro"><p>Review the photographic evidence. Contains clues from the completed investigation.</p><div class="review-tabs">'+Object.entries(labels).map(([id,label])=>'<button class="'+(id===file?'primary':'secondary')+'" data-review="'+id+'">'+label+'</button>').join("")+'</div></div><section class="mainpanel"><header class="filehead"><div><div class="kicker">Visual evidence</div><h2>'+labels[file]+'</h2></div></header><div class="content">'+content(file)+'</div></section></main>';
  document.querySelectorAll("[data-review]").forEach(b=>b.onclick=()=>showEvidenceReview(b.dataset.review));
  bindFull();bindContent();window.scrollTo({top:0,behavior:"instant"});
}
if(new URLSearchParams(location.search).get("review")==="1")showEvidenceReview();else if(S?.done)showSuccess();else showHome();
