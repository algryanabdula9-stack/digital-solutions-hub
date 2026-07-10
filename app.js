let currentStep = 1;
let logoData = "";

const panels = [...document.querySelectorAll(".panel")];
const steps = [...document.querySelectorAll(".step")];
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const progressBar = document.getElementById("progressBar");
const progressLabel = document.getElementById("progressLabel");

function selectedSystemType(){
  return document.querySelector('input[name="systemType"]:checked').value;
}
function getChecked(selector){
  return [...document.querySelectorAll(selector + ":checked")].map(x => x.value);
}
function refreshConditional(){
  const isCustomer = selectedSystemType() === "customer";
  document.getElementById("customerModules").classList.toggle("hidden", !isCustomer);
  document.getElementById("customerRoleLabel").classList.toggle("hidden", !isCustomer);
  document.querySelectorAll(".choice-card").forEach(card=>{
    const radio = card.querySelector("input");
    card.classList.toggle("selected", radio.checked);
  });
}
function showStep(step){
  currentStep = Math.max(1, Math.min(6, step));
  panels.forEach(p => p.classList.toggle("active", Number(p.dataset.panel) === currentStep));
  steps.forEach(s => s.classList.toggle("active", Number(s.dataset.step) === currentStep));
  prevBtn.disabled = currentStep === 1;
  nextBtn.textContent = currentStep === 6 ? "اكتملت الخطوات" : "التالي";
  nextBtn.disabled = currentStep === 6;
  progressBar.style.width = (currentStep / 6 * 100) + "%";
  progressLabel.textContent = `الخطوة ${currentStep} من 6`;
  if(currentStep === 6) renderPreview();
}
nextBtn.addEventListener("click", ()=> showStep(currentStep + 1));
prevBtn.addEventListener("click", ()=> showStep(currentStep - 1));
steps.forEach(s => s.addEventListener("click", ()=> showStep(Number(s.dataset.step))));
document.querySelectorAll('input[name="systemType"]').forEach(r => r.addEventListener("change", refreshConditional));

document.getElementById("logoInput").addEventListener("change", e=>{
  const file = e.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = ev=>{
    logoData = ev.target.result;
    document.getElementById("logoPreview").innerHTML = `<img src="${logoData}" alt="الشعار">`;
  };
  reader.readAsDataURL(file);
});

function getConfig(){
  const isCustomer = selectedSystemType() === "customer";
  return {
    companyName: document.getElementById("companyName").value.trim() || "مشروعي",
    businessType: document.getElementById("businessType").value.trim() || "نشاط تجاري",
    phone: document.getElementById("phone").value.trim(),
    logo: logoData,
    systemType: isCustomer ? "نظام داخلي + صفحة عملاء" : "نظام داخلي فقط",
    roles: getChecked(".role"),
    internalModules: getChecked(".module"),
    customerModules: isCustomer ? getChecked(".customerModule") : [],
    primaryColor: document.getElementById("primaryColor").value,
    accentColor: document.getElementById("accentColor").value,
    layoutStyle: document.getElementById("layoutStyle").value,
    buttonStyle: document.getElementById("buttonStyle").value,
    generatedAt: new Date().toISOString()
  };
}
function renderPreview(){
  const c = getConfig();
  const shell = document.getElementById("previewShell");
  shell.style.setProperty("--primary", c.primaryColor);
  shell.style.setProperty("--accent", c.accentColor);
  document.getElementById("previewCompany").textContent = c.companyName;
  document.getElementById("previewBusiness").textContent = c.businessType;
  document.getElementById("previewLogo").innerHTML = c.logo ? `<img src="${c.logo}" alt="الشعار">` : c.companyName.charAt(0);
  document.getElementById("previewTitle").textContent = c.internalModules[0] || "لوحة التحكم";
  const menu = [...c.internalModules, ...c.customerModules.slice(0,3)];
  document.getElementById("previewMenu").innerHTML = menu.map(x=>`<div class="preview-menu-item">${x}</div>`).join("") || '<div class="preview-menu-item">لا توجد وحدات مختارة</div>';

  const summary = `
    <ul>
      <li><strong>نوع النظام:</strong> ${c.systemType}</li>
      <li><strong>المستخدمون:</strong> ${c.roles.join("، ") || "لم يتم الاختيار"}</li>
      <li><strong>الوحدات الداخلية:</strong> ${c.internalModules.join("، ") || "لا توجد"}</li>
      ${c.customerModules.length ? `<li><strong>وظائف العميل:</strong> ${c.customerModules.join("، ")}</li>` : ""}
      <li><strong>الهوية:</strong> ${c.companyName} — ${c.businessType}</li>
    </ul>`;
  document.getElementById("summaryContent").innerHTML = summary;
}
["companyName","businessType","phone","primaryColor","accentColor","layoutStyle","buttonStyle"].forEach(id=>{
  document.getElementById(id).addEventListener("input", ()=>{ if(currentStep===6) renderPreview(); });
});
document.querySelectorAll("input[type=checkbox], input[type=radio]").forEach(el=>{
  el.addEventListener("change", ()=>{ refreshConditional(); if(currentStep===6) renderPreview(); });
});

function downloadFile(name, content, type){
  const blob = new Blob([content], {type});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(()=>URL.revokeObjectURL(url), 1000);
}
document.getElementById("downloadConfig").addEventListener("click", ()=>{
  const c = getConfig();
  downloadFile("system-config.json", JSON.stringify(c, null, 2), "application/json");
});
document.getElementById("downloadHtml").addEventListener("click", ()=>{
  const c = getConfig();
  const menu = [...c.internalModules, ...c.customerModules].map(x=>`<li>${x}</li>`).join("");
  const logo = c.logo ? `<img src="${c.logo}" style="width:64px;height:64px;border-radius:16px;object-fit:cover">` : `<div style="width:64px;height:64px;border-radius:16px;background:${c.accentColor};display:grid;place-items:center;font-weight:bold">${c.companyName.charAt(0)}</div>`;
  const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${c.companyName}</title><style>
  body{font-family:Tahoma,Arial;margin:0;background:#f4f6fa;color:#172033}.head{background:${c.primaryColor};color:white;padding:24px}.wrap{width:min(1000px,92%);margin:auto}.brand{display:flex;gap:14px;align-items:center}.card{background:white;border-radius:18px;padding:22px;margin:24px 0;box-shadow:0 12px 35px rgba(0,0,0,.08)}li{padding:8px 0}.btn{display:inline-block;background:${c.accentColor};color:#172033;padding:12px 18px;border-radius:12px;font-weight:bold}
  </style></head><body><div class="head"><div class="wrap brand">${logo}<div><h1>${c.companyName}</h1><p>${c.businessType}</p></div></div></div><main class="wrap"><section class="card"><h2>${c.systemType}</h2><p>هذا نموذج تم إنشاؤه من منصة مصمم الأنظمة.</p><h3>الوحدات المختارة</h3><ul>${menu}</ul><a class="btn">بدء الاستخدام</a></section></main></body></html>`;
  downloadFile("custom-system-preview.html", html, "text/html");
});

document.getElementById("resetAll").addEventListener("click", ()=>{
  if(confirm("هل تريد مسح جميع الاختيارات والبدء من جديد؟")){
    localStorage.removeItem("systemBuilderDraft");
    location.reload();
  }
});
function saveDraft(){
  localStorage.setItem("systemBuilderDraft", JSON.stringify(getConfig()));
}
setInterval(saveDraft, 2500);

refreshConditional();
showStep(1);
