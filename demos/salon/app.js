
const STORAGE_KEY = "demo_salon_records_v1";
const DEFAULTS = [{"id": "1", "created": "2026-07-10", "customer": "نورة", "phone": "50000003", "service": "تسريحة", "staff": "ريم", "date": "2026-07-10", "time": "17:00", "status": "مؤكد"}, {"id": "2", "created": "2026-07-10", "customer": "فاطمة", "phone": "50000004", "service": "عناية أظافر", "staff": "سارة", "date": "2026-07-10", "time": "19:00", "status": "مكتمل"}];
const FIELD_IDS = ["customer", "phone", "service", "staff", "date", "time"];
let records = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || DEFAULTS;

const form = document.getElementById("entryForm");
const tableBody = document.getElementById("tableBody");
const searchInput = document.getElementById("searchInput");
const toast = document.getElementById("toast");

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}
function showToast(msg) {
  toast.textContent = msg; toast.style.display = "block";
  setTimeout(() => toast.style.display = "none", 2200);
}
function todayStr() {
  return new Date().toISOString().slice(0,10);
}
function statusClass(status) {
  if(status === "مكتمل" || status === "حاضر") return "status-done";
  if(status === "قيد المتابعة" || status === "مؤكد") return "status-new";
  return "status-wait";
}
function render() {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = records.filter(r => JSON.stringify(r).toLowerCase().includes(q));
  tableBody.innerHTML = "";
  if(!filtered.length) {
    tableBody.innerHTML = '<tr><td colspan="20" class="empty">لا توجد نتائج</td></tr>';
  } else {
    filtered.forEach((item, i) => {
      const tr = document.createElement("tr");
      tr.innerHTML =
        `<td>${i+1}</td>` +
        `<td>${item["customer"] || ""}</td>` +`<td>${item["phone"] || ""}</td>` +`<td>${item["service"] || ""}</td>` +`<td>${item["staff"] || ""}</td>` +`<td>${item["date"] || ""}</td>` +`<td>${item["time"] || ""}</td>` +
        `<td><span class="status ${statusClass(item.status)}">${item.status}</span></td>` +
        `<td><button class="btn btn-secondary" onclick="toggleStatus('${item.id}')">تغيير الحالة</button></td>`;
      tableBody.appendChild(tr);
    });
  }
  document.getElementById("countKpi").textContent = records.length;
  document.getElementById("todayKpi").textContent = records.filter(r => r.created === todayStr()).length;
  document.getElementById("activeKpi").textContent = records.filter(r => ["قيد المتابعة","مؤكد","بانتظار الحضور"].includes(r.status)).length;
  document.getElementById("doneKpi").textContent = records.filter(r => ["مكتمل","حاضر"].includes(r.status)).length;
}
window.toggleStatus = function(id) {
  const item = records.find(r => r.id === id);
  if(!item) return;
  const cycle = ["قيد المتابعة","مكتمل","بانتظار المراجعة"];
  if("salon" === "salon") cycle.splice(0, cycle.length, "مؤكد","مكتمل","ملغي");
  if("salon" === "nursery") cycle.splice(0, cycle.length, "حاضر","غائب","بانتظار الحضور");
  item.status = cycle[(cycle.indexOf(item.status)+1) % cycle.length];
  save(); render(); showToast("تم تحديث الحالة");
}
form.addEventListener("submit", e => {
  e.preventDefault();
  const data = {
    id: String(Date.now()),
    created: todayStr(),
    status: "مؤكد"
  };
  FIELD_IDS.forEach(id => data[id] = document.getElementById(id).value);
  records.unshift(data);
  save(); form.reset(); render(); showToast("تم حفظ السجل بنجاح");
});
searchInput.addEventListener("input", render);
document.getElementById("resetBtn").addEventListener("click", () => {
  if(confirm("هل تريد إعادة النسخة إلى البيانات الأصلية؟")) {
    records = JSON.parse(JSON.stringify(DEFAULTS)); save(); render(); showToast("تمت إعادة الضبط");
  }
});
save(); render();
