const find=id=>document.getElementById(id),form=find('request'),days=find('days'),add=find('add'),err=find('err'),ticket=crypto.randomUUID()
function showSource(){
 const other=form.elements.source.value==='Other',detail=find('sourceDetail')
 detail.disabled=!other
 detail.closest('label').hidden=!other
}
form.elements.source.addEventListener('change',showSource)
window.addEventListener('pageshow',showSource)
showSource()
function showQuestions(){
 const fields=form.elements,kind=fields.kind.value
 const couple=['Wedding','Engagement'].includes(kind),event=['Corporate','Event'].includes(kind)
 if(days.children.length)schedule()
 find('nameLabel').textContent=couple?'Your name(s)':'Your full name'
 for(const [key,visible] of Object.entries({company:kind==='Corporate',eventName:event,guests:event||kind==='Wedding'||kind==='Elopement'})){
  const field=fields.namedItem(key)
  field.required=visible && key!=='guests'
  field.disabled=!visible
  field.closest('label').hidden=!visible
 }
}
form.elements.kind.addEventListener('change',showQuestions)
window.addEventListener('pageshow',showQuestions)
showQuestions()
const iso=date=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
function next(date){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+1);return iso(d)}
function schedule(){
 const kind=form.elements.kind.value, fixed=['Portrait','Family','Engagement'].includes(kind)
 days.classList.toggle('fixed-hour',fixed)
 add.hidden=fixed
 const rows=[...days.children],result=[]
 rows.forEach((row,i)=>{
  const [date,start,end,overnight,venue]=row.querySelectorAll('input')
  row.hidden=fixed && i>0
  for(const input of [date,start,end,overnight,venue])input.disabled=row.hidden || (fixed && input!==date && input!==start)
  if(row.hidden)return
  end.closest('label').hidden=overnight.closest('label').hidden=fixed
  start.required=!fixed
  const startLabel=start.closest('label')
  startLabel.querySelector('.required-mark').hidden=fixed
  startLabel.querySelector('.optional-time').hidden=!fixed
  if(fixed){
   date.min=iso(new Date())
   start.classList.toggle('filled',!!start.value)
   venue.closest('label').hidden=true
   const hour=Number(start.value.slice(0,2)),finish=(hour+1)%24
   const minutes=start.value.slice(3,5)
   const endTime=String(finish).padStart(2,'0')+':'+minutes
   const label=(finish%12||12)+':'+minutes+(finish<12?' AM':' PM')
   row.querySelector('output').textContent='1-hour '+kind.toLowerCase()+' session'+(start.value?' · Ends at '+label+(hour===23?' the next day':''):' · Leave blank and I’ll suggest a time.')
   if(!start.value&&date.value)result.push({date:date.value,start:'',end:'',overnight:false,venue:''})
   if(start.value&&date.value)result.push({date:date.value,start:start.value,end:endTime,overnight:hour===23,venue:''})
   return
  }
  for(const time of [start,end])time.classList.toggle('filled',!!time.value)
  row.querySelector('b').textContent='Day '+(i+1)
  row.querySelector('button').hidden=rows.length===1
  venue.parentElement.hidden=i===0&&!venue.value
  date.min=iso(new Date())
  const a=date.value+'T'+start.value,b=(overnight.checked&&date.value?next(date.value):date.value)+'T'+end.value
  const valid=date.value&&start.value&&end.value
  const bad=valid&&(b<=a||(overnight.checked&&end.value>start.value))
  end.setCustomValidity(bad?(overnight.checked?'For more than 24 hours, add another day.':'End time must follow start time, or select Ends the next day.'):'')
  row.querySelector('output').textContent=bad?end.validationMessage:overnight.checked&&date.value?'Ends '+new Date(next(date.value)+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}):''
  result.push({date:date.value,start:start.value,end:end.value,overnight:overnight.checked,venue:venue.value.trim(),a,b})
 })
 add.disabled=fixed||rows.length>=31
 return result.sort((x,y)=>x.a.localeCompare(y.a))
}
function appendDay(){
 const prior=schedule().at(-1)
 const row=find('day').content.firstElementChild.cloneNode(true)
 const d=row.querySelector('input')
 if(prior?.date)d.value=next(prior.date)
 row.querySelector('button').onclick=()=>{row.remove();schedule()}
 days.append(row);schedule();if(prior)d.focus()
}
days.oninput=schedule;add.onclick=appendDay;appendDay()
form.oninput=()=>{err.textContent=''}
form.onsubmit=async e=>{
 e.preventDefault()
 const submit=form.querySelector('[type=submit]')
 if(submit.disabled)return
 showQuestions()
 const data=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]))
 if(data.website)return
 delete data.website
 if(data.source==='Other'&&find('sourceDetail').value.trim())data.source='Other: '+find('sourceDetail').value.trim()
 if(!data.name||!data.location||!data.source){err.textContent='Enter your name, location and how you found us.';return}
 const slots=schedule()
 if(!form.reportValidity())return
 if(slots.some((s,i)=>i&&s.a<slots[i-1].b)){err.textContent='These hours overlap. Please check the dates and times.';return}
 data.days=slots.map(({a,b,...slot})=>slot)
 const submitLabel=submit.textContent;submit.disabled=true;submit.textContent='Sending…'
 try{
  const cfg=window.portalConfig
  const res=await fetch(cfg.url+'/rest/v1/rpc/submit_studio_inquiry',{method:'POST',headers:{apikey:cfg.publishableKey,'Content-Type':'application/json'},body:JSON.stringify({ticket,data})})
  if(!res.ok)throw Error()
  form.hidden=true;find('sent').hidden=false;find('sent').focus()
 }catch{err.textContent='We couldn’t confirm your inquiry. Please try again or email sed@sedmccraystudio.com.';submit.disabled=false;submit.textContent=submitLabel}
}
