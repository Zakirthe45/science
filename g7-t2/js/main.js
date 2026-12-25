/* ===== التشغيل والتوجيه ===== */
(function(){
  const S = window.SCI;
  S.prefs.load();
  S.$("#brandSub").textContent = CUR.school.credit + " – " + CUR.school.name;
  S.$("#srchBtn").onclick = () => S.search();
  let first = true;
  async function router(){
    const r = S.route(); document.body.classList.remove("in-lesson","printing"); document.onkeydown = null;
    S.$$(".nav a").forEach(a=>a.toggleAttribute("aria-current", a.getAttribute("href")==="#"+r.page));
    try{
      if(r.page==="lesson"){ const lm=S.lessonMeta(r.args[0]); if(lm&&lm.file){ location.replace(lm.file); return; } await S.openLesson(r.args[0]); }
      else if(S.pages[r.page]) await S.pages[r.page](r.args);
      else await S.pages.home();
    }catch(e){ console.error(e); S.$("#app").innerHTML = `<div class="wrap sec"><h2>حدث خطأ</h2><p>${S.esc(e.message)}</p><a class="btn" href="#home">الرئيسية</a></div>`; }
    if(r.page!=="lesson") window.scrollTo(0,0);
    const a = S.$("#app"); if(r.page!=="lesson" && a && first===false) try{ a.focus({preventScroll:true}); }catch(e){}
    first = false;
  }
  window.addEventListener("hashchange", router);
  router();
})();
