


  // Build dynamic controls without HTML string injection.
  (() => {
    const counts={occupant:0,reference:0};
    for (const kind of ['occupant','reference']) {
      const add=document.getElementById('add-'+kind);
      const list=document.getElementById(kind==='occupant'?'occupants-list':'references-list');
      add.addEventListener('click',()=>{
        const count=++counts[kind];
        const div=document.createElement('div');
        div.className=kind+'-fields';
        div.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin-top:.6rem';
        const fields=kind==='occupant'?[['name','Occupant name','text']]:[['name','Reference name','text'],['phone','Reference phone number','tel'],['relationship','Relationship','text']];
        for(const [key,label,type] of fields){
          const input=document.createElement('input');
          input.type=type;input.name=kind+'_'+key+'_'+count;input.placeholder=label;
          input.setAttribute('aria-label',label);input.required=true;input.maxLength=key==='phone'?64:200;input.style.flex='1 1 160px';
          div.append(input);
        }
        const remove=document.createElement('button');remove.type='button';remove.className='btn-primary--small remove-entry';
        remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+kind);
        remove.addEventListener('click',()=>{div.remove();add.focus();});
        div.append(remove);list.append(div);div.querySelector('input').focus();
      });
    }
  })();

  // Proof of income flow + email helper
  (function () {
    const proofRadios = Array.from(document.querySelectorAll('input[name="proof_option"]'));
    const googleFlow = document.getElementById('google-flow');
    const emailFlow = document.getElementById('email-flow');
    const emailProofBtn = document.getElementById('email-proof-btn');

    function showFlow() {
      const r = document.querySelector('input[name="proof_option"]:checked');
      const val = r ? r.value : 'google_form';
      if (val === 'google_form') {
        if (googleFlow) { googleFlow.style.display = ''; googleFlow.setAttribute('aria-hidden','false'); }
        if (emailFlow) { emailFlow.style.display = 'none'; emailFlow.setAttribute('aria-hidden','true'); }
      } else {
        if (googleFlow) { googleFlow.style.display = 'none'; googleFlow.setAttribute('aria-hidden','true'); }
        if (emailFlow) { emailFlow.style.display = ''; emailFlow.setAttribute('aria-hidden','false'); }
      }
    }
    proofRadios.forEach(r => r.addEventListener('change', showFlow));
    showFlow();

    if (emailProofBtn) emailProofBtn.addEventListener('click', () => {
      const to = 'info.newfoundliving@gmail.com';
      const fullName = (document.getElementById('full-name') || {value:''}).value;
      const property = (document.getElementById('property-address') || {value:''}).value;
      const subject = ('Proof of Income for '+(fullName || '[Your Name]')+' - '+(property || '[Property]')).replace(/[\r\n]+/g,' ').slice(0,400);
      const bodyLines = ['Hello Newfound Living,', '', 'I am attaching proof of income for my rental application.', '', `Name: ${fullName || ''}`, `Property: ${property || ''}`, '', 'Please confirm receipt.', '', 'Thank you.'];
      const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
      window.location.href = mailto;
    });
  })();

  // Six-step application: keep all answers in the form until confirmed submission.
  (() => {
    const form=document.getElementById('rental-form');
    const steps=Array.from(form.querySelectorAll('fieldset.form-section'));
    const back=document.getElementById('wizard-back'), next=document.getElementById('wizard-next'), submit=document.getElementById('wizard-submit');
    const error=document.getElementById('wizard-error'), success=document.getElementById('submitSuccess');
    let current=0,sending=false;
    const clear=()=>{error.hidden=true;error.textContent='';};
    const fail=message=>{error.textContent=message;error.hidden=false;error.scrollIntoView({block:'center'});};
    const date=new Date();
    document.getElementById('applicant-signature-date').value=date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
    function syncPets(){
      const yes=form.querySelector('input[name="pets"]:checked')?.value==='Yes';
      const box=document.getElementById('pet-fields');box.hidden=!yes;
      box.querySelectorAll('input,textarea').forEach(el=>{el.disabled=!yes;});
      document.getElementById('pet-number').min='1';
      document.getElementById('pet-number').required=yes;
      document.getElementById('pet-details').required=yes;
    }
    form.querySelectorAll('[name="pets"]').forEach(el=>el.addEventListener('change',syncPets));
    function review(){
      const root=document.getElementById('review-content');root.replaceChildren();
      steps.slice(0,5).forEach((step,i)=>{
        const block=document.createElement('div');block.className='review-block';
        const h=document.createElement('h3');h.textContent=step.querySelector('h2').textContent;block.append(h);
        step.querySelectorAll('input,select,textarea').forEach(el=>{
          if(el.disabled||!el.value||(['radio','checkbox'].includes(el.type)&&!el.checked))return;
          const p=document.createElement('p');
          const label=el.type==='radio'?(el.name==='pets'?'Pets':'Proof method'):(el.labels?.[0]?.textContent.trim()||el.getAttribute('aria-label')||el.placeholder||el.name);
          p.textContent=label+': '+(el.tagName==='SELECT'?el.selectedOptions[0].textContent:el.value);block.append(p);
        });
        const b=document.createElement('button');b.type='button';b.className='btn-primary--small';b.textContent='Edit';b.addEventListener('click',()=>show(i));block.append(b);root.append(block);
      });
    }
    function show(index,focus=true){
      current=index;clear();steps.forEach((s,i)=>s.hidden=i!==index);
      document.getElementById('step-label').textContent='Step '+(index+1)+' of '+steps.length;
      document.getElementById('step-percent').textContent=Math.round((index+1)/steps.length*100)+'%';
      document.getElementById('step-progress').value=index+1;
      back.hidden=index===0;next.hidden=index===steps.length-1;submit.hidden=index!==steps.length-1;
      if(index===steps.length-1)review();
      if(focus){const h=steps[index].querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});form.scrollIntoView({block:'start'});}
    }
    function validate(index){
      const bad=Array.from(steps[index].querySelectorAll('input,select,textarea')).find(el=>el.willValidate&&(!el.checkValidity()||(el.required&&['text','tel','textarea'].includes(el.type)&&!el.value.trim())));
      if(!bad)return true;
      if(current!==index)show(index);
      const label=bad.labels?.[0]?.textContent.trim()||bad.getAttribute('aria-label')||bad.placeholder||'Required field';
      fail(label+': '+(bad.validationMessage||'Please complete this field.'));
      bad.focus();bad.reportValidity();return false;
    }
    next.addEventListener('click',()=>{clear();if(validate(current)&&current<steps.length-1)show(current+1);});
    back.addEventListener('click',()=>{if(!sending&&current>0)show(current-1);});
    form.addEventListener('submit',async event=>{
      event.preventDefault();if(sending)return;
      if(current<steps.length-1){next.click();return;}
      clear();for(let i=0;i<steps.length;i++)if(!validate(i))return;
      document.getElementById('_subject').value=['Rental Application',document.getElementById('full-name').value.trim(),document.getElementById('property-address').value.trim()].join(' - ').replace(/[\r\n]+/g,' ').slice(0,400);
      document.getElementById('_replyto').value=document.getElementById('email').value.trim();
      const data=new FormData(form);data.delete('_next');
      sending=true;submit.disabled=true;back.disabled=true;submit.textContent='Submitting…';
      try{
        const response=await fetch(form.action,{method:'POST',body:data,headers:{Accept:'application/json'},credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
        if(!response.ok)throw Error('Submission unsuccessful');
        form.reset();document.getElementById('review-content').replaceChildren();document.getElementById('occupants-list').replaceChildren();document.getElementById('references-list').replaceChildren();form.hidden=true;form.style.display='none';success.textContent='Thank you — your application has been received. We will be in touch as appropriate.';success.style.display='block';success.tabIndex=-1;success.focus();
      }catch(e){fail('We could not confirm your submission. Your answers are still here. Please try again or contact info.newfoundliving@gmail.com.');}
      finally{sending=false;submit.disabled=false;back.disabled=false;submit.textContent='Submit Application';}
    });
    syncPets();show(0,false);form.hidden=false;
  })();
  