const nav = document.getElementById("nav");
window.addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 15), {passive:true});

const menuBtn = document.getElementById("menuBtn");
const mobileMenu = document.getElementById("mobileMenu");
menuBtn.addEventListener("click", () => {
  const open = mobileMenu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.textContent = open ? "×" : "☰";
});
mobileMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  mobileMenu.classList.remove("open");
  menuBtn.setAttribute("aria-expanded","false");
  menuBtn.textContent = "☰";
}));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, {threshold:.12});
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

const filters = document.querySelectorAll(".filter");
const items = document.querySelectorAll(".gallery-item");
filters.forEach(filter => filter.addEventListener("click", () => {
  filters.forEach(f => f.classList.remove("active"));
  filter.classList.add("active");
  const value = filter.dataset.filter;
  items.forEach(item => {
    item.style.display = value === "all" || item.dataset.category === value ? "" : "none";
  });
}));

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
items.forEach(item => item.addEventListener("click", () => {
  const image = item.querySelector("img");
  lightboxImg.src = image.src;
  lightboxImg.alt = image.alt;
  lightboxCaption.textContent = item.dataset.caption;
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
}));
function closeLightbox(){
  lightbox.classList.remove("open");
  document.body.style.overflow = "";
}
document.getElementById("closeLightbox").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", e => { if(e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", e => { if(e.key === "Escape") closeLightbox(); });

document.getElementById("year").textContent = new Date().getFullYear();

// BOOKING MODAL & WHATSAPP INTEGRATION
const bookingModal = document.getElementById("bookingModal");
const closeModalBtn = document.getElementById("closeBookingModal");
const bookingForm = document.getElementById("bookingForm");

// Set minimum selectable date to today
const dateInput = document.getElementById("eventDate");
const miniCal = document.getElementById("miniCal");
let calDate = new Date();
let selectedDate = null;

function renderCal(){
  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  const today = new Date(); today.setHours(0,0,0,0);
  const monthName = calDate.toLocaleString("default",{month:"long"});
  const firstDay = new Date(year,month,1).getDay();
  const daysInMonth = new Date(year,month+1,0).getDate();

  let html = `<div class="mc-head"><button type="button" id="mcPrev">&#8249;</button><span>${monthName} ${year}</span><button type="button" id="mcNext">&#8250;</button></div>`;
  html += `<div class="mc-grid">`;
  ["S","M","T","W","T","F","S"].forEach(d=>html+=`<div class="mc-dow">${d}</div>`);
  for(let i=0;i<firstDay;i++) html += `<span></span>`;
  for(let d=1;d<=daysInMonth;d++){
    const thisDate = new Date(year,month,d); thisDate.setHours(0,0,0,0);
    const disabled = thisDate < today;
    const isSelected = selectedDate && thisDate.getTime() === selectedDate.getTime();
    html += `<button type="button" ${disabled?"disabled":""} class="${isSelected?"mc-selected":""}" data-day="${d}">${d}</button>`;
  }
  html += `</div>`;
  miniCal.innerHTML = html;

  document.getElementById("mcPrev").addEventListener("click", (e)=>{ e.preventDefault(); e.stopPropagation(); calDate.setMonth(calDate.getMonth()-1); renderCal(); });
document.getElementById("mcNext").addEventListener("click", (e)=>{ e.preventDefault(); e.stopPropagation(); calDate.setMonth(calDate.getMonth()+1); renderCal(); });
  miniCal.querySelectorAll("button[data-day]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const d = parseInt(btn.dataset.day);
      selectedDate = new Date(year,month,d);
      const iso = selectedDate.toISOString().split("T")[0];
      const readable = selectedDate.toLocaleDateString("default",{month:"long",day:"numeric",year:"numeric"});
      dateInput.value = readable;
      dateInput.dataset.iso = iso;
      miniCal.classList.remove("open");
      renderCal();
    });
  });
}

if(dateInput){
  renderCal();
  dateInput.addEventListener("click", ()=>{ miniCal.classList.toggle("open"); });
  document.addEventListener("click", (e)=>{
    if(!miniCal.contains(e.target) && e.target !== dateInput){ miniCal.classList.remove("open"); }
  });
}

function toggleModal(show) {
  bookingModal.classList.toggle("open", show);
  document.body.style.overflow = show ? "hidden" : "";
}

// Bind all booking buttons across the page
document.querySelectorAll(".openModalTrigger, .nav-book, a[href='#book']").forEach(trigger => {
  trigger.addEventListener("click", (e) => {
    e.preventDefault();
    toggleModal(true);
  });
});

closeModalBtn?.addEventListener("click", () => toggleModal(false));

bookingModal?.addEventListener("click", (e) => {
  if (e.target === bookingModal) toggleModal(false);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && bookingModal.classList.contains("open")) {
    toggleModal(false);
  }
});

bookingForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  
  const name = document.getElementById("clientName").value;
  const date = document.getElementById("eventDate").dataset.iso || document.getElementById("eventDate").value;
  const service = document.getElementById("serviceType").value;
  const notes = document.getElementById("notes").value;
  
  const formattedText = `Hi radiant.by.dami! My name is ${name}. I'd like to book a session for ${date}.\n\nService: ${service}${notes ? `\nNotes: ${notes}` : ""}`;
  
  const whatsappNumber = "2348188304028"; // Replace with your actual WhatsApp phone number
  window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(formattedText)}`, "_blank");
  
  toggleModal(false);
  bookingForm.reset();
});
