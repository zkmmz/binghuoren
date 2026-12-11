// Menu navigation does not start camera access until the user chooses a play mode.
let settingsReturnFocus=null,settingsResume=false;
function showFront(view){for(const [id,name] of [['homeScreen','home'],['welcomeScreen','welcome'],['lobbyScreen','lobby']])$(id).classList.toggle('hidden',name!==view);if(view==='lobby')renderJourney();$(view==='home'?'menuBegin':view==='welcome'?'welcomeSkip':'startBtn').focus?.();}
function openSettings(){settingsReturnFocus=document.activeElement;settingsResume=running&&!paused&&!session.complete;if(settingsResume)setPaused(true);$('settingsPanel').classList.remove('hidden');$('musicVolume').focus?.();}
function closeSettings(){ $('settingsPanel').classList.add('hidden');if(settingsResume)setPaused(false);else settingsReturnFocus?.focus?.();settingsResume=false;}
$('menuBegin').addEventListener('click',()=>showFront('welcome'));$('welcomeBack').addEventListener('click',()=>showFront('home'));$('welcomeSkip').addEventListener('click',()=>showFront('lobby'));$('lobbyBack').addEventListener('click',()=>showFront('home'));
$('welcomeTutorial').addEventListener('click',()=>launchTutorial($('tutorialControl').value==='keyboard'));for(const id of ['homeSettings','gameSettings'])$(id).addEventListener('click',openSettings);$('closeSettings').addEventListener('click',closeSettings);
$('settingsPanel').addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();e.stopPropagation();closeSettings();}else if(e.code==='Tab'){const items=Array.from($('settingsPanel').querySelectorAll('button:not(:disabled),input,select'));const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
showFront('home');

// Consume the opening flag; returning from gameplay uses the existing page.
const entryUrl=new URL(window.location.href);if(entryUrl.searchParams.get('fromOpening')==='1'){entryUrl.searchParams.delete('fromOpening');window.history.replaceState(null,'',entryUrl.pathname+entryUrl.search+entryUrl.hash);}

$('mapLabelToggle').addEventListener('click',()=>{const hidden=$('recordList').classList.toggle('hideNodeLabels');$('mapLabelToggle').textContent=hidden?'显示关卡名称':'隐藏关卡名称';$('mapLabelToggle').setAttribute('aria-pressed',String(!hidden));});
