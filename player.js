(function(){
  const KEY='pelipesa_player';
  function get(){try{return sessionStorage.getItem(KEY)||localStorage.getItem(KEY)||''}catch(e){try{return localStorage.getItem(KEY)||''}catch(_){return ''}}}
  function set(name){try{sessionStorage.setItem(KEY,name)}catch(e){}try{localStorage.setItem(KEY,name)}catch(e){}}
  function end(){try{sessionStorage.removeItem(KEY)}catch(e){}try{localStorage.removeItem(KEY)}catch(e){}}
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  window.PelipesaPlayer={get,set,end,escapeHtml};
})();