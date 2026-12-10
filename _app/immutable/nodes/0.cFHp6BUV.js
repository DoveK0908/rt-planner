import{f as w,a as b,d as U,w as G,s as R}from"../chunks/HYA6dX2z.js";import{B as z,E as V,h as q,H as J,j as x,C as K,D as Q,F as S,G as j,I as B,k as W,p as $,o as F,a as H,s,c,r as d,J as k,K as X,f as T,x as D,L as N,M as Y,t as Z}from"../chunks/AbWBDBF2.js";import{A as i,b as L,r as y,e as ee,G as p,s as ae}from"../chunks/BOW3Uh8n.js";import{B as te}from"../chunks/CtUD_C71.js";function se(g,u,...o){var r=new te(g);z(()=>{const l=u()??null;r.ensure(l,l&&(e=>l(e,...o)))},V)}function oe(g,u){let o=null,r=x;var l;if(x){o=W;for(var e=K(document.head);e!==null&&(e.nodeType!==Q||e.data!==g);)e=S(e);if(e===null)j(!1);else{var m=S(e);e.remove(),B(m)}}x||(l=document.head.appendChild(q()));try{z(()=>u(l),J)}finally{r&&(j(!0),B(o))}}var le=w('<dialog id="settings_modal" class="modal"><div class="modal-box"><h3 class="font-bold text-lg mb-4">Settings</h3> <div class="flex flex-col gap-4"><label class="flex items-center justify-between gap-4 cursor-pointer"><span>Show icons</span> <input type="checkbox" class="toggle"/></label> <label class="flex items-center justify-between gap-4 cursor-pointer"><span>Colored selection backgrounds</span> <input type="checkbox" class="toggle"/></label></div> <div class="modal-action"><form method="dialog"><button class="btn">Close</button></form></div></div> <div class="modal-backdrop"></div></dialog>');function ne(g,u){$(u,!0),F(()=>{i.showSecretCharacters,i.coloredSelectionBackgrounds,i.showIcons,i.save()});var o=le(),r=c(o),l=s(c(r),2),e=c(l),m=s(c(e),2);y(m),d(e);var v=s(e,2),h=s(c(v),2);y(h),d(v),d(l),k(2),d(r),k(2),d(o),L(m,()=>i.showIcons,f=>i.showIcons=f),L(h,()=>i.coloredSelectionBackgrounds,f=>i.coloredSelectionBackgrounds=f),b(g,o),H()}var re=G(w(`<script>
    (function () {
      const savedTheme = localStorage.getItem('theme'); // your saved theme
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

      const theme = savedTheme || (prefersDark ? 'dark' : 'light');
      localStorage.setItem('theme', theme);
      document.documentElement.setAttribute('data-theme', theme);

      const availableLocales = ['en', 'ru', 'de', 'fr', 'cn', 'es', 'jp', 'tr'];
      const stored = localStorage.getItem('lang');

      if (stored && availableLocales.includes(stored)) {
        locale = stored;
      } else {
        locale = getUserPreferredLocale();
      }
      loadLocale(locale);

      // start loading facts localization in background
      window.__factsLocalizationPromise__ = fetch(\`localization/facts/name/\${locale}.json\`).then((r) => r.json());

      // Set locale for initial load
      function loadLocale(lang) {
        if (!availableLocales.includes(lang)) {
          throw new Error(\`Unsupported locale: \${lang}\`);
        }
        localStorage.setItem('lang', lang);
        window.__INITIAL_LOCALE__ = lang;
        document.documentElement.lang = lang;
      }

      // Determine user's preferred locale
      function getUserPreferredLocale() {
        if (typeof navigator === 'undefined') return 'en';
        const userLangs = navigator.languages.map((lang) => lang.toLowerCase());
        for (const userLang of userLangs) {
          if (availableLocales.includes(userLang)) return userLang;
          const baseLang = userLang.split('-')[0];
          if (availableLocales.includes(baseLang)) return baseLang;
        }
        return 'en';
      }
    })();
  <\/script><!>`,1)),ie=w("<button> </button>"),ce=w('<div class="navbar bg-base-100 shadow-sm flex flex-wrap gap-1 px-2 sm:px-4"><div class="navbar-start hidden lg:flex"></div> <div class="navbar-end w-full flex flex-wrap justify-end gap-1 sm:gap-4"><a class="btn btn-sm sm:btn-md btn-ghost mr-auto" href="https://www.nexusmods.com/warhammer40kroguetrader/mods/390" target="_blank" rel="noopener noreferrer" aria-label="Character Auto Builder on Nexus Mods"><img src="./nexus-logo.svg" alt="" width="20" height="20" class="h-5 w-5"/> <span>Character Auto Builder</span></a> <!> <button class="btn btn-sm sm:btn-md btn-ghost" aria-label="Settings"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg></button> <label class="flex cursor-pointer gap-2"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"></path></svg> <input type="checkbox" class="toggle"/> <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg></label></div></div> <!> <!>',1);function he(g,u){$(u,!0);const o=["en","ru","de","fr","cn","es","jp","tr"];async function r(a){if(!o.includes(a))throw new Error(`Unsupported locale: ${a}`);p.locale=a,localStorage.setItem("lang",a)}{const a=window.__INITIAL_LOCALE__??"en";r(a),i.load()}async function l(){const a=document.activeElement;if(a){let t=a.textContent;if(!p.factNames[t]){const n=await fetch(`localization/facts/name/${t}.json`).then(_=>_.json());p.factNames[t]=n}p.factDescriptions[t]||fetch(`localization/facts/description/${t}.json`).then(n=>n.json()).then(n=>{p.factDescriptions[t]=n}),r(t)}}let e=Y(!1);X(()=>{let a=localStorage.getItem("theme");N(e,a!=="light",!0),F(()=>{const t=D(e)?"dark":"light";document.documentElement.setAttribute("data-theme",t),localStorage.setItem("theme",t)})});var m={loadLocale:r},v=ce();oe("12qhfyh",a=>{var t=re();s(T(t)),b(a,t)});var h=T(v),f=s(c(h),2),A=s(c(f),2);ee(A,16,()=>o,a=>a,(a,t)=>{var n=ie();n.__click=l;var _=c(n,!0);d(n),Z(P=>{ae(n,1,`btn btn-sm sm:btn-md
               ${P??""}`),R(_,t)},[()=>t.toLowerCase()===p.locale?"btn-active":""]),b(a,n)});var M=s(A,2);M.__click=()=>document.getElementById("settings_modal")?.showModal();var C=s(M,2),E=s(c(C),2);y(E),k(2),d(C),d(f),d(h);var I=s(h,2);se(I,()=>u.children);var O=s(I,2);return ne(O,{}),L(E,()=>D(e),a=>N(e,a)),b(g,v),H(m)}U(["click"]);export{he as component};
