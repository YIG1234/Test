const $=id=>document.getElementById(id);
const FEATURE_LIST=[
["إنشاء وتحرير الصور والفيديو والصوت","واجهة تجهيز طلبات الوسائط؛ التوليد يحتاج مزوداً خارجياً.","server"],
["المحادثة الصوتية والإملاء","إملاء صوتي وقراءة الردود عبر إمكانات المتصفح.","local"],
["البحث العميق في الويب","يحتاج ربط خادم بحث ومصادر موثوقة.","server"],
["إدارة الحسابات","واجهة الحساب موجودة؛ تسجيل الدخول يحتاج إعداد Firebase/OAuth.","server"],
["اختصارات لوحة المفاتيح","Enter للإرسال وShift+Enter لسطر جديد.","local"],
["نظام المظهر والثيمات","اختيار لون الواجهة وحفظه محلياً.","local"],
["سرعة الاستجابة","اختيار سرعة الرد/القراءة؛ سرعة النموذج تعتمد على المزود.","local"],
["تحسين الأداء والتعلم","حفظ تفضيلات محلية؛ لا يوجد تدريب ذاتي تلقائي للنموذج.","local"],
["خيارات تسجيل الدخول","Google/Apple/Microsoft تحتاج إعداد مزودي المصادقة.","server"],
["رفع الملفات والوسائط","اختيار ملفات متعددة وقراءة النصوص المدعومة محلياً.","local"],
["دعم اللغات","واجهة عربية؛ النموذج المتصل يحدد جودة اللغات الأخرى.","server"],
["إدارة المحادثات والمشاريع","إنشاء وتصدير المحادثة محلياً؛ مزامنة الحساب تحتاج قاعدة بيانات.","local"],
["المحادثات المؤقتة","يمكن مسح الجلسة الحالية دون حفظها.","local"],
["التحدث المباشر","الإملاء والقراءة متاحان؛ المحادثة الصوتية الحية تحتاج خدمة صوتية.","server"],
["الإضافات Plugins","واجهة إدارة الإضافات تحتاج تكاملات وموافقات منفصلة.","server"],
["المهارات Skills","يمكن حفظ تعليمات مهارة محلياً؛ تشغيلها المتقدم يحتاج خادم.","local"],
["المهام المجدولة","تذكيرات المتصفح تعمل أثناء بقاء الصفحة مفتوحة.","local"],
["فلاتر الردود","اختيار نمط مختصر أو متوازن أو مفصل.","local"],
["استوديو الأكواد","محرر HTML/CSS/JS ومعاينة معزولة وتنزيل.","local"],
["الذاكرة","حفظ تفضيلات محلية؛ ذاكرة آمنة ومتزامنة تحتاج خادماً.","local"],
["التفكير والتحليل المتقدم","يتحدد حسب نموذج الذكاء الاصطناعي المتصل.","server"],
["الألعاب المصغرة","يمكن إضافة ألعاب تفاعلية محلية في تحديث لاحق.","local"],
["تخصيص الألوان والمؤثرات","لون رئيسي قابل للتغيير.","local"],
["لوحة الإدارة","تحتاج صلاحيات موثوقة على الخادم، لا تعتمد على إخفاء زر.","server"],
["الأمان والخصوصية","لا تُرسل الملفات إلا عبر خادم موثوق وبموافقة واضحة.","local"],
["من نحن والتواصل","قسم معلومات وتواصل قابل لإضافة بيانات المشروع.","local"]
];
let chat=[], selectedFiles=[], endpoint=localStorage.getItem('yig_endpoint')||'', tasks=JSON.parse(localStorage.getItem('yig_tasks')||'[]');
function toast(s){const t=$('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}
function switchView(v){document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));$(v+'View').classList.add('active');document.querySelectorAll('.nav-item').forEach(x=>x.classList.toggle('selected',x.dataset.view===v));$('sidebar').classList.remove('open')}
document.querySelectorAll('.nav-item').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
$('mobileMenu').onclick=()=>$('sidebar').classList.toggle('open');$('quickSettings').onclick=()=>switchView('settings');
function addMessage(role,content){$('welcome').style.display='none';const row=document.createElement('div');row.className='message '+role;const av=document.createElement('div');av.className='msg-avatar';av.textContent=role==='user'?'YOU':'Y';const bubble=document.createElement('div');bubble.className='bubble';bubble.textContent=content;row.append(av,bubble);if(role==='assistant'){const actions=document.createElement('div');actions.className='bubble-actions';const copy=document.createElement('button');copy.textContent='نسخ الرد';copy.onclick=()=>navigator.clipboard?.writeText(content).then(()=>toast('تم النسخ'));const speak=document.createElement('button');speak.textContent='🔊 استمع';speak.onclick=()=>speakText(content);actions.append(copy,speak);bubble.append(actions)}$('messages').append(row);$('chatScroll').scrollTop=$('chatScroll').scrollHeight}
function speakText(t){if(!speechSynthesis)return toast('القراءة الصوتية غير مدعومة');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ar-EG';u.rate=Number($('speechRate').value);speechSynthesis.speak(u)}
async function readFiles(fs){let out=[];for(const f of fs){if(f.type.startsWith('text/')||/\.(txt|md|csv|json|html|css|js|py|xml|log)$/i.test(f.name)){out.push(`\n[الملف: ${f.name}]\n${(await f.text()).slice(0,12000)}`)}else out.push(`\n[${f.name}: تم إرفاق الملف، لكن استخراج محتوى هذا النوع يحتاج خدمة متخصصة.]`)}return out.join('\n')}
async function sendMessage(raw){const text=raw.trim();if(!text&&!selectedFiles.length)return;const fs=[...selectedFiles];selectedFiles=[];$('attachments').replaceChildren();$('messageInput').value='';addMessage('user',text+(fs.length?'\n📎 '+fs.map(f=>f.name).join('، '):''));chat.push({role:'user',content:text});$('status').textContent='● جاري العمل';try{const fileContext=await readFiles(fs);let reply='';if(endpoint){try{const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:chat.slice(-12),fileContext,webSearch:$('webToggle').checked,style:$('replyStyle')?.value||'balanced'})});if(!r.ok)throw Error('HTTP '+r.status);const d=await r.json();reply=d.reply||''}catch(e){toast('تعذر الاتصال بالخادم: '+e.message)}}if(!reply){reply='واجهة Y.I.G AI جاهزة، لكن محرك الذكاء الاصطناعي غير مربوط حالياً. أضف رابط API في الإعدادات لتفعيل الردود الفعلية.'+(fileContext?'\n\nمحتوى الملفات المرفقة متاح للمعالجة عند ربط الخادم.':'')+( $('webToggle').checked?'\nالبحث المباشر يحتاج خادم بحث مهيأ.':'')}chat.push({role:'assistant',content:reply});addMessage('assistant',reply);$('status').textContent='● جاهز'}catch(e){addMessage('assistant','حدث خطأ: '+e.message);$('status').textContent='● خطأ'}}
$('chatForm').onsubmit=e=>{e.preventDefault();sendMessage($('messageInput').value)};
document.querySelectorAll('.quick').forEach(b=>b.onclick=()=>sendMessage(b.dataset.prompt));
$('messageInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('chatForm').requestSubmit()}});
$('messageInput').addEventListener('input',e=>{e.target.style.height='auto';e.target.style.height=Math.min(e.target.scrollHeight,145)+'px'});
$('fileInput').onchange=()=>{for(const f of $('fileInput').files){if(selectedFiles.length<6&&f.size<=20*1024*1024)selectedFiles.push(f);else toast('حد أقصى 6 ملفات، وحجم 20MB لكل ملف')}$('attachments').textContent=selectedFiles.map(f=>'📎 '+f.name+'　').join('');$('fileLibrary').textContent=selectedFiles.map(f=>f.name+' — '+Math.round(f.size/1024)+' KB').join('\n')||'لا توجد ملفات مضافة';$('fileInput').value=''};
$('newChat').onclick=()=>{chat=[];$('messages').replaceChildren();$('welcome').style.display='block';selectedFiles=[];$('attachments').replaceChildren();toast('بدأت محادثة جديدة')};
$('mediaRequest').onclick=()=>{$('mediaResult').textContent=$('mediaPrompt').value.trim()?`تم تجهيز طلب ${$('mediaType').value}. لتوليد النتيجة فعلياً اربط مزود وسائط آمن بالخادم.`:'اكتب وصفاً أولاً.'};
function buildPreview(){const h=$('htmlCode').value,c=$('cssCode').value.replace(/<\/style/gi,'<\\/style'),j=$('jsCode').value.replace(/<\/script/gi,'<\\/script');return `<!doctype html><html><head><meta charset="utf-8"><style>${c}</style></head><body>${h}<script>${j}\n<\/script></body></html>`}
$('runCode').onclick=()=>{$('codePreview').srcdoc=buildPreview();toast('تم تشغيل المعاينة')};$('downloadCode').onclick=()=>{const u=URL.createObjectURL(new Blob([buildPreview()],{type:'text/html'}));const a=document.createElement('a');a.href=u;a.download='yig-ai-project.html';a.click();URL.revokeObjectURL(u)};$('runCode').click();
$('exportChat').onclick=()=>{const data=chat.map(m=>`${m.role==='user'?'أنت':'Y.I.G AI'}:\n${m.content}`).join('\n\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.download='yig-chat.txt';a.click();URL.revokeObjectURL(a.href)};
function renderFeatures(){$('featureGrid').replaceChildren();FEATURE_LIST.forEach((f,i)=>{const d=document.createElement('div');d.className='feature-card';const b=document.createElement('b');b.textContent=(i+1)+'. '+f[0];const s=document.createElement('small');s.textContent=f[1];const badge=document.createElement('span');badge.className='badge '+(f[2]==='server'?'server':'');badge.textContent=f[2]==='server'?'يتطلب ربط خدمة':'متاح محلياً / جزئياً';d.append(b,s,badge);$('featureGrid').append(d)})}renderFeatures();
$('accentColor').value=localStorage.getItem('yig_accent')||'#54e6ff';$('accentColor').oninput=e=>document.documentElement.style.setProperty('--cyan',e.target.value);
$('endpoint').value=endpoint;$('saveSettings').onclick=()=>{endpoint=$('endpoint').value.trim();localStorage.setItem('yig_endpoint',endpoint);localStorage.setItem('yig_accent',$('accentColor').value);localStorage.setItem('yig_speech_rate',$('speechRate').value);localStorage.setItem('yig_reply_style',$('replyStyle').value);document.documentElement.style.setProperty('--cyan',$('accentColor').value);toast('تم حفظ الإعدادات محلياً')};
$('speechRate').value=localStorage.getItem('yig_speech_rate')||'1';$('replyStyle').value=localStorage.getItem('yig_reply_style')||'balanced';document.documentElement.style.setProperty('--cyan',$('accentColor').value);
$('voiceInput').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return toast('الإملاء الصوتي غير مدعوم في هذا المتصفح');const r=new SR();r.lang='ar-EG';r.onresult=e=>$('messageInput').value=e.results[0][0].transcript;r.onerror=()=>toast('تعذر التعرف على الصوت');r.start();toast('تحدث الآن')};
function renderTasks(){$('taskList').replaceChildren();if(!tasks.length){$('taskList').textContent='لا توجد تذكيرات.';return}tasks.forEach((t,i)=>{const d=document.createElement('div');d.className='library-file';d.textContent=t.text+' — '+new Date(t.time).toLocaleString('ar-EG')+' ';const b=document.createElement('button');b.className='secondary-btn';b.textContent='حذف';b.onclick=()=>{tasks.splice(i,1);localStorage.setItem('yig_tasks',JSON.stringify(tasks));renderTasks()};d.append(b);$('taskList').append(d)})}
$('addTask').onclick=()=>{const text=$('taskText').value.trim(),time=$('taskTime').value;if(!text||!time)return toast('أدخل اسم التذكير وموعده');tasks.push({text,time});localStorage.setItem('yig_tasks',JSON.stringify(tasks));$('taskText').value='';renderTasks();toast('تمت إضافة التذكير')};renderTasks();
setInterval(()=>{const now=Date.now();tasks=tasks.filter(t=>{if(!t.done&&new Date(t.time).getTime()<=now){toast('تذكير: '+t.text);return false}return true});localStorage.setItem('yig_tasks',JSON.stringify(tasks));renderTasks()},15000);
