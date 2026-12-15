(() => {
  "use strict";
  if (window.__fiexeaAiLoaded) return;
  window.__fiexeaAiLoaded = true;
  const css = \`
  #fiexeaAiLauncher{position:fixed;right:18px;bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:10020;border:0;border-radius:999px;background:#0f766e;color:#fff;padding:13px 17px;font-weight:750;box-shadow:0 8px 26px #0b4f4b44;display:flex;align-items:center;gap:9px}
  #fiexeaAiPanel{position:fixed;inset:auto 14px calc(145px + env(safe-area-inset-bottom,0px)) auto;width:min(390px,calc(100vw - 28px));height:min(570px,calc(100dvh - 190px));z-index:10021;background:var(--card,#fff);color:var(--text,#102027);border:1px solid var(--line,#e4e9eb);border-radius:20px;box-shadow:0 18px 55px #10202730;display:none;overflow:hidden;flex-direction:column}
  #fiexeaAiPanel.open{display:flex}.fai-head{padding:14px 16px;background:#0f766e;color:white;display:flex;align-items:center;justify-content:space-between}
  .fai-head small{display:block;opacity:.8;font-size:11px;margin-top:2px}.fai-close{background:transparent;color:white;font-size:24px;padding:2px 8px}
  .fai-messages{padding:14px;overflow:auto;display:flex;flex-direction:column;gap:10px;flex:1}
  .fai-msg{max-width:88%;padding:10px 12px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;line-height:1.45}
  .fai-msg.ai{background:var(--bg,#f5f7f8);align-self:flex-start;border-bottom-left-radius:4px}.fai-msg.user{background:#0f766e;color:white;align-self:flex-end;border-bottom-right-radius:4px}
  .fai-consent{padding:16px;font-size:13px;line-height:1.45;overflow:auto}.fai-consent label{display:flex;gap:9px;align-items:flex-start;margin:14px 0}
  .fai-consent button,.fai-send{background:#0f766e;color:white;border:0;border-radius:11px;padding:11px 14px;font-weight:700}.fai-consent button:disabled,.fai-send:disabled{opacity:.45}
  .fai-compose{padding:10px;border-top:1px solid var(--line,#e4e9eb);display:flex;gap:8px}.fai-compose input{flex:1;min-width:0;border:1px solid var(--line,#e4e9eb);border-radius:12px;padding:11px;background:var(--card,#fff);color:var(--text,#102027)}
  @media(max-width:520px){#fiexeaAiPanel{inset:auto 8px calc(78px + env(safe-area-inset-bottom,0px)) 8px;width:auto;height:min(68dvh,560px)}#fiexeaAiLauncher{right:12px;bottom:calc(72px + env(safe-area-inset-bottom,0px))}}
  \`;
  const style = document.createElement("style"); style.textContent = css; document.head.appendChild(style);
  const launcher = document.createElement("button");
  launcher.id = "fiexeaAiLauncher"; launcher.type = "button"; launcher.textContent = "✦ FIEXEA AI";
  launcher.setAttribute("aria-label", "Abrir asistente FIEXEA AI");
  const panel = document.createElement("section"); panel.id = "fiexeaAiPanel";
  panel.setAttribute("aria-label", "Asistente financiero FIEXEA AI");
  panel.innerHTML = \`
    <header class="fai-head"><div><strong>✦ FIEXEA AI</strong><small>Tu asistente financiero</small></div><button class="fai-close" type="button" aria-label="Cerrar">×</button></header>
    <div class="fai-consent">
      <strong>Antes de empezar</strong>
      <p>Para responder con tus cifras, FIEXEA enviará a OpenAI tu pregunta y una selección de tus datos financieros guardados en FIEXEA. La conexión se realiza en el servidor y tus conversaciones no se guardan en la base de datos de FIEXEA. OpenAI procesa la consulta conforme a sus condiciones de API.</p>
      <p>No incluyas contraseñas, claves bancarias ni datos completos de tarjetas. La IA puede equivocarse: comprueba los cálculos importantes.</p>
      <label><input type="checkbox" class="fai-consent-check"><span>He leído esta información y acepto que mis datos financieros se procesen para responder a mis consultas.</span></label>
      <button type="button" class="fai-consent-continue" disabled>Continuar</button>
    </div>
    <div class="fai-messages" aria-live="polite" hidden></div>
    <form class="fai-compose" hidden><input maxlength="2000" autocomplete="off" placeholder="Pregunta sobre tus finanzas…" aria-label="Tu pregunta"><button class="fai-send" type="submit">Enviar</button></form>
  \`;
  document.body.append(launcher, panel);
  const consentBox=panel.querySelector(".fai-consent"), consentCheck=panel.querySelector(".fai-consent-check"), consentContinue=panel.querySelector(".fai-consent-continue");
  const messagesEl=panel.querySelector(".fai-messages"), form=panel.querySelector(".fai-compose"), input=form.querySelector("input"), send=form.querySelector("button");
  let consent=false, history=[];
  function addMessage(role,text){const el=document.createElement("div");el.className="fai-msg "+(role==="user"?"user":"ai");el.textContent=text;messagesEl.appendChild(el);messagesEl.scrollTop=messagesEl.scrollHeight;}
  launcher.addEventListener("click",()=>{panel.classList.add("open");launcher.setAttribute("aria-expanded","true");});
  panel.querySelector(".fai-close").addEventListener("click",()=>{panel.classList.remove("open");launcher.setAttribute("aria-expanded","false");});
  consentCheck.addEventListener("change",()=>{consentContinue.disabled=!consentCheck.checked;});
  consentContinue.addEventListener("click",()=>{consent=true;consentBox.hidden=true;messagesEl.hidden=false;form.hidden=false;addMessage("assistant","¡Hola! Soy FIEXEA AI. Puedo ayudarte a entender tus gastos, revisar tus deudas y planificar el ahorro usando los datos guardados en tu cuenta. ¿Qué quieres analizar?");input.focus();});
  form.addEventListener("submit",async(event)=>{
    event.preventDefault();const message=input.value.trim();if(!message||send.disabled||!consent)return;
    let client;try{client=fiexeaSupabase;}catch(_){addMessage("assistant","No se ha podido inicializar la conexión segura de FIEXEA. Recarga la aplicación.");return;}
    const {data:{session},error:sessionError}=await client.auth.getSession();
    if(sessionError||!session?.access_token){addMessage("assistant","Inicia sesión en FIEXEA para utilizar el asistente.");return;}
    addMessage("user",message);history.push({role:"user",content:message});input.value="";send.disabled=true;send.textContent="…";
    try{
      const response=await fetch("https://utwdxwnmgaojcqkqhouz.supabase.co/functions/v1/fiexea-ai",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+session.access_token,"apikey":"sb_publishable_kAoazppJ1TXAxhIO3K51Pw_vLdpiNDz"},body:JSON.stringify({message,history:history.slice(-8,-1),consent:true})});
      const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||"No se ha podido obtener respuesta.");
      const answer=String(result.answer||"").trim();addMessage("assistant",answer||"No he recibido una respuesta válida.");history.push({role:"assistant",content:answer});history=history.slice(-8);
    }catch(error){addMessage("assistant",error instanceof Error?error.message:"Ha ocurrido un error. Inténtalo de nuevo.");}
    finally{send.disabled=false;send.textContent="Enviar";input.focus();}
  });
})();