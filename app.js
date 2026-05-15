// ============================================
// EDUCONNECT - FULLY FUNCTIONAL WEB APP
// Combined application with authentication and dashboard
// ============================================

// ============================================
// DATA MANAGEMENT MODULE
// ============================================

// Initialize data arrays
let users = [];
let posts = [];
let marketplaceItems = [];
let resources = [];
let currentUser = null;

// Load data from localStorage
function loadData() {
  users = JSON.parse(localStorage.getItem('educonnect_users')) || [];
  posts = JSON.parse(localStorage.getItem('educonnect_posts')) || [];
  marketplaceItems = JSON.parse(localStorage.getItem('educonnect_items')) || [];
  resources = JSON.parse(localStorage.getItem('educonnect_resources')) || [];
  
  // Seed default resources if empty
  if (resources.length === 0) {
    resources = [
      { id: 1, title: "Data Structures Exam 2024", dept: "CS", type: "PDF" },
      { id: 2, title: "Thermodynamics Past Paper", dept: "ENG", type: "PDF" },
      { id: 3, title: "Marketing Case Studies", dept: "BUS", type: "PDF" },
      { id: 4, title: "Anatomy Revision Kit", dept: "MED", type: "PDF" },
      { id: 5, title: "Academic Calendar 2025", dept: "all", type: "PDF" }
    ];
    persistData();
  }
  
  // Seed demo user if empty
  if (users.length === 0) {
    users.push({ 
      id: 1, 
      name: "Prof. Johnson", 
      email: "prof@edu.com", 
      role: "lecturer", 
      dept: "CS", 
      interest: "teaching", 
      password: "demo123" 
    });
    posts.push({ 
      id: 101, 
      title: "AI in Education Workshop", 
      desc: "Join us for a seminar on AI tools transforming education", 
      dept: "CS", 
      authorId: 1, 
      authorName: "Prof. Johnson", 
      createdAt: new Date().toISOString() 
    });
    posts.push({ 
      id: 102, 
      title: "Research Symposium 2025", 
      desc: "Annual research symposium - Call for papers", 
      dept: "all", 
      authorId: 1, 
      authorName: "Prof. Johnson", 
      createdAt: new Date().toISOString() 
    });
    marketplaceItems.push({ 
      id: 201, 
      name: "Data Structures Textbook", 
      price: "$20", 
      dept: "CS", 
      sellerId: 1, 
      sellerName: "Prof. Johnson" 
    });
    persistData();
  }
}

// Save all data to localStorage
function persistData() {
  localStorage.setItem('educonnect_users', JSON.stringify(users));
  localStorage.setItem('educonnect_posts', JSON.stringify(posts));
  localStorage.setItem('educonnect_items', JSON.stringify(marketplaceItems));
  localStorage.setItem('educonnect_resources', JSON.stringify(resources));
}

// Validation functions
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(pwd) {
  return pwd.length >= 4;
}

// User Registration
function registerUser(name, email, role, dept, interest, password) {
  if (!validateEmail(email)) {
    return { success: false, message: "Invalid email format" };
  }
  if (!validatePassword(password)) {
    return { success: false, message: "Password must be at least 4 characters" };
  }
  if (users.find(u => u.email === email)) {
    return { success: false, message: "Email already exists" };
  }
  
  const newUser = { 
    id: Date.now(), 
    name, 
    email, 
    role, 
    dept, 
    interest, 
    password 
  };
  users.push(newUser);
  persistData();
  return { success: true, message: "Registration successful! Please login." };
}

// User Login
function loginUser(email, password) {
  const user = users.find(u => u.email === email && u.password === password);
  if (user) {
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    return { success: true, user: user };
  }
  return { success: false, message: "Invalid email or password" };
}

// Logout
function logoutUser() {
  currentUser = null;
  localStorage.removeItem('currentUser');
}

// Add new post
function addPost(title, desc, dept, authorId, authorName) {
  const newPost = { 
    id: Date.now(), 
    title, 
    desc, 
    dept, 
    authorId, 
    authorName, 
    createdAt: new Date().toISOString() 
  };
  posts.unshift(newPost);
  persistData();
  return newPost;
}

// Add marketplace item
function addMarketplaceItem(name, price, dept, sellerId, sellerName) {
  const newItem = { 
    id: Date.now(), 
    name, 
    price, 
    dept, 
    sellerId, 
    sellerName, 
    condition: "Used",
    createdAt: new Date().toISOString()
  };
  marketplaceItems.unshift(newItem);
  persistData();
  return newItem;
}

// Get posts by user
function getPostsByUser(userId) {
  return posts.filter(p => p.authorId === userId);
}

// Get items by user
function getItemsByUser(userId) {
  return marketplaceItems.filter(i => i.sellerId === userId);
}

// Get posts filtered by department
function getPostsByDeptFilter(deptFilter) {
  if (deptFilter === "all") return posts;
  return posts.filter(p => p.dept === deptFilter || p.dept === "all");
}

// Get items filtered by department
function getItemsByDeptFilter(deptFilter) {
  if (deptFilter === "all") return marketplaceItems;
  return marketplaceItems.filter(i => i.dept === deptFilter);
}

// Get resources filtered by department
function getResourcesByDeptFilter(deptFilter) {
  if (deptFilter === "all") return resources;
  return resources.filter(r => r.dept === deptFilter || r.dept === "all");
}

// ============================================
// DASHBOARD MODULE
// ============================================

// State variables
let currentNav = "feed";
let currentDeptFilter = "all";

// Helper: Escape HTML to prevent XSS
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Render Home Feed
function renderFeed() {
  const filteredPosts = getPostsByDeptFilter(currentDeptFilter);
  
  const createBtn = `<button class="btn-create" id="showPostModalBtn"><i class="fas fa-plus"></i> Create Post</button>`;
  
  let postsHtml = "";
  if (filteredPosts.length === 0) {
    postsHtml = "<p style='text-align:center; color:#94a3b8;'>No posts yet. Be the first to create one!</p>";
  } else {
    postsHtml = filteredPosts.map(p => `
      <div class="post-card">
        <h4><i class="fas fa-pen-alt"></i> ${escapeHtml(p.title)}</h4>
        <p>${escapeHtml(p.desc)}</p>
        <small><i class="fas fa-user"></i> ${escapeHtml(p.authorName)} • <i class="fas fa-building"></i> ${p.dept === 'all' ? 'All Depts' : p.dept}</small>
        <small style="display:block; margin-top:6px;"><i class="far fa-clock"></i> ${new Date(p.createdAt).toLocaleDateString()}</small>
      </div>
    `).join('');
  }
  
  return `
    <div class="section-card">
      ${createBtn}
      <div class="section-title"><i class="fas fa-newspaper"></i> Community Feed</div>
      <div class="cards-grid">${postsHtml}</div>
    </div>
  `;
}

// Render Marketplace
function renderMarketplace() {
  const filteredItems = getItemsByDeptFilter(currentDeptFilter);
  
  const sellBtn = `<button class="btn-create" id="showItemModalBtn"><i class="fas fa-tag"></i> Sell Item</button>`;
  
  let itemsHtml = "";
  if (filteredItems.length === 0) {
    itemsHtml = "<p style='text-align:center; color:#94a3b8;'>No items listed for sale.</p>";
  } else {
    itemsHtml = filteredItems.map(i => `
      <div class="item-card">
        <h4><i class="fas fa-book"></i> ${escapeHtml(i.name)}</h4>
        <p class="price" style="color:#1e6f5c; font-weight:600;"><i class="fas fa-dollar-sign"></i> ${escapeHtml(i.price)}</p>
        <small><i class="fas fa-user"></i> Seller: ${escapeHtml(i.sellerName)}</small>
        <small style="display:block;"><i class="fas fa-building"></i> Dept: ${i.dept}</small>
      </div>
    `).join('');
  }
  
  return `
    <div class="section-card">
      ${sellBtn}
      <div class="section-title"><i class="fas fa-store"></i> Educational Marketplace</div>
      <div class="cards-grid">${itemsHtml}</div>
      <p style="margin-top:1rem; font-size:0.75rem; color:#94a3b8; text-align:center;"><i class="fas fa-book-open"></i> Buy and sell textbooks, charts, and educational materials</p>
    </div>
  `;
}

// Render Resources
function renderResources() {
  const filteredResources = getResourcesByDeptFilter(currentDeptFilter);
  
  let resourcesHtml = "";
  if (filteredResources.length === 0) {
    resourcesHtml = "<p style='text-align:center; color:#94a3b8;'>No resources available for this department.</p>";
  } else {
    resourcesHtml = filteredResources.map(r => `
      <div class="post-card">
        <h4><i class="fas fa-file-pdf" style="color:#ef4444;"></i> ${escapeHtml(r.title)}</h4>
        <p>${r.type} • ${r.dept === 'all' ? 'Campus-wide' : r.dept}</p>
        <button class="btn-download" data-res-id="${r.id}"><i class="fas fa-download"></i> Download</button>
      </div>
    `).join('');
  }
  
  return `
    <div class="section-card">
      <div class="section-title"><i class="fas fa-download"></i> Resource Hub</div>
      <div class="cards-grid">${resourcesHtml}</div>
      <p style="margin-top:1rem; font-size:0.75rem; color:#94a3b8; text-align:center;"><i class="fas fa-file-alt"></i> Previous exam papers, syllabi, and educational resources</p>
    </div>
  `;
}

// Render My Content
function renderMyContent() {
  const myPosts = getPostsByUser(currentUser.id);
  const myItems = getItemsByUser(currentUser.id);
  
  const postsHtml = myPosts.length === 0 
    ? "<p style='text-align:center; color:#94a3b8;'>You haven't created any posts yet.</p>"
    : myPosts.map(p => `
      <div class="post-card">
        <h4><i class="fas fa-pen-alt"></i> ${escapeHtml(p.title)}</h4>
        <p>${escapeHtml(p.desc)}</p>
        <small><i class="fas fa-building"></i> ${p.dept === 'all' ? 'All Depts' : p.dept}</small>
      </div>
    `).join('');
  
  const itemsHtml = myItems.length === 0
    ? "<p style='text-align:center; color:#94a3b8;'>You haven't listed any items for sale.</p>"
    : myItems.map(i => `
      <div class="item-card">
        <h4><i class="fas fa-tag"></i> ${escapeHtml(i.name)}</h4>
        <p class="price" style="color:#1e6f5c; font-weight:600;"><i class="fas fa-dollar-sign"></i> ${escapeHtml(i.price)}</p>
        <small><i class="fas fa-building"></i> Dept: ${i.dept}</small>
      </div>
    `).join('');
  
  return `
    <div class="section-card">
      <div class="section-title"><i class="fas fa-edit"></i> My Posts</div>
      <div class="cards-grid">${postsHtml}</div>
    </div>
    <div class="section-card">
      <div class="section-title"><i class="fas fa-shopping-cart"></i> My Listings</div>
      <div class="cards-grid">${itemsHtml}</div>
    </div>
  `;
}

// Main render function
function renderDashboardContent() {
  const dashboardContent = document.getElementById("dashboardContent");
  if (!dashboardContent) return;
  
  let content = "";
  switch(currentNav) {
    case "feed":
      content = renderFeed();
      break;
    case "marketplace":
      content = renderMarketplace();
      break;
    case "resources":
      content = renderResources();
      break;
    case "mycontent":
      content = renderMyContent();
      break;
    default:
      content = renderFeed();
  }
  
  dashboardContent.innerHTML = content;
  
  // Re-attach event listeners for dynamic buttons
  const showPostBtn = document.getElementById("showPostModalBtn");
  if (showPostBtn) {
    showPostBtn.addEventListener("click", () => {
      document.getElementById("postModal").style.display = "flex";
    });
  }
  
  const showItemBtn = document.getElementById("showItemModalBtn");
  if (showItemBtn) {
    showItemBtn.addEventListener("click", () => {
      document.getElementById("itemModal").style.display = "flex";
    });
  }
  
  // Attach download handlers
  document.querySelectorAll(".btn-download").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const resId = btn.dataset.resId;
      alert(`Download started for resource ID ${resId}\n(In production, this would fetch the actual PDF file.)`);
    });
  });
}

// ============================================
// AUTHENTICATION UI MODULE
// ============================================

// Show dashboard screen
function showDashboard() {
  document.getElementById("authContainer").style.display = "none";
  document.getElementById("dashboard").style.display = "block";
  
  // Update dashboard UI with current user info
  document.getElementById("dashboardUserName").innerText = currentUser.name;
  
  let roleDisplay = currentUser.role || "Staff";
  if (roleDisplay === "lecturer") roleDisplay = "Lecturer / Professor";
  if (roleDisplay === "student") roleDisplay = "Student";
  if (roleDisplay === "researcher") roleDisplay = "Researcher";
  document.getElementById("displayRole").innerHTML = roleDisplay;
  
  document.getElementById("displayDept").innerHTML = currentUser.dept || "General";
  
  let interestDisplay = currentUser.interest || "Learning";
  if (interestDisplay === "teaching") interestDisplay = "Teaching & Pedagogy";
  if (interestDisplay === "research") interestDisplay = "Research & Publications";
  if (interestDisplay === "resources") interestDisplay = "Resource Sharing";
  document.getElementById("displayInterest").innerHTML = interestDisplay;
  
  // Initialize dashboard UI
  setupDashboardUI();
  renderDashboardContent();
}

