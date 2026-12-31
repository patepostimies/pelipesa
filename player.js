(function(){
  const KEY='pelipesa_player';
  // localStorage shares the active player across tabs; sessionStorage remains a fallback for older sessions.
  function get(){try{return localStorage.getItem(KEY)||sessionStorage.getItem(KEY)||''}catch(e){try{return sessionStorage.getItem(KEY)||''}catch(_){return ''}}}
  function set(name){try{localStorage.setItem(KEY,name)}catch(e){}try{sessionStorage.setItem(KEY,name)}catch(e){}}
  function end(){try{localStorage.removeItem(KEY)}catch(e){}try{sessionStorage.removeItem(KEY)}catch(e){}}
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  window.PelipesaPlayer={get,set,end,escapeHtml};
})();