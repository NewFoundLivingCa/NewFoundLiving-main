(() => {
  const form=document.getElementById('waitlist-form'), feedback=document.getElementById('waitlist-feedback');
  if(!form||!feedback)return;
  const button=form.querySelector('button[type="submit"]');
  let pending=false;
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(pending)return;
    const data=new FormData(form);
    pending=true;button.disabled=true;button.textContent='Submitting…';
    feedback.style.display='block';feedback.textContent='Submitting your request…';
    try {
      const response=await fetch(form.action,{method:'POST',body:data,headers:{Accept:'application/json'},credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
      if(!response.ok)throw Error('Submission failed');
      feedback.textContent='Thanks — we received your request and will be in touch.';form.reset();
    } catch {
      feedback.textContent='We could not confirm your request. Please try again or email info.newfoundliving@gmail.com.';
    } finally {pending=false;button.disabled=false;button.textContent='Join Waitlist';}
  });
})();