// Setup dashboard navigation and filters
function setupDashboardUI() {
  // Navigation handlers
  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach(nav => {
    nav.removeEventListener("click", nav._listener);
    nav._listener = () => {
      navItems.forEach(n => n.classList.remove("active-nav"));
      nav.classList.add("active-nav");
      currentNav = nav.dataset.nav;
      renderDashboardContent();
    };
    nav.addEventListener("click", nav._listener);
  });
  
  // Department filter handlers
  const filterBtns = document.querySelectorAll("#deptFilter .dept-btn");
  filterBtns.forEach(btn => {
    btn.removeEventListener("click", btn._listener);
    btn._listener = () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentDeptFilter = btn.dataset.dept;
      renderDashboardContent();
    };
    btn.addEventListener("click", btn._listener);
  });
  
  // Modal close handlers
  const closeButtons = document.querySelectorAll(".close-modal");
  closeButtons.forEach(btn => {
    btn.removeEventListener("click", btn._listener);
    btn._listener = () => {
      document.getElementById("postModal").style.display = "none";
      document.getElementById("itemModal").style.display = "none";
    };
    btn.addEventListener("click", btn._listener);
  });
  
  window.onclick = (e) => {
    if (e.target.classList.contains("modal")) {
      e.target.style.display = "none";
    }
  };
  
  // Create post form
  const postForm = document.getElementById("createPostForm");
  if (postForm) {
    postForm.removeEventListener("submit", postForm._listener);
    postForm._listener = (e) => {
      e.preventDefault();
      const title = document.getElementById("postTitle").value;
      const desc = document.getElementById("postDesc").value;
      const dept = document.getElementById("postDept").value;
      
      if (title && desc) {
        addPost(title, desc, dept, currentUser.id, currentUser.name);
        document.getElementById("postModal").style.display = "none";
        postForm.reset();
        if (currentNav === "feed") renderDashboardContent();
        alert("Post published successfully!");
      }
    };
    postForm.addEventListener("submit", postForm._listener);
  }
  
  // Sell item form
  const itemForm = document.getElementById("sellItemForm");
  if (itemForm) {
    itemForm.removeEventListener("submit", itemForm._listener);
    itemForm._listener = (e) => {
      e.preventDefault();
      const name = document.getElementById("itemName").value;
      const price = document.getElementById("itemPrice").value;
      const dept = document.getElementById("itemDept").value;
      
      if (name && price) {
        addMarketplaceItem(name, price, dept, currentUser.id, currentUser.name);
        document.getElementById("itemModal").style.display = "none";
        itemForm.reset();
        if (currentNav === "marketplace") renderDashboardContent();
        alert("Item listed for sale successfully!");
      }
    };
    itemForm.addEventListener("submit", itemForm._listener);
  }
}

// ============================================
// APP INITIALIZATION
// ============================================

// Initialize authentication UI
function initAuth() {
  loadData();
  
  // Check for existing session
  const storedUser = localStorage.getItem('currentUser');
  if (storedUser) {
    const parsedUser = JSON.parse(storedUser);
    if (users.find(u => u.id === parsedUser.id)) {
      currentUser = parsedUser;
      showDashboard();
      return;
    }
  }
  
  // Show auth screen
  document.getElementById("authContainer").style.display = "flex";
  document.getElementById("dashboard").style.display = "none";
  
  // Setup auth tabs
  const tabs = document.querySelectorAll(".auth-tab");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      document.querySelectorAll(".auth-form").forEach(f => f.classList.remove("active"));
      document.getElementById(tab.dataset.tab + "Form").classList.add("active");
    });
  });
  
  // Login form
  const loginForm = document.getElementById("loginForm");
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    
    const result = loginUser(email, password);
    if (result.success) {
      showDashboard();
    } else {
      alert(result.message);
    }
  });
  
  // Register form
  const registerForm = document.getElementById("registerForm");
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const name = document.getElementById("regName").value;
    const email = document.getElementById("regEmail").value;
    const role = document.getElementById("regRole").value;
    const dept = document.getElementById("regDept").value;
    const interest = document.getElementById("regInterest").value;
    const password = document.getElementById("regPassword").value;
    
    if (!name || !email || !role || !dept || !interest || !password) {
      alert("Please fill all fields");
      return;
    }
    
    const result = registerUser(name, email, role, dept, interest, password);
    if (result.success) {
      alert(result.message);
      document.querySelector(".auth-tab[data-tab='login']").click();
      registerForm.reset();
    } else {
      alert(result.message);
    }
  });
  
  // Logout button
  const logoutBtn = document.getElementById("logoutBtnMain");
  logoutBtn.addEventListener("click", () => {
    logoutUser();
    document.getElementById("authContainer").style.display = "flex";
    document.getElementById("dashboard").style.display = "none";
    currentNav = "feed";
    currentDeptFilter = "all";
  });
}

// Start the app
document.addEventListener("DOMContentLoaded", initAuth);