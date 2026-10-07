(()=>{'use strict';
 // Personal guidance class, confirmed by the teacher. Only library/reading list screens.
 const code=location.pathname.match(/\/IOK(\d+)\.aspx$/i)?.[1];
 const heading=document.querySelector('#SayfaBaslik,#sayfabaslik')?.textContent||'';
 if(!['19001','19002'].includes(code)&&!(/Sınıf Kitaplığı Oluşturma|Öğrenci Kitap Bilgileri/i.test(heading)))return;
 const cls=document.querySelector('#ddlSinifiSubesi');if(!cls)return;
 const target=Array.from(cls.options).find(o=>/5\.\s*Sınıf\s*\/\s*D\s*Şubesi/i.test(o.textContent));if(!target)return;
 const loaded=!!document.querySelector('#Ogrenci_listesi1_dgListe,#txtSayfaSayisi,#txtAciklama');if(cls.value===target.value&&loaded)return;
 const buttons=Array.from(document.querySelectorAll('input[type=submit],button')).filter(b=>(b.value||b.textContent).trim()==='Seç'&&!b.disabled);if(buttons.length!==1)return;
 const year=document.querySelector('#OKLMenu1_ddlHizliOgretimYili,#OKLMenu1_ddlHizliOgretimYiliYeni')?.value||'';
 const key='oa:guidance-auto:'+location.pathname+':'+year;try{const last=JSON.parse(sessionStorage.getItem(key)||'null');if(last&&last.path===location.href&&Date.now()-last.at<3000)return;sessionStorage.setItem(key,JSON.stringify({at:Date.now(),path:location.href}));}catch{return;}
 cls.value=target.value;buttons[0].click();
})();