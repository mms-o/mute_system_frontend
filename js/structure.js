// js/structure.js

const NAV_ITEMS = [
  { name: "Dashboard", icon: "🏠", link: "dashboard.html" },
  { id:"clothes",name: "ملابس", icon:"👕", link: "clothes.html"},
  { id:"orders",name: "طلبات", icon:"📃", link: "orders.html"},
  { id:"orders",name: "عناصر الطلب", icon:"📃", link: "order_items.html"},
  { id:"users",name: "Employees", icon: "🚹", link: "users.html" },
];

let visible_navs=[];

async function initLayout(pageName) {
  await viewablePages()
  renderTopbar(pageName);
  renderSidebar(pageName);
  attachSidebarEvents();

}

function renderTopbar(pageName) {
  const topbar = document.getElementById("topbar");

  topbar.className = "topbar";

  topbar.innerHTML = `
      <button class="icon-btn" id="menuBtn">☰</button>
      <div class="topbar-title">${pageName}</div>
      <div class="topbar-right">
        <span class="brand-top">Mute</span>
      </div>
  `;
}

function renderSidebar(currentPage,pages) {
  const sidebar = document.getElementById("sidebar");

  sidebar.className = "sidebar";


  sidebar.innerHTML = `
      <div class="brand">
          <div class="brand-logo">M</div>
          <div class="brand-name">Mute</div>
      </div>
      <nav class="nav">
          ${visible_navs
            .map((item) => {
              const active = item.name === currentPage ? "active" : "";
              return `
                <a class="nav-item ${active}" href="${item.link}">
                  ${item.icon} ${item.name}
                </a>
              `;
            })
            .join("")}
          <div style="padding-bottom:10px;"><button class="btn" id="logoutBtn" style="background-color: #0b2151;color: #fff;">LOGOUT</button> </div>
      </nav>
      

`;
/*
      <nav class="nav">
          ${NAV_ITEMS.map(item => {
              const active = item.name === currentPage ? "active" : "";
              return `
                <a class="nav-item ${active}" href="${item.link}">
                  ${item.icon} ${item.name}
                </a>
              `;
          }).join("")}
      </nav>
      <br>
          <div style="padding-bottom:10px;"><button class="btn" id="logoutBtn" style="background-color: #0b2151;color: #fff;">LOGOUT</button> </div>
      <br>
  `;
  */
}

function attachSidebarEvents() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");
  const menuBtn = document.getElementById("menuBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  logoutBtn.addEventListener("click", () => {
    localStorage.setItem("token", null);
        window.location.href = "index.html";
  });

  if (!menuBtn) return;

  menuBtn.addEventListener("click", () => {
    sidebar.classList.add("open");
    overlay.classList.add("show");
  });

  overlay.addEventListener("click", () => {
    sidebar.classList.remove("open");
    overlay.classList.remove("show");
  });
}

const loading = document.getElementById('loadingdiv');
function loadingBox(x){
    if(x===1){
        loading.style.display = 'block';
    }else if(x===0){
        loading.style.display = 'none';
    }
}

async function viewablePages(){
   //const res=await apiFetch("/auth/pages");
   const res = localStorage.getItem("pages")

   const pages=new Set(res.split(","));

   visible_navs=NAV_ITEMS.filter(col=>pages.has(col.id));
   //visible_navs=NAV_ITEMS.filter(col => res.data.has(col))
   /*for(const nav of NAV_ITEMS){
    for (const v of res.data.pages){
      if(v===nav.id){visible_navs.push(nav)}
    }
   }*/
}