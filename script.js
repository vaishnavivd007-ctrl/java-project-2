const STORAGE_KEY = "contactBookContacts_v1";
const defaultContacts = [
  {id:"c1",name:"Alice Johnson",category:"Friend",phone:"+91 98765 43210",email:"alice.johnson@example.com",address:"123 Green Park, Chennai",emoji:"👩🏻"},
  {id:"c2",name:"Bob Smith",category:"College",phone:"+91 91234 56780",email:"bob.smith@example.com",address:"45 Lake View Road, Chennai",emoji:"👨🏻"},
  {id:"c3",name:"Charlie Davis",category:"Work",phone:"+91 99887 76655",email:"charlie.davis@example.com",address:"8 Anna Nagar, Chennai",emoji:"🧑🏻"}
];
let contacts = loadContacts();
let selectedContactId = contacts[0]?.id ?? null;
let latestResult = JSON.parse(localStorage.getItem("contactBookResult_v1") || "null");

const pages = {home:document.getElementById("homePage"),detail:document.getElementById("detailPage"),operations:document.getElementById("operationsPage"),result:document.getElementById("resultPage")};
const dialog = document.getElementById("contactDialog");
const contactForm = document.getElementById("contactForm");
const quiz = [
  {q:"What is the main purpose of a Contact Book?",a:["To store and organize contact information","To play games","To browse the internet"],correct:0},
  {q:"Which feature helps you find a saved person quickly?",a:["Changing the page colour","Search contacts","Closing the application"],correct:1},
  {q:"Which operation changes an existing phone number?",a:["Delete","Add","Edit / Update"],correct:2},
  {q:"Where can you view a person's phone number and email?",a:["Contact Detail Page","Result Page","Browser settings"],correct:0}
];

function loadContacts(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultContacts;}catch{return defaultContacts;}}
function saveContacts(){localStorage.setItem(STORAGE_KEY,JSON.stringify(contacts));}
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showPage(name){
  Object.values(pages).forEach(p=>p.classList.remove("active"));
  (pages[name] || pages.home).classList.add("active");
  document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
  if(name==="home") renderContacts();
  if(name==="result") renderResult();
  window.scrollTo({top:0,behavior:"smooth"});
}
document.addEventListener("click",e=>{
  const pageButton=e.target.closest("[data-page]");
  if(pageButton){e.preventDefault();showPage(pageButton.dataset.page);}
});
function renderContacts(filter=""){
  const list=document.getElementById("contactList");
  const term=filter.trim().toLowerCase();
  const visible=contacts.filter(c=>[c.name,c.phone,c.email,c.category].join(" ").toLowerCase().includes(term));
  list.innerHTML=visible.map(c=>`
    <article class="contact-row">
      <div class="avatar" aria-hidden="true">${c.emoji || "👤"}</div>
      <div class="contact-main"><h3>${escapeHTML(c.name)}</h3><p>${escapeHTML(c.category)} · ${escapeHTML(c.phone)}</p></div>
      <div class="row-actions">
        <button class="small-btn view" data-view="${escapeHTML(c.id)}">View Details ›</button>
        <button class="small-btn" data-edit="${escapeHTML(c.id)}" aria-label="Edit ${escapeHTML(c.name)}">Edit</button>
        <button class="small-btn delete" data-delete="${escapeHTML(c.id)}" aria-label="Delete ${escapeHTML(c.name)}">Delete</button>
      </div>
    </article>`).join("");
  document.getElementById("emptyState").classList.toggle("hidden",visible.length!==0);
}
function openDetails(id){
  const c=contacts.find(x=>x.id===id);if(!c)return;
  selectedContactId=id;
  document.getElementById("detailCard").innerHTML=`
    <div class="detail-top"><div class="avatar">${c.emoji || "👤"}</div><div><h2>${escapeHTML(c.name)}</h2><p>${escapeHTML(c.category)}</p></div></div>
    <div class="detail-info">
      <div class="info-line"><strong>☎ Phone</strong><span>${escapeHTML(c.phone)}</span></div>
      <div class="info-line"><strong>✉ Email</strong><span>${escapeHTML(c.email || "Not provided")}</span></div>
      <div class="info-line"><strong>⌖ Address</strong><span>${escapeHTML(c.address || "Not provided")}</span></div>
    </div>`;
  showPage("detail");
}
document.getElementById("contactList").addEventListener("click",e=>{
  const view=e.target.closest("[data-view]"),edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");
  if(view)openDetails(view.dataset.view);
  if(edit)openContactDialog(edit.dataset.edit);
  if(del)deleteContact(del.dataset.delete);
});
document.getElementById("searchInput").addEventListener("input",e=>renderContacts(e.target.value));
function openContactDialog(id=null){
  contactForm.reset();document.getElementById("contactId").value="";
  document.getElementById("dialogTitle").textContent=id?"Edit Contact":"Add New Contact";
  if(id){const c=contacts.find(x=>x.id===id);if(!c)return;
    document.getElementById("contactId").value=c.id;
    document.getElementById("nameInput").value=c.name;
    document.getElementById("categoryInput").value=c.category;
    document.getElementById("phoneInput").value=c.phone;
    document.getElementById("emailInput").value=c.email;
    document.getElementById("addressInput").value=c.address;
  }
  dialog.showModal();
}
document.getElementById("addContactBtn").addEventListener("click",()=>openContactDialog());
document.getElementById("editContactBtn").addEventListener("click",()=>openContactDialog(selectedContactId));
document.getElementById("closeDialog").addEventListener("click",()=>dialog.close());
document.getElementById("cancelDialog").addEventListener("click",()=>dialog.close());
contactForm.addEventListener("submit",e=>{
  e.preventDefault();
  const id=document.getElementById("contactId").value;
  const old=contacts.find(c=>c.id===id);
  const record={id:id || (crypto.randomUUID?.() ?? String(Date.now())),name:document.getElementById("nameInput").value.trim(),category:document.getElementById("categoryInput").value,phone:document.getElementById("phoneInput").value.trim(),email:document.getElementById("emailInput").value.trim(),address:document.getElementById("addressInput").value.trim(),emoji:old?.emoji || "👤"};
  if(!record.name||!record.phone){alert("Please enter the name and phone number.");return;}
  if(id)contacts=contacts.map(c=>c.id===id?record:c);else contacts.push(record);
  saveContacts();dialog.close();renderContacts(document.getElementById("searchInput").value);
});
function deleteContact(id){
  const c=contacts.find(x=>x.id===id);if(!c)return;
  if(!confirm(`Delete ${c.name} from your contacts?`))return;
  contacts=contacts.filter(x=>x.id!==id);saveContacts();renderContacts();
}
function renderQuiz(){
  document.getElementById("quizQuestions").innerHTML=quiz.map((q,i)=>`
    <div class="question"><h3>Q${i+1}. ${q.q}</h3>${q.a.map((a,j)=>`<label class="option"><input type="radio" name="q${i}" value="${j}" required><span>${a}</span></label>`).join("")}</div>`).join("");
}
document.getElementById("quizForm").addEventListener("submit",e=>{
  e.preventDefault();let score=0;
  quiz.forEach((q,i)=>{const selected=document.querySelector(`input[name="q${i}"]:checked`);if(selected&&Number(selected.value)===q.correct)score++;});
  const percent=Math.round(score/quiz.length*100);
  latestResult={score, total:quiz.length, percent, status:percent>=75?"Excellent!":percent>=50?"Good!":"Keep Practicing!"};
  localStorage.setItem("contactBookResult_v1",JSON.stringify(latestResult));
  showPage("result");
});
function renderResult(){
  document.getElementById("scoreText").textContent=latestResult?`${latestResult.score} / ${latestResult.total} (${latestResult.percent}%)`:"Not available";
  document.getElementById("statusText").textContent=latestResult?latestResult.status:"Not attempted yet";
  document.getElementById("resultTitle").textContent=latestResult?"Quiz Completed!":"No Quiz Attempted";
}
renderContacts();renderQuiz();renderResult();
