(() => {
  const $ = id => document.getElementById(id);
  const state=$('pdfState'), pages=$('pdfPages'), link=$('getPdf');
  let worker, pdfjs, task, timer, last='', visible=false, running=false, url;
  const calendar=new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Tehran'});
  function date(d){
    const parts=Object.fromEntries(calendar.formatToParts(d).map(p=>[p.type,p.value]));
    return parts.year+'/'+parts.month+'/'+parts.day;
  }
  function payload(d){
    const start=new Date(),end=new Date(start);
    if(d.unit==='روز') end.setUTCDate(end.getUTCDate()+Number(d.term));
    for (const months of [d.unit==='ماه'?Number(d.term):0,d.months||0]) {
      if(!months)continue;
      const day=end.getUTCDate();
      end.setUTCDate(1);
      end.setUTCMonth(end.getUTCMonth()+months);
      end.setUTCDate(Math.min(day,new Date(Date.UTC(end.getUTCFullYear(),end.getUTCMonth()+1,0)).getUTCDate()));
    }
    const {logo,backBody,sheetBody,brand,product,customer,serial,cover,exclude,styles,format,code,cardTitle,tagline,backTitle,note,sheetTitle,subtitle,sheetNote}=d;
    return {transfer:d.transfer,logo,backBody,sheetBody,brand,product,customer:d.printName?.trim()||customer.split(' · ')[0],serial,cover,exclude,styles,format,code,cardTitle,tagline,backTitle,note,sheetTitle,subtitle,sheetNote,from:date(start),to:date(end)};
  }
  function generate(input){
    return new Promise((resolve,reject)=>{
      worker??=new Worker('engine/worker.js?v=desk1',{type:'module'});
      const timeout=setTimeout(()=>reject(Error('PDF timeout')),120000);
      worker.onerror=e=>{clearTimeout(timeout);reject(Error(e.message));};
      worker.onmessage=({data})=>{
        clearTimeout(timeout);
        if(data.error)reject(Error(data.error));else resolve(data.bytes);
      };
      worker.postMessage(input);
    });
  }
  async function draw(){
    if(!visible||running||!task)return;
    const input=task;
    running=true;
    state.textContent=worker?'در حال ساخت PDF…':'بارگیری اولیهٔ موتور PDF در مرورگر…';
    try{
      const [bytes,lib]=await Promise.all([generate(input),pdfjs??=import('./engine/pdf.min.mjs')]);
      if(task!==input)return;
      lib.GlobalWorkerOptions.workerSrc=new URL('engine/pdf.worker.min.mjs',document.baseURI).href;
      const blob=new Blob([bytes],{type:'application/pdf'});
      const loading=lib.getDocument({data:bytes,isEvalSupported:false,useWasm:false}); const doc=await loading.promise;
      const fragment=document.createDocumentFragment();
      try{
        for(let i=1;i<=doc.numPages;i++){
          const page=await doc.getPage(i);
          const viewport=page.getViewport({scale:1150/page.getViewport({scale:1}).width});
          const canvas=document.createElement('canvas');
          canvas.width=Math.ceil(viewport.width);
          canvas.height=Math.ceil(viewport.height);
          const label=input.format==='card'?(i===1?'روی کارت':'پشت کارت'):'برگهٔ A4 · '+i.toLocaleString('fa');
          canvas.setAttribute('aria-label',label);
          await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
          const button=document.createElement('button');
          button.type='button';
          button.textContent=label+'　⤢';
          button.append(canvas);
          button.onclick=()=>{
            const img=$('light').querySelector('img');
            img.src=canvas.toDataURL();img.alt=label;$('light').showModal();
          };
          fragment.append(button);
        }
      }finally{await loading.destroy();}
      if(task!==input)return;
      pages.replaceChildren(fragment);
      pages.inert=false;
      if(url)URL.revokeObjectURL(url);
      link.href=url=URL.createObjectURL(blob);
      link.download='Garantino-'+input.format+'-'+input.styles[input.format]+'.pdf';
      link.textContent=input.format==='card'?'دانلود PDF کارت دورو':'دانلود PDF برگهٔ A4';
      link.hidden=false;
      state.textContent='برای بزرگ‌نمایی روی سند بزن.';
    }catch(error){
      console.error(error);
      worker?.terminate();worker=null;pdfjs=null;
      state.textContent='ساخت PDF انجام نشد. اتصال را بررسی کن و دوباره تلاش کن.';
      $('pdfRetry').hidden=false;
    }finally{
      running=false;
      if(task!==input)draw();
    }
  }
  $('pdfRetry').onclick=()=>{$('pdfRetry').hidden=true;draw();};
  window.previewDocument=d=>{
    if(location.protocol==='file:'){
      state.textContent='برای ساخت PDF این صفحه را از GitHub Pages یا سرور محلی باز کن.';
      return;
    }
    if(!Number.isInteger(+d.term)||+d.term<1||+d.term>60||!d.product.trim()||!d.brand.trim()||!d.serial.trim()||!d.cover.trim()){
      task=null;last='';clearTimeout(timer);link.hidden=true;pages.replaceChildren();
      state.textContent='نام فروشگاه، کالا، سریال، پوشش و مدت معتبر بین ۱ تا ۶۰ را کامل کن.';
      return;
    }
    const input=payload(d), key=JSON.stringify(input);
    if(key===last)return;
    last=key;
    link.hidden=true;
    pages.inert=true;
    task=input;
    clearTimeout(timer);
    timer=setTimeout(draw,350);
  };
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){visible=true;observer.disconnect();draw();}
    },{rootMargin:'150px'});
    observer.observe($('studio'));
  }else visible=true;
})();
