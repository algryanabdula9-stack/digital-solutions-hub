
const STORAGE_KEY = "demo_nursery_records_v1";
const DEFAULTS = [{"id": "1", "created": "2026-07-10", "child": "يوسف", "age": "4", "guardian": "محمد", "phone": "50000005", "group": "المستوى الأول", "note": "لا توجد", "status": "حاضر"}, {"id": "2", "created": "2026-07-10", "child": "مريم", "age": "3", "guardian": "أحمد", "phone": "50000006", "group": "التمهيدي", "note": "حساسية بسيطة", "status": "بانتظار الحضور"}];
const FIELD_IDS = ["child", "age", "guardian", "phone", "group", "note"];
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
        `<td>${item["child"] || ""}</td>` +`<td>${item["age"] || ""}</td>` +`<td>${item["guardian"] || ""}</td>` +`<td>${item["phone"] || ""}</td>` +`<td>${item["group"] || ""}</td>` +`<td>${item["note"] || ""}</td>` +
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
  if("nursery" === "salon") cycle.splice(0, cycle.length, "مؤكد","مكتمل","ملغي");
  if("nursery" === "nursery") cycle.splice(0, cycle.length, "حاضر","غائب","بانتظار الحضور");
  item.status = cycle[(cycle.indexOf(item.status)+1) % cycle.length];
  save(); render(); showToast("تم تحديث الحالة");
}
form.addEventListener("submit", e => {
  e.preventDefault();
  const data = {
    id: String(Date.now()),
    created: todayStr(),
    status: "حاضر"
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
