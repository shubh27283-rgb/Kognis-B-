/* Google Identity Services sign-in lifecycle. No guest mode. */
import { loadUser, update, setStatus } from './cloudStore.js';
import { googleClientId as FALLBACK_CLIENT_ID } from './config.js';

/* Load the GSI SDK on demand if the host page hasn't already included it. */
function loadGsiScript(){
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const existing = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('GSI script failed to load')));
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true; s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('GSI script failed to load'));
    document.head.appendChild(s);
  });
}

/* Config is injected, never hard-coded: call configureAuth({ clientId }) from the
   host page bootstrap. No placeholder credentials ship in this file. */
let CLIENT_ID = '';
export function configureAuth(cfg){
  cfg = cfg || {};
  CLIENT_ID = typeof cfg.clientId === 'string' ? cfg.clientId.trim() : '';
  return { clientIdConfigured: !!CLIENT_ID };
}
let idToken=null, profile=null;

export function initAuth(onAuthed, onSignedOut){
  const btnHost=document.getElementById('gsiBtn');
  if(!CLIENT_ID) CLIENT_ID = (FALLBACK_CLIENT_ID || '').trim(); // pull injected ID from config.js
  if(!CLIENT_ID){
    setStatus('Auth not configured — set clientId in window.KOGNIS_CONFIG (index.html)', true);
    btnHost.innerHTML='<p class="hint">Sign-in unavailable: no Google client ID configured. Open index.html and paste your OAuth Web client ID into window.KOGNIS_CONFIG.clientId.</p>';
    return;
  }
  // The GSI <script> tag is async/defer, so window.google may not exist yet at
  // module load. Always wait for the SDK instead of checking it synchronously.
  loadGsiScript().then(() => {
    if(!window.google?.accounts?.id) throw new Error('GSI SDK did not initialize');
    window.google.accounts.id.initialize({
      client_id: CLIENT_ID,
      callback: async (resp)=>{
        idToken = resp.credential;
        try{
          const payload = JSON.parse(atob(idToken.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
          profile = { displayName: payload.name || payload.email, email: payload.email, sub: payload.sub };
          await loadUser(payload.sub);
          onAuthed(profile);
        }catch(e){ setStatus('Sign-in failed', true); }
      }
    });
    window.google.accounts.id.renderButton(btnHost,{theme:'outline',size:'large',text:'signin_with'});
  }).catch((e) => {
    setStatus('Auth unavailable: ' + e.message, true);
    btnHost.innerHTML='<p class="hint">Sign-in unavailable: Google Identity Services failed to load.</p>';
  });
}

export async function signOut(){
  try{ if(window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect(); }catch(e){}
  idToken=null; profile=null;
  await update(()=>{}); // flush last state
  onSignedOutRedirect();
}
function onSignedOutRedirect(){ location.reload(); }
export function getProfile(){ return profile; }
