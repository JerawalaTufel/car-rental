// Page loading functionality

function checkAuth() {
  const user = localStorage.getItem("user");
  return user !== null;
}

// Show/hide elements based on auth
function initializeApp() {
  if (checkAuth()) {
    showMainApp();
  } else {
    showLoginPage();
  }
}
// Show login page
function showLoginPage() {
  // Hide sidebar and main content
  const sidebar = document.querySelector("aside");
  const mainContent = document.querySelector("main");

  if (sidebar) sidebar.style.display = "none";
  if (mainContent) mainContent.style.display = "none";

  // Create login container
  let loginContainer = document.getElementById("login-container");
  if (!loginContainer) {
    loginContainer = document.createElement("div");
    loginContainer.id = "login-container";
    document.body.appendChild(loginContainer);
  }

  loginContainer.className =
    "fixed inset-0 flex items-center justify-center bg-gradient-to-br from-blue-600 to-purple-700";
  loginContainer.innerHTML = `
    <div class="login-card w-full max-w-md p-8 animate-slideUp">
      <div class="bg-white rounded-2xl shadow-2xl p-8">
        <!-- Logo/Header -->
        <div class="text-center mb-8">
          <div class="w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
            </svg>
          </div>
          <h1 class="text-3xl font-bold text-gray-800">Welcome Back</h1>
          <p class="text-gray-600 mt-2">Aussi Rental Management System</p>
        </div>

        <!-- Error Message -->
        <div id="errorMessage" class="hidden mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p class="text-red-600 text-sm" id="errorText"></p>
        </div>

        <!-- Login Form -->
        <form id="loginForm" class="space-y-6">
          <!-- Email Field -->
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">
              Email Address
            </label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3">
                <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"></path>
                </svg>
              </span>
              <input 
                type="email" 
                id="email" 
                name="email" 
                required 
                class="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                placeholder="admin@gmail.com"
                autocomplete="email"
              />
            </div>
          </div>

          <!-- Password Field -->
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">
              Password
            </label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3">
                <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                </svg>
              </span>
              <input 
                type="password" 
                id="password" 
                name="password" 
                required 
                class="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                placeholder="••••••••"
                autocomplete="current-password"
              />
            </div>
          </div>

          <!-- Submit Button -->
          <button 
            type="submit" 
            id="loginButton"
            class="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Sign In
          </button>
        </form>

        <!-- Footer -->
        <div class="mt-6 text-center">
          <p class="text-sm text-gray-500">
            Default: admin@gmail.com / admin
          </p>
        </div>
      </div>
    </div>

    <style>
      @keyframes slideUp {
        from {
          transform: translateY(30px);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
      
      .animate-slideUp {
        animation: slideUp 0.5s ease-out;
      }
    </style>
  `;

  // Add login form event listener
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
  }
}
// Handle login
async function handleLogin(e) {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const loginButton = document.getElementById("loginButton");
  const errorMessage = document.getElementById("errorMessage");
  const errorText = document.getElementById("errorText");

  // Disable button and show loading state
  loginButton.disabled = true;
  loginButton.innerHTML = `
    <svg class="animate-spin h-5 w-5 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  `;

  try {
    const response = await window.electronAPI.callApi({
      method: "POST",
      url: "http://127.0.0.1:7869/api/auth/login",
      data: { email, password },
    });

    if (response.success) {
      // Store user data in localStorage
      localStorage.setItem("user", JSON.stringify(response.data));

      // Show main app
      showMainApp();
    } else {
      // Show error message
      errorText.textContent =
        response.data?.message ||
        response.message ||
        "Invalid email or password";
      errorMessage.classList.remove("hidden");

      // Reset button
      loginButton.disabled = false;
      loginButton.innerHTML = "Sign In";
    }
  } catch (error) {
    console.error("Login error:", error);
    errorText.textContent = error.message || "An error occurred during login";
    errorMessage.classList.remove("hidden");

    // Reset button
    loginButton.disabled = false;
    loginButton.innerHTML = "Sign In";
  }
}

// Logout function
function logout() {
  localStorage.removeItem("user");
  window.location.hash = "";
  showLoginPage();
}

// Show main app
function showMainApp() {
  // Remove login container
  const loginContainer = document.getElementById("login-container");
  if (loginContainer) {
    loginContainer.remove();
  }
  // Clear the logout hash if present
  if (window.location.hash === "#logout") {
    window.location.hash = "";
  }
  // Show sidebar and main content
  const sidebar = document.querySelector("aside");
  const mainContent = document.querySelector("main");

  if (sidebar) sidebar.style.display = "flex";
  if (mainContent) mainContent.style.display = "block";

  // Update user info in sidebar
  const user = JSON.parse(localStorage.getItem("user"));
  const userName = user?.data?.firstName || "Admin";
  const userEmail = user?.data?.email || "admin@carrental.com";

  // Update the user profile section in sidebar
  const userNameEl = document.querySelector(
    ".p-4.border-t .text-sm.font-medium",
  );
  const userEmailEl = document.querySelector(
    ".p-4.border-t .text-xs.text-gray-500",
  );
  const userInitial = document.querySelector(".p-4.border-t .w-8.h-8 span");

  if (userNameEl) userNameEl.textContent = userName + " User";
  if (userEmailEl) userEmailEl.textContent = userEmail;
  if (userInitial) userInitial.textContent = userName.charAt(0).toUpperCase();

  // Load default page
  const hash = window.location.hash.substring(1);
  loadPage(hash || "car-overview");
}

async function loadPage(pageId) {
  if (pageId === "logout") {
    logout();
  }
  const pageContent = document.getElementById("page-content");
  const sidebarItems = document.querySelectorAll(".sidebar-item");

  // Update active sidebar item
  sidebarItems.forEach((item) => {
    item.classList.remove("active");
    if (item.getAttribute("href") === `#${pageId}`) {
      item.classList.add("active");
    }
  });

  // Show loading state
  pageContent.innerHTML = `
        <div class="flex items-center justify-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    `;

  // Simulate API call delay
  setTimeout(() => {
    pageContent.innerHTML = getPageHTML(pageId);
    initializePageScripts(pageId);
  }, 300);
}

// HTML for each page (you can move these to separate files)
function getPageHTML(pageId) {
  const pages = {
    "car-overview": `
            <div class="fade-in">
                <div class="flex justify-between items-center mb-6">
                    <div>
                        <h1 class="text-2xl font-bold text-gray-800">Car Overview</h1>
                        <p class="text-gray-600 mt-1">View and manage all vehicle details, insurance and permit information</p>
                    </div>
                    <button id="addCarBtn" class="btn btn-primary flex items-center space-x-2">
                        <span>+</span>
                        <span>Add New Car</span>
                    </button>
                </div>
                
                <!-- Search Filters -->
                <div class="card mb-6">
                    <div class="card-body">
                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div>
                              <label class="block text-sm font-medium text-gray-700 mb-1">Rego Number</label>
                              <select class="form-select" id="assignedCar" name="assignedCar">
                              </select>
                          </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Car Status</label>
                                <select id="carStatus" class="form-select">
                                    <option value="">All Statuses</option>
                                    <option>Active</option>
                                    <option>Inactive</option>
                                    <option>Sold</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Brand</label>
                                <select id="caBrand" class="form-select">
                                    <option value="">All Brands</option>
                                    <option value="Toyota">Toyota</option>
                                    <option value="Honda">Honda</option>
                                    <option value="Kia">Kia</option>
                                    <option value="Hyundai">Hyundai</option>
                                    <option value="Ford">Ford</option>
                                    <option value="Chevrolet">Chevrolet</option>
                                    <option value="Nissan">Nissan</option>
                                    <option value="Mazda">Mazda</option>
                                    <option value="Volkswagen">Volkswagen</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div class="flex space-x-3 mt-5">
                              <button class="btn btn-secondary" id="carReset">Reset</button>
                              <button id="carSearch" class="btn btn-primary">Search</button>
                            </div>
                        </div>
                        <div class="flex justify-end space-x-3 mt-4">

                        </div>
                    </div>
                </div>
                
                <!-- Cars Table -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="text-lg font-semibold">Registered Vehicles</h3>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>REGO NUMBER</th>
                                    <th>REGO EXPIRY DATE</th>
                                    <th>INSURANCE POLICY NUMBER</th>
                                    <th>MODEL</th>
                                    <th>BRAND</th>
                                    <th>YEAR</th>
                                    <th>PURCHASE PRICE</th>
                                    <th>STATUS</th>
                                    <th>PURCHASE DATE</th>
                                    <th>INSURANCE NAME</th>
                                    <th>INSURANCE START DATE</th>
                                    <th>INSURANCE EXPIRY DATE</th>
                                    <th>INSURANCE AMOUNT</th>
                                    <th>PERMIT START DATE</th>
                                    <th>PERMIT EXPIRY DATE</th>
                                    <th>PERMIT AMOUNT</th>
                                    <th>MAINTENANCE AMOUNT</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody id="carsTableBody">
                            </tbody>
                        </table>
                    </div>
                    <div class="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
                        <div class="text-sm text-gray-600">
                        </div>
                        <div class="flex space-x-2">
                            <button class="btn btn-secondary" id="carPrevious">Previous</button>
                            <button class="btn btn-secondary" id="carNext">Next</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Modal Overlay -->
            <div id="carModal" class="fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center z-50 p-4">
                <div class="bg-white rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col modal-content">
                    <!-- Modal Header -->
                    <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-700">
                        <h2 id="modalTitle" class="text-xl font-bold text-white">Add New Car</h2>
                        <button id="closeModal" class="text-white hover:text-gray-200 transition-colors duration-200">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                        </button>
                    </div>
                    
                    <!-- Modal Body -->
<div class="flex-1 overflow-y-auto">
    <form id="carForm" class="p-6">
        <!-- Car Information Section -->
        <div class="mb-8">
            <h3 class="text-lg font-bold text-gray-800 mb-4 pb-2 border-b-2 border-blue-500">
                Car Information
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <!-- Rego Number -->
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                        Rego Number <span class="text-red-500">*</span>
                    </label>
                    <input type="text" id="regoNumber" name="regoNumber" required 
                           class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                           placeholder="e.g., GJ-31-B-6506...">
                    <p class="text-xs text-gray-500 mt-1">Must be unique identifier</p>
                </div>

                <!-- Rego Number EXP-->
                <div >
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                        Rego Expiry Date <span class="text-red-500">*</span>
                    </label>
                    <input type="date" id="regoExpiryDate" name="regoExpiryDate" required 
                           class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                           >
                </div>

                <!-- Insurance Policy Number -->
                                <div class="md:col-span-2">
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                        Insurance Policy Number <span class="text-red-500">*</span>
                    </label>
                    <input type="text" id="insurancePolicyNumber" name="insurancePolicyNumber" required 
                           class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                           placeholder="e.g., POLI6506...">
                </div>

                <!-- Model -->
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                        Model <span class="text-red-500">*</span>
                    </label>
                    <input type="text" id="model" name="model" required 
                           class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                           placeholder="e.g., Camry">
                </div>

                <!-- Brand -->
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                        Brand <span class="text-red-500">*</span>
                    </label>
                    <select id="brand" name="brand" required 
                            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white">
                        <option value="">Select Brand</option>
                        <option value="Toyota">Toyota</option>
                        <option value="Honda">Honda</option>
                        <option value="Kia">Kia</option>
                        <option value="Hyundai">Hyundai</option>
                        <option value="Ford">Ford</option>
                        <option value="Chevrolet">Chevrolet</option>
                        <option value="Nissan">Nissan</option>
                        <option value="Mazda">Mazda</option>
                        <option value="Volkswagen">Volkswagen</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                <!-- Year -->
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                        Year <span class="text-red-500">*</span>
                    </label>
                    <input type="number" id="year" name="year" required 
                           min="1900" max="2099" 
                           class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                           placeholder="e.g., 2015">
                </div>

                <!-- Purchase Price -->
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                        Purchase Price <span class="text-red-500">*</span>
                    </label>
                    <div class="relative">
                        <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">$</span>
                        <input type="number" id="purchasePrice" name="purchasePrice" required 
                               min="0" step="0.01"
                               class="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                               placeholder="18,000">
                    </div>
                </div>

                <!-- Purchase Date -->
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                        Purchase Date
                    </label>
                    <input type="date" id="purchaseDate" name="purchaseDate" 
                           class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200">
                </div>

                <!-- Seller Name -->
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                        Seller Name
                    </label>
                    <input type="text" id="sellerName" name="sellerName" 
                           class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                           placeholder="e.g., John Doe">
                </div>

                <!-- Status -->
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                        Status <span class="text-red-500">*</span>
                    </label>
                    <select id="status" name="status" required 
                            class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white">
                        <option value="">Select Status</option>
                        <option value="Active">Active</option>
                        <option value="In-Service">In-Service</option>
                        <option value="Sold">Sold</option>
                    </select>
                </div>

                <!-- Notes -->
                <div class="md:col-span-2">
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                        Notes
                    </label>
                    <textarea id="notes" name="notes" rows="4" 
                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none" 
                      placeholder="Any extra details about the vehicle..."></textarea>
                </div>
            </div>
        </div>
    </form>
</div>

<!-- Modal Footer -->
<div class="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end space-x-3">
    <button type="button" id="cancelBtn" 
            class="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all duration-200 shadow-sm">
        Cancel
    </button>
    <button type="submit" form="carForm" 
            class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-md">
        <span id="submitBtnText">Add Car</span>
    </button>
</div>

<style>
    @keyframes slideUp {
        from {
            transform: translateY(30px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }

    #carModal.flex .modal-content {
        animation: slideUp 0.3s ease-out;
    }

    #carModal ::-webkit-scrollbar {
        width: 8px;
    }

    #carModal ::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 10px;
    }

    #carModal ::-webkit-scrollbar-thumb {
        background: #cbd5e1;
        border-radius: 10px;
    }

    #carModal ::-webkit-scrollbar-thumb:hover {
        background: #94a3b8;
    }
</style>
    `,

    "Rent-Payments": `
            <div class="fade-in">
                <div class="flex justify-between items-center mb-6">
                    <div>
                        <h1 class="text-2xl font-bold text-gray-800">Weekly Driver Payments</h1>
                        <p class="text-gray-600 mt-1">Track and manage all driver payments and pending amounts</p>
                    </div>
                </div>
                
                <!-- Two-column layout -->
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <!-- Left column - Form -->
                    <div class="lg:col-span-1">
                        <div class="card">
                            <div class="card-header">
                                <h3 class="text-lg font-semibold">Add Payment</h3>
                            </div>
                            <div class="card-body">
                                <form id="payment-form" class="space-y-4">
                                    <div>
                                        <label class="block text-sm font-medium text-gray-700 mb-1">Rego Number</label>
                                        <select class="form-select" id="assignedCar" name="assignedCar">
                                        </select>
                                    </div>
                                    <div>
                                        <label class="block text-sm font-medium text-gray-700 mb-1">Driver Name</label>
                                        <select class="form-select" id="driverName" name="driverName">
                                        </select>
                                    </div>
                                    <div>
                                        <label class="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                        <input type="date" id="date" class="form-input">
                                    </div>
                                    <div>
                                        <label class="block text-sm font-medium text-gray-700 mb-1">Amount Received</label>
                                        <div class="relative">
                                            <span class="absolute left-3 top-2 text-gray-500">$</span>
                                            <input type="amountReceived" id="amountReceived" class="form-input pl-8">
                                        </div>
                                    </div>
                                    <div>
                                      <label class="block text-sm font-medium text-gray-700 mb-2">Payment Mode</label>
                                      <div class="grid grid-cols-3 gap-2" id="paymentModeGroup">
                                          <label class="relative">
                                              <input type="radio" name="paymentMode" id="paymentMode" value="Cash" class="absolute opacity-0 w-0 h-0 peer">
                                              <div class="btn btn-secondary py-2 text-center peer-checked:bg-blue-600 peer-checked:text-white peer-checked:border-blue-600 cursor-pointer transition-all duration-200">
                                                  Cash
                                              </div>
                                          </label>
                                          
                                          <label class="relative">
                                              <input type="radio" name="paymentMode" id="paymentMode" value="Bank" class="absolute opacity-0 w-0 h-0 peer">
                                              <div class="btn btn-secondary py-2 text-center peer-checked:bg-blue-600 peer-checked:text-white peer-checked:border-blue-600 cursor-pointer transition-all duration-200">
                                                  Bank
                                              </div>
                                          </label>
                                      </div>
                                    </div>
                                    <div>
                                        <label class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                                        <textarea class="form-input" id="remarks" name="remarks" rows="3" placeholder="Add any notes or remarks"></textarea>
                                    </div>
                                    <button type="submit" form="payment-form" class="btn btn-primary w-full">Add Payment</button>
                                </form>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Right column - Table -->
                    <div class="lg:col-span-2">
                        <div class="card">
                            <div class="card-header">
                                <div class="flex justify-between items-center">
                                    <h3 class="text-lg font-semibold">Payment History</h3>
                                    <div class="flex space-x-2">
                                        <select class="form-select text-sm pr-10" id="driverNameSearch" name="driverNameSearch">
                                        </select>
                                        <input type="date" id="rentPaymentDate" class="form-input text-sm">
                                        <button class="btn btn-secondary" id="rentPaymentReset">Reset</button>
                                        <button id="rentPaymentSearch" class="btn btn-primary">Search</button>
                                    </div>
                                </div>
                            </div>
                            <div class="overflow-x-auto">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>REGO NUBER</th>
                                            <th>DRIVER NAME</th>
                                            <th>DATE</th>
                                            <th>PAYMENT AMOUNT</th>
                                            <th>MODE</th>
                                            <th>REMARKS</th>
                                            <th>ACTIONS</th>
                                        </tr>
                                    </thead>
                                    <tbody id="rentPaymentTableBody">
                                        <!-- Add more rows as needed -->
                                    </tbody>
                                </table>
                            </div>
                            <div class="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
                                <div class="text-sm text-gray-600">
                                </div>
                                <div class="flex space-x-2">
                                    <button class="btn btn-secondary" id="rentPaymentPrevious">Previous</button>
                                    <button class="btn btn-secondary" id="rentPaymentNext">Next</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
     `,

    "profit-loss": `
            <div class="fade-in">
                <div class="flex justify-between items-center mb-6">
                    <div>
                        <h1 class="text-2xl font-bold text-gray-800">Profit & Loss Report</h1>
                        <p class="text-gray-600 mt-1">Track investment performance and profitability scores of vehicles</p>
                    </div>
                </div>
                
                <!-- Filters -->
                <div class="card mb-6">
                    <div class="card-body">
                        <div class="flex justify-start items-end gap-4">
                            <div class="w-64">
                                <label class="block text-sm font-medium text-gray-700 mb-1">Rego Number</label>
                                <select class="form-select" id="assignedCar" name="assignedCar">
                                </select>
                            </div>
                            <button class="btn btn-secondary" onclick="profitLossReset()" id="profitLossReset">Reset</button>
                            <button id="profitLossSearch" onclick="profitLossSearch()" class="btn btn-primary">Search</button>
                        </div>
                    </div>
                </div>
                
                <!-- Summary Cards -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div class="card">
                        <div class="card-body text-center">
                            <p class="text-sm text-gray-600 mb-2">Total Investment</p>
                            <p class="text-3xl font-bold text-gray-800" id="totalInvestment"></p>
                        </div>
                    </div>
                    <div class="card">
                        <div class="card-body text-center">
                            <p class="text-sm text-gray-600 mb-2">Total Income</p>
                            <p class="text-3xl font-bold text-gray-800" id="totalIncome"></p>
                        </div>
                    </div>
                    <div class="card bg-gradient-to-r from-green-50 to-green-100 border-green-200">
                        <div class="card-body text-center">
                            <p class="text-sm text-gray-600 mb-2">Net Profit</p>
                            <p class="text-3xl font-bold text-green-600" id="totalProfit"></p>
                        </div>
                    </div>
                </div>
                
                <!-- Profit/Loss Table -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="text-lg font-semibold">Vehicle-wise Performance</h3>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Rego Number</th>
                                    <th>TOTAL INVESTMENT</th>
                                    <th>TOTAL INCOME</th>
                                    <th>NET PROFIT/LOSS</th>
                                    <th>ROI %</th>
                                </tr>
                            </thead>
                            <tbody id="ProfitLossTableBody">
                            </tbody>
                        </table>
                    </div>
                    <div class="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
                    </div>
                </div>
            </div>
    `,

    "driver-maping": `
<div class="fade-in">
        <div class="flex justify-between items-center mb-6">
            <div>
                <h1 class="text-2xl font-bold text-gray-800">Driver</h1>
                <p class="text-gray-600 mt-1">View and manage all driver details and assignments</p>
            </div>
            <button id="addDriverBtn" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors duration-200">
                <span class="text-xl">+</span>
                <span>Add Driver</span>
            </button>
        </div>
        
        <!-- Search Filters -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
            <div class="p-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Search Driver</label>
                        <input type="text" id="driverInputSearch" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Search...">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select id="driverStatus" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                            <option value="">All Statuses</option>
                            <option>Active</option>
                            <option>Inactive</option>
                        </select>
                    </div>
                </div>
                <div class="flex justify-end space-x-3 mt-4">
                    <button class="btn btn-secondary" id="driverReset">Reset</button>
                    <button class="btn btn-secondary" id="driverSearch">Search</button>
                </div>
            </div>
        </div>
        
        <!-- Drivers Table -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200">
            <div class="px-6 py-4 border-b border-gray-200">
                <h3 class="text-lg font-semibold text-gray-800">Registered Drivers</h3>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead class="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">DRIVER NAME</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PHONE</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">LICENSE NO</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">REFERENCE</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STATUS</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ACTIONS</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">REPORT</th>
                        </tr>
                    </thead>
                    <tbody id="driversTableBody" class="bg-white divide-y divide-gray-200">
                    </tbody>
                </table>
            </div>
            <div class="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
                <div class="text-sm text-gray-600">
                </div>
                <div class="flex space-x-2">
                    <button class="btn btn-secondary" id="driverPrevious">Previous</button>
                    <button class="btn btn-secondary" id="driverNext">Next</button>
                </div>
            </div>
        </div>
    </div>

    <!-- Driver Modal -->
    <div id="driverModal" class="fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center z-50 p-4">
        <div class="bg-white rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col modal-content">
            <!-- Modal Header -->
            <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-700">
                <h2 id="driverModalTitle" class="text-xl font-bold text-white">Add Driver</h2>
                <button id="closeDriverModal" class="text-white hover:text-gray-200 transition-colors duration-200">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            </div>
            
            <!-- Modal Body -->
            <div class="flex-1 overflow-y-auto">
                <form id="driverForm" class="p-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <!-- Driver Name -->
                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-2">
                                Driver Name <span class="text-red-500">*</span>
                            </label>
                            <input type="text" id="driverName" name="driverName" required 
                                   class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                                   placeholder="e.g., John Doe">
                        </div>

                        <!-- Phone -->
                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-2">
                                Phone <span class="text-red-500">*</span>
                            </label>
                            <input type="tel" id="phone" name="phone" required 
                                   class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                                   placeholder="e.g., 0595 5939 4349">
                        </div>

                        <!-- License Number -->
                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-2">
                                License Number <span class="text-red-500">*</span>
                            </label>
                            <input type="text" id="licenseNumber" name="licenseNumber" required 
                                   class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                                   placeholder="e.g., LIC-96959">
                        </div>

                        <!-- Reference Name -->
                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-2">
                                Reference Name
                            </label>
                            <input type="text" id="referenceName" name="referenceName" 
                                   class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                                   placeholder="e.g., Mark">
                        </div>    

                        <!-- Status -->
                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-2">
                                Status <span class="text-red-500">*</span>
                            </label>
                            <select id="driverStatusForm" name="driverStatus" required 
                                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white">
                                <option value="">Select Status</option>
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>

                        <!-- Address -->
                        <div class="md:col-span-2">
                            <label class="block text-sm font-semibold text-gray-700 mb-2">
                                Address
                            </label>
                            <textarea id="address" name="address" rows="4" 
                                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none" 
                                      placeholder="Enter driver's complete address..."></textarea>
                        </div>
                    </div>
                </form>
            </div>

            <!-- Modal Footer -->
            <div class="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end space-x-3">
                <button type="button" id="cancelDriverBtn" 
                        class="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all duration-200 shadow-sm">
                    Cancel
                </button>
                <button type="submit" form="driverForm" 
                        class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-md">
                    <span id="submitDriverBtnText">Add Driver</span>
                </button>
            </div>
        </div>
    </div>

    <style>
        @keyframes slideUp {
            from {
                transform: translateY(30px);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }

        #driverModal.flex .modal-content {
            animation: slideUp 0.3s ease-out;
        }

        #driverModal ::-webkit-scrollbar {
            width: 8px;
        }

        #driverModal ::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 10px;
        }

        #driverModal ::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 10px;
        }

        #driverModal ::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
        }
    </style>
    `,

    "rent-overdue": `
        <div class="fade-in">
                <div class="flex justify-between items-center mb-6">
                    <div>
                        <h1 class="text-2xl font-bold text-gray-800">Rent OverDue List</h1>
                        <p class="text-gray-600 mt-1">Track and manage all driver payments and pending amounts</p>
                    </div>
                </div>
                
                <!-- Two-column layout -->
                <div class="grid grid-cols-1">
                    <!-- Right column - Table -->
                    <div class="lg:col-span-2">
                        <div class="card">
                            <div class="card-header">
                                <div class="flex justify-between items-center">
                                    <h3 class="text-lg font-semibold">Payment History</h3>
                                    <div class="flex space-x-2">
                                        <select class="form-select text-sm pr-10" name="driverNameSearch" id="driverNameSearch">
                                        </select>
                                        <input type="date" class="form-input text-sm">
                                        <button class="btn btn-secondary" onclick="rentOverdueReset()" id="rentOverdueReset">Reset</button>
                                        <button id="rentOverdueSearch" onclick="rentOverdueSearch()" class="btn btn-primary">Search</button>
                                    </div>
                                </div>
                            </div>
                            <div class="overflow-x-auto">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th></th>
                                            <th>REGO NUBER</th>
                                            <th>DRIVER NAME</th>
                                            <th>DUE SINCE</th>
                                            <th>OVERDUE AMOUNT</th>
                                            <th>STATUS</th>
                                        </tr>
                                    </thead>
                                    <tbody id="rent-overdue-tbody">
                                        <!-- Add more rows as needed -->
                                    </tbody>
                                </table>
                                <div class="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
                                  <div class="text-sm text-gray-600">
                                  </div>
                                  <div class="flex space-x-2">
                                      <button class="btn btn-secondary" id="rentOverduePrevious">Previous</button>
                                      <button class="btn btn-secondary" id="rentOverdueNext">Next</button>
                                  </div>
                              </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
    `,

    expenses: `
    <div class="fade-in">
    <div class="bg-gray-50 p-8">
    <div class="max-w-7xl mx-auto bg-white rounded-lg shadow-sm p-8">
        <!-- Header -->
        <div class="mb-8">
            <h1 class="text-3xl font-bold text-gray-900 mb-2">Expenses</h1>
            <p class="text-gray-500">Track multiple recurring expenses for all cars</p>
        </div>

        <!-- Filters -->
        <div class="flex items-end gap-4 mb-8 pb-8 border-b">
            <div class="w-72">
                <label class="block text-sm font-medium text-gray-700 mb-2">
                    Rego Number
                </label>
                <select
                    id="filterCarExpenses"
                    name="filterCarExpenses"
                    class="w-full px-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                </select>
            </div>

            <button
                onclick="filterExpenses()"
                class="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
                Search
            </button>

            <button
                onclick="resetExpenses()"
                class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
                Reset
            </button>
        </div>

        <!-- Tabs -->
        <div class="flex gap-8 mb-6 border-b">
            <button onclick="switchExpenseTab('insurance')" id="tab-insurance" class="flex items-center gap-2 px-4 py-3 text-blue-500 border-b-2 border-blue-500 font-medium">
                <i class="fas fa-shield-alt"></i>
                Insurance
            </button>
            <button onclick="switchExpenseTab('permits')" id="tab-permits" class="flex items-center gap-2 px-4 py-3 text-gray-500 hover:text-gray-700">
                <i class="far fa-id-card"></i>
                Permits
            </button>
            <button onclick="switchExpenseTab('maintenance')" id="tab-maintenance" class="flex items-center gap-2 px-4 py-3 text-gray-500 hover:text-gray-700">
                <i class="fas fa-tools"></i>
                Maintenance
            </button>
        </div>

        <!-- Add New Button -->
        <div class="flex justify-end mb-6">
            <button onclick="openExpenseModal()" id="addExpenseButton" class="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2">
                <i class="fas fa-plus"></i>
                <span id="addButtonText">Add New Insurance</span>
            </button>
        </div>

        <!-- Insurance Table -->
        <div id="insurance-table" class="overflow-x-auto mb-8">
            <table class="w-full">
                <thead>
                    <tr class="border-b border-gray-200">
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Rego Number</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Insurance Name</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Policy No</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Start Date</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Expiry Date</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Amount</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Notes</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                    </tr>
                </thead>
                <tbody id="insurance-tbody">
                </tbody>
            </table>
            <div class="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
                <div class="text-sm text-gray-600">
                </div>
                <div class="flex space-x-2">
                    <button class="btn btn-secondary" id="insurancePrevious">Previous</button>
                    <button class="btn btn-secondary" id="insuranceNext">Next</button>
                </div>
            </div>
        </div>

        <!-- Permits Table -->
        <div id="permits-table" class="overflow-x-auto mb-8" style="display: none;">
            <table class="w-full">
                <thead>
                    <tr class="border-b border-gray-200">
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Rego Number</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Start Date</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Expiry Date</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Amount</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Notes</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                    </tr>
                </thead>
                <tbody id="permits-tbody">
                    <!-- Permits data will be populated here -->
                </tbody>
            </table>
            <div class="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
                <div class="text-sm text-gray-600">
                </div>
                <div class="flex space-x-2">
                    <button class="btn btn-secondary" id="permitPrevious">Previous</button>
                    <button class="btn btn-secondary" id="permitNext">Next</button>
                </div>
            </div>
        </div>

        <!-- Maintenance Table -->
        <div id="maintenance-table" class="overflow-x-auto mb-8" style="display: none;">
            <table class="w-full">
                <thead>
                    <tr class="border-b border-gray-200">
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Rego Number</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">DRIVER NAME</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Service Type</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Date</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Amount</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Workshop Name</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Notes</th>
                        <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                    </tr>
                </thead>
                <tbody id="maintenance-tbody">
                    <!-- Maintenance data will be populated here -->
                </tbody>
            </table>
            <div class="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
                <div class="text-sm text-gray-600">
                </div>
                <div class="flex space-x-2">
                    <button class="btn btn-secondary" id="maintenancePrevious">Previous</button>
                    <button class="btn btn-secondary" id="maintenanceNext">Next</button>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Insurance Modal -->
<div id="insuranceModal" class="fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center z-50 p-4">
    <div class="bg-white rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col modal-content">
        <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-700">
            <h2 class="text-xl font-bold text-white">Add New Insurance</h2>
            <button onclick="closeExpenseModal('insuranceModal')" class="text-white hover:text-gray-200 transition-colors duration-200">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </div>

        <div class="flex-1 overflow-y-auto p-6">
            <form id="insuranceForm" onsubmit="saveInsurance(event)">
                <div class="grid grid-cols-2 gap-6 mb-6">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Rego Number <span class="text-red-500">*</span></label>
                        <select id="assignedCar" name="assignedCar" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent insuranceModelAssignedCar">
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Insurance Name <span class="text-red-500">*</span></label>
                        <input type="text" id="insuranceName" name="insuranceName" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-6 mb-6">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Policy No <span class="text-red-500">*</span></label>
                        <input type="text" id="policyNo" name="policyNo" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" readonly/>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Amount <span class="text-red-500">*</span></label>
                        <input type="number" id="amount" name="amount" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-6 mb-6">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Start Date <span class="text-red-500">*</span></label>
                        <input type="date" id="startDate" name="startDate" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Expiry Date <span class="text-red-500">*</span></label>
                        <input type="date" id="expiryDate" name="expiryDate" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                </div>

                <div class="mb-6">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                    <textarea id="notes" name="notes" rows="3" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"></textarea>
                </div>

                <div class="flex justify-end gap-4">
                    <button type="button" onclick="closeExpenseModal('insuranceModal')" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" class="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                        Add Insurance
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- Permits Modal -->
<div id="permitsModal" class="fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center z-50 p-4">
    <div class="bg-white rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col modal-content">
        <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-700">
            <h2 class="text-xl font-bold text-white">Add New Permit</h2>
            <button onclick="closeExpenseModal('permitsModal')" class="text-white hover:text-gray-200 transition-colors duration-200">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </div>

        <div class="flex-1 overflow-y-auto p-6">
            <form id="permitsForm" onsubmit="savePermit(event)">
                <div class="mb-6">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Rego Number <span class="text-red-500">*</span></label>
                    <select id="assignedCarPermit" name="assignedCarPermit" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    </select>
                </div>

                <div class="grid grid-cols-2 gap-6 mb-6">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Start Date <span class="text-red-500">*</span></label>
                        <input type="date" id="startDatePermit" name="startDatePermit" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Expiry Date <span class="text-red-500">*</span></label>
                        <input type="date" id="expiryDatePermit" name="expiryDatePermit" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                </div>

                <div class="mb-6">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Amount <span class="text-red-500">*</span></label>
                    <input type="number" id="amountPermit" name="amountPermit" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                </div>

                <div class="mb-6">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                    <textarea id="notesPermit" name="notesPermit" rows="3" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"></textarea>
                </div>

                <div class="flex justify-end gap-4">
                    <button type="button" onclick="closeExpenseModal('permitsModal')" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" class="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                        Add Permit
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- Maintenance Modal -->
<div id="maintenanceModal" class="fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center z-50 p-4">
    <div class="bg-white rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col modal-content">
        <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-700">
            <h2 class="text-xl font-bold text-white">Add Maintenance Bill</h2>
            <button onclick="closeExpenseModal('maintenanceModal')" class="text-white hover:text-gray-200 transition-colors duration-200">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </div>

        <div class="flex-1 overflow-y-auto p-6">
            <form id="maintenanceForm" onsubmit="saveMaintenance(event)">
                <div class="mb-6">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Rego Number <span class="text-red-500">*</span></label>
                    <select id="assignedCarMaintenance" name="assignedCarMaintenance" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    </select>
                </div>
                <div class="mb-6">
                      <label class="block text-sm font-medium text-gray-700 mb-1">Driver Name</label>
                      <select class="form-select" id="driverName" name="driverName">
                      </select>
                </div>
                <div class="grid grid-cols-2 gap-6 mb-6">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Service Type <span class="text-red-500">*</span></label>
                        <input type="text" id="serviceMaintenance" name="serviceMaintenance" required placeholder="e.g., Oil Change, Tyre, Engine Repair" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Date <span class="text-red-500">*</span></label>
                        <input type="date" id="dateMaintenance" name="dateMaintenance" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-6 mb-6">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Amount <span class="text-red-500">*</span></label>
                        <input type="number" id="amountMaintenance" name="amountMaintenance" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Workshop Name</label>
                        <input type="text" id="workshopMaintenance" name="workshopMaintenance" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                    </div>
                </div>

                <div class="mb-6">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                    <textarea id="notesMaintenance" name="notesMaintenance" rows="3" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"></textarea>
                </div>

                <div class="flex justify-end gap-4">
                    <button type="button" onclick="closeExpenseModal('maintenanceModal')" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" class="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                        Add Maintenance
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

<style>
    @keyframes slideUp {
        from {
            transform: translateY(30px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }

    .modal-content {
        animation: slideUp 0.3s ease-out;
    }

    .modal-content ::-webkit-scrollbar {
        width: 8px;
    }

    .modal-content ::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 10px;
    }

    .modal-content ::-webkit-scrollbar-thumb {
        background: #cbd5e1;
        border-radius: 10px;
    }

    .modal-content ::-webkit-scrollbar-thumb:hover {
        background: #94a3b8;
    }
</style>
</div>
`,
    "car-allocation": `
      <div class="fade-in">
          <div class="flex justify-between items-center mb-6">
              <div>
                  <h1 class="text-2xl font-bold text-gray-800">Car Allocation</h1>
                  <p class="text-gray-600 mt-1">View and manage all Car Allocation details and assignments</p>
              </div>
              <button id="carAllocationBtn" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors duration-200">
                  <span class="text-xl">+</span>
                  <span>Add car Allocation</span>
              </button>
          </div>
          
          <!-- Search Filters -->
        <!-- Search Filters -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
            <div class="p-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Search Driver</label>
                        <select class="form-select text-sm pr-10" name="driverNameSearch" id="driverNameSearch">
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Rego Number</label>
                        <select id="assignedCar" name="assignedCar" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent insuranceModelAssignedCar">
                        </select>
                    </div>
                </div>
                <div class="flex justify-end space-x-3 mt-4">
                    <button class="btn btn-secondary" id="carAllocationReset">Reset</button>
                    <button class="btn btn-secondary" id="carAllocationSearch">Search</button>
                </div>
            </div>
        </div>
          <!-- Car Allocation Table -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200">
              <div class="px-6 py-4 border-b border-gray-200">
                  <h3 class="text-lg font-semibold text-gray-800">Car Allocation</h3>
              </div>
              <div class="overflow-x-auto">
                  <table class="w-full">
                      <thead class="bg-gray-50 border-b border-gray-200">
                          <tr>
                              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">DRIVER NAME</th>
                              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ASSIGNED CAR</th>
                              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STARTING DATE</th>
                              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">END DATE</th>
                              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">WEEKLY RENT</th>
                              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">RENT DAY</th>
                              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STATUS</th>
                          </tr>
                      </thead>
                      <tbody id="carAllocationBody" class="bg-white divide-y divide-gray-200">
                      </tbody>
                  </table>
              </div>
              <div class="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
                  <div class="text-sm text-gray-600">
                  </div>
                  <div class="flex space-x-2">
                      <button class="btn btn-secondary" id="carAllocationPrevious">Previous</button>
                      <button class="btn btn-secondary" id="carAllocationNext">Next</button>
                  </div>
              </div>
          </div>
      </div>

      <!-- Driver Modal -->
      <div id="carAllocationModal" class="fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center z-50 p-4">
          <div class="bg-white rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col modal-content">
              <!-- Modal Header -->
              <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-700">
                  <h2 id="carAllocationModalTitle" class="text-xl font-bold text-white">Add car Allocation</h2>
                  <button id="closeCarAllocationModal" class="text-white hover:text-gray-200 transition-colors duration-200">
                      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                      </svg>
                  </button>
              </div>
              
              <!-- Modal Body -->
              <div class="flex-1 overflow-y-auto">
                  <form id="carAllocationForm" class="p-6" onsubmit="carAllocation(event)">
                      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                              <label class="block text-sm font-medium text-gray-700 mb-1">Driver Name <span class="text-red-500">*</span> </label>
                              <select class="form-select" id="driverName" name="driverName" required>
                              </select>
                          </div>

                          <!-- Assigned Car -->
                          <div>
                              <label class="block text-sm font-semibold text-gray-700 mb-2">
                                  Assigned Car <span class="text-red-500">*</span>
                              </label>
                              <select id="assignedCar" name="assignedCar" required
                                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white">
                              </select>
                          </div>
                          <!-- Start Date -->
                          <div>
                              <label class="block text-sm font-semibold text-gray-700 mb-2">
                                  Start Date <span class="text-red-500">*</span>
                              </label>
                              <input type="date" id="startDate" name="startDate" required 
                                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200">
                          </div>

                          <!-- End Date -->
                          <div>
                              <label class="block text-sm font-semibold text-gray-700 mb-2">
                                  End Date
                              </label>
                              <input type="date" id="endDate" name="endDate" 
                                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200">
                          </div>

                          <!-- Rent Day -->
                          <div>
                              <label class="block text-sm font-semibold text-gray-700 mb-2">
                                  Rent Day <span class="text-red-500">*</span>
                              </label>
                              <select id="rentDay" name="rentDay" required
                                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white">
                                  <option value="">Select Day</option>
                                  <option value="Monday">Monday</option>
                                  <option value="Tuesday">Tuesday</option>
                                  <option value="Wednesday">Wednesday</option>
                                  <option value="Thursday">Thursday</option>
                                  <option value="Friday">Friday</option>
                              </select>
                          </div>

                          <!-- Weekly Rent -->
                          <div>
                              <label class="block text-sm font-semibold text-gray-700 mb-2">
                                  Weekly Rent <span class="text-red-500">*</span>
                              </label>
                              <div class="relative">
                                  <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">$</span>
                                  <input type="number" id="weeklyRent" name="weeklyRent" required 
                                        min="0" step="0.01"
                                        class="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                                        placeholder="323">
                              </div>
                          </div>

                          <!-- Status -->
                          <div>
                              <label class="block text-sm font-semibold text-gray-700 mb-2">
                                  Status <span class="text-red-500">*</span>
                              </label>
                              <select id="driverStatusForm" name="driverStatus" required 
                                      class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white">
                                  <option value="">Select Status</option>
                                  <option value="Active">Active</option>
                                  <option value="Inactive">Inactive</option>
                              </select>
                          </div>

                          <!-- Note -->
                          <div class="md:col-span-2">
                              <label class="block text-sm font-semibold text-gray-700 mb-2">
                                  Note
                              </label>
                              <textarea id="note" name="note" rows="4" 
                                        class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none" 
                                        placeholder="Enter Note..."></textarea>
                          </div>
                      </div>
                  </form>
              </div>

              <!-- Modal Footer -->
              <div class="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end space-x-3">
                  <button type="button" id="cancelcarAllocationBtn" 
                          class="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all duration-200 shadow-sm">
                      Cancel
                  </button>
                  <button type="submit" form="carAllocationForm" 
                          class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-md">
                      <span id="submitcarAllocationBtnText">Add Driver</span>
                  </button>
              </div>
          </div>
      </div>

      <style>
          @keyframes slideUp {
              from {
                  transform: translateY(30px);
                  opacity: 0;
              }
              to {
                  transform: translateY(0);
                  opacity: 1;
              }
          }

          #carAllocationModal.flex .modal-content {
              animation: slideUp 0.3s ease-out;
          }

          #carAllocationModal ::-webkit-scrollbar {
              width: 8px;
          }

          #carAllocationModal ::-webkit-scrollbar-track {
              background: #f1f1f1;
              border-radius: 10px;
          }

          #carAllocationModal ::-webkit-scrollbar-thumb {
              background: #cbd5e1;
              border-radius: 10px;
          }

          #carAllocationModal ::-webkit-scrollbar-thumb:hover {
              background: #94a3b8;
          }
      </style>
    `,
    // Add other page HTMLs similarly for 'driver-car' and 'rent-overdue'
  };

  return (
    pages[pageId] ||
    '<div class="text-center py-12 text-gray-500">Page not found</div>'
  );
}

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.textContent = message;

  toast.style.position = "fixed";
  toast.style.bottom = "20px";
  toast.style.right = "20px";
  toast.style.zIndex = "9999";
  toast.style.padding = "10px 16px";
  toast.style.borderRadius = "8px";
  toast.style.color = "#fff";
  toast.style.fontWeight = "500";
  toast.style.boxShadow = "0 10px 15px rgba(0,0,0,0.2)";
  toast.style.background = type === "success" ? "#16a34a" : "#dc2626";

  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 2500);
}

// Add this to your getPageHTML function under 'expenses' key

// Add this to your initializePageScripts function
function initializePageScripts(pageId) {
  if (pageId === "car-overview") {
    initializeCarOverview();
  }
  if (pageId === "profit-loss") {
    initializeprofitLoss();
  }
  if (pageId === "driver-maping") {
    initializeDriverMapping();
  }
  if (pageId === "expenses") {
    initializeExpenses();
  }
  if (pageId === "Rent-Payments") {
    initializeRentPayments();
  }
  if (pageId === "rent-overdue") {
    initializeRentOverdue();
  }
  if (pageId === "car-allocation") {
    initializeCarAllocation();
  }
  // Add event listeners for form submissions
  const forms = document.querySelectorAll("form");
  forms.forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      console.log("Form submitted:", form.id);
    });
  });
}

// Load cars for dropdown
async function loadCarsDropdown() {
  const cars = await window.electronAPI.callApi({
    method: "GET",
    url: `http://127.0.0.1:7869/api/cars/get-all-Car-numbers`,
  });
  const assignedCarSelect = document.getElementById("assignedCar");
  const filterCarExpenses = document.getElementById("filterCarExpenses");
  const assignedCarPermit = document.getElementById("assignedCarPermit");
  const assignedCarMaintenance = document.getElementById(
    "assignedCarMaintenance",
  );

  if (assignedCarSelect) {
    assignedCarSelect.innerHTML = '<option value="">Select Car</option>';
  }
  if (filterCarExpenses) {
    filterCarExpenses.innerHTML = '<option value="">Select Car</option>';
  }
  if (assignedCarPermit) {
    assignedCarPermit.innerHTML = '<option value="">Select Car</option>';
  }
  if (assignedCarMaintenance) {
    assignedCarMaintenance.innerHTML = '<option value="">Select Car</option>';
  }
  console.log("cars?.data?.data===>", cars?.data?.data);

  localStorage.setItem("loadCars", JSON.stringify(cars?.data?.data));

  if (cars?.data?.data) {
    cars?.data?.data?.forEach((car) => {
      const option = document.createElement("option");
      option.value = car._id;
      option.textContent = car.carName;

      if (assignedCarSelect) {
        assignedCarSelect.appendChild(option);
      }
      if (filterCarExpenses) {
        const option2 = option.cloneNode(true);
        filterCarExpenses.appendChild(option2);
      }
      if (assignedCarPermit) {
        const option3 = option.cloneNode(true);
        assignedCarPermit.appendChild(option3);
      }
      if (assignedCarMaintenance) {
        const option4 = option.cloneNode(true);
        assignedCarMaintenance.appendChild(option4);
      }
    });
  }
}
// Load cars for dropdown
async function loadDriverDropdown() {
  try {
    const drivers = await window.electronAPI.callApi({
      method: "GET",
      url: `http://127.0.0.1:7869/api/drivers/get-all-Driver-name`,
    });

    console.log("API Response:", drivers);

    const assignedDriverSelect = document.getElementById("driverName");
    const assignedDriverSearchSelect =
      document.getElementById("driverNameSearch");

    // Clear dropdowns
    if (assignedDriverSearchSelect) {
      assignedDriverSearchSelect.innerHTML =
        '<option value="">Select Driver</option>';
    }
    if (assignedDriverSelect) {
      assignedDriverSelect.innerHTML =
        '<option value="">Select Driver</option>';
    }

    // Check response structure
    if (drivers?.success && drivers?.data?.data?.length > 0) {
      console.log("Drivers found:", drivers.data.data);

      drivers.data.data.forEach((driver) => {
        const option = document.createElement("option");
        option.value = driver._id;
        option.textContent = driver.driverName;

        // Clone the option for the second dropdown

        if (assignedDriverSelect) {
          assignedDriverSelect.appendChild(option);
        }
        if (assignedDriverSearchSelect) {
          const option2 = option.cloneNode(true);
          assignedDriverSearchSelect.appendChild(option2);
        }
      });
    } else {
      console.log("No drivers found or empty response");
    }
  } catch (error) {
    console.error("Error loading drivers:", error);
  }
}

// Car Overview
async function getCarOverviewDetails(fullQueryString = null) {
  const carPrevious = document.getElementById("carPrevious");
  const carNext = document.getElementById("carNext");

  const response = await window.electronAPI.callApi({
    method: "GET",
    url: `http://127.0.0.1:7869/api/cars${
      fullQueryString ? fullQueryString : ""
    }`,
  });

  const tbody = document.querySelector("#carsTableBody");
  tbody.innerHTML = "";
  const carData = response?.data;
  localStorage.setItem("cars", JSON.stringify(carData));

  carData?.data?.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
            <td>${item?.regoNumber || "-"}</td>
            <td>${item?.regoExpiryDate ? formatDate(item?.regoExpiryDate) : "-"}</td>
            <td>${item?.insurancePolicyNumber || "-"}</td>
            <td>${item?.model}</td>
            <td>${item?.brand}</td>
            <td>${item?.year}</td>
            <td>$${item?.purchasePrice}</td>
            <td>${item?.status}</td>
            <td>${formatDate(item?.purchaseDate)}</td>
            <td>${item?.insuranceData?.insuranceName || "-"}</td>
            <td>${
              item?.insuranceData?.startDate
                ? formatDate(item?.insuranceData?.startDate)
                : "-"
            }</td>
            <td>${
              item?.insuranceData?.expiryDate
                ? formatDate(item?.insuranceData?.expiryDate)
                : "-"
            }</td>
            <td>${
              item?.totalInsuranceAmount
                ? `$${item?.totalInsuranceAmount}`
                : "-"
            }</td>
            <td>${
              item?.insuranceData?.startDate
                ? formatDate(item?.permitData?.startDate)
                : "-"
            }</td>
            <td>${
              item?.permitData?.expiryDate
                ? formatDate(item?.permitData?.expiryDate)
                : "-"
            }</td>
            <td>${
              item?.totalPermitAmount ? `$${item?.totalPermitAmount}` : "-"
            }</td>
            <td>${
              item?.totalMaintenanceAmount
                ? `$${item?.totalMaintenanceAmount}`
                : "-"
            }</td>
            <td>
                <button class="edit-car-btn text-blue-600 hover:text-blue-800 font-medium" data-car-id="${
                  item?._id
                }">Edit</button>
            </td>
        `;
    tbody.appendChild(tr);
  });
  if (carData?.currentPage === 1) {
    carPrevious.disabled = true;
  } else {
    carPrevious.disabled = false;
  }
  if (carData?.currentPage === carData?.totalPages) {
    carNext.disabled = true;
  } else {
    carNext.disabled = false;
  }
}

async function initializeCarOverview() {
  await loadCarsDropdown();
  await getCarOverviewDetails();
  const modal = document.getElementById("carModal");
  const addCarBtn = document.getElementById("addCarBtn");
  const closeModal = document.getElementById("closeModal");
  const cancelBtn = document.getElementById("cancelBtn");
  const carForm = document.getElementById("carForm");
  const modalTitle = document.getElementById("modalTitle");
  const submitBtnText = document.getElementById("submitBtnText");
  const searchBtnText = document.getElementById("carSearch");
  const carResetText = document.getElementById("carReset");
  const carPrevious = document.getElementById("carPrevious");
  const carNext = document.getElementById("carNext");
  if (!modal || !addCarBtn) return; // Safety check

  let currentCarId = null;

  carPrevious.addEventListener("click", async () => {
    const cars = JSON.parse(localStorage.getItem("cars") || "[]");
    await getCarOverviewDetails(`?page=${cars?.currentPage - 1}`);
  });

  carNext.addEventListener("click", async () => {
    const cars = JSON.parse(localStorage.getItem("cars") || "[]");
    await getCarOverviewDetails(`?page=${cars?.currentPage + 1}`);
  });

  // Open modal for adding new car
  addCarBtn.addEventListener("click", () => {
    isEditMode = false;
    currentCarId = null;
    modalTitle.textContent = "Add New Car";
    submitBtnText.textContent = "Add Car";
    carForm.reset();
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";
  });

  // Close modal
  const closeModalHandler = () => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    carForm.reset();
    document.body.style.overflow = "";
  };

  // search value for car
  searchBtnText.addEventListener("click", async () => {
    const assignedCar = document.getElementById("assignedCar")?.value;
    console.log("assignedCar====>", assignedCar);

    const status = document.getElementById("carStatus")?.value;
    const brand = document.getElementById("caBrand")?.value;

    const params = new URLSearchParams();

    if (assignedCar) params.append("assignedCar", assignedCar);
    if (status) params.append("status", status);
    if (brand) params.append("brand", brand);

    const queryString = params.toString();
    // Result will be like: "search=toyota&status=active&brand=honda"

    // If you need it with a '?' prefix for a URL:
    const fullQueryString = queryString ? `?${queryString}` : "";

    await getCarOverviewDetails(fullQueryString);
  });

  //reset the search value
  carResetText.addEventListener("click", async () => {
    ["assignedCar", "carStatus", "caBrand"].forEach((id) => {
      const element = document.getElementById(id);
      if (element) element.value = "";
    });
    await getCarOverviewDetails();
  });

  closeModal.addEventListener("click", closeModalHandler);
  cancelBtn.addEventListener("click", closeModalHandler);

  // Close modal when clicking outside
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModalHandler();
    }
  });

  // Close modal with Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.classList.contains("hidden")) {
      closeModalHandler();
    }
  });

  // Handle edit buttons
  document.addEventListener("click", async (e) => {
    if (e.target.classList.contains("edit-car-btn")) {
      isEditMode = true;
      currentCarId = e.target.dataset.carId;
      modalTitle.textContent = "Edit Car";
      submitBtnText.textContent = "Update Car";

      // Load car data from localStorage
      const response = await window.electronAPI.callApi({
        method: "GET",
        url: `http://127.0.0.1:7869/api/cars/${currentCarId}`,
      });

      const car = response?.data?.data;

      if (car) {
        document.getElementById("regoNumber").value = car?.regoNumber || "";
        document.getElementById("regoExpiryDate").value =
          formatDateForInput(car?.regoExpiryDate) || "";
        document.getElementById("insurancePolicyNumber").value =
          car?.insurancePolicyNumber || "";
        document.getElementById("model").value = car?.model || "";
        document.getElementById("brand").value = car?.brand || "";
        document.getElementById("year").value = car?.year || "";
        document.getElementById("purchasePrice").value =
          car?.purchasePrice || "";
        document.getElementById("purchaseDate").value =
          formatDateForInput(car?.purchaseDate) || "";
        document.getElementById("sellerName").value = car?.sellerName || "";
        document.getElementById("status").value = car?.status || "";
        document.getElementById("notes").value = car?.notes || "";
      }

      modal.classList.remove("hidden");
      modal.classList.add("flex");
      document.body.style.overflow = "hidden";
    }
  });

  // Handle form submission
  carForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    // if(isEditMode) return
    const formData = {
      regoNumber: document.getElementById("regoNumber").value,
      insurancePolicyNumber: document.getElementById("insurancePolicyNumber")
        .value,
      regoExpiryDate: document.getElementById("regoExpiryDate").value,
      model: document.getElementById("model").value,
      brand: document.getElementById("brand").value,
      year: document.getElementById("year").value,
      purchasePrice: document.getElementById("purchasePrice").value,
      purchaseDate: document.getElementById("purchaseDate").value,
      sellerName: document.getElementById("sellerName").value,
      status: document.getElementById("status").value,
      notes: document.getElementById("notes").value,
    };

    try {
      let response = null;
      if (isEditMode) {
        response = await window.electronAPI.callApi({
          method: "PUT",
          url: `http://127.0.0.1:7869/api/cars/${currentCarId}`,
          data: formData,
        });
      } else {
        response = await window.electronAPI.callApi({
          method: "POST",
          url: `http://127.0.0.1:7869/api/cars`,
          data: formData,
        });
      }
      if (response.success) {
        showToast(
          isEditMode ? "Car updated successfully!" : "Car Added successfully!",
        );
        await getCarOverviewDetails();
        closeModalHandler();
      } else {
        showToast(
          response?.data?.error || response?.data?.message || response?.message,
        );
      }
    } catch (error) {
      showToast(error.message);
    }
  });
}

// Driver Overview
async function getDriverOverviewDetails(fullQueryString = null) {
  const driverPrevious = document.getElementById("driverPrevious");
  const driverNext = document.getElementById("driverNext");

  const response = await window.electronAPI.callApi({
    method: "GET",
    url: `http://127.0.0.1:7869/api/drivers${
      fullQueryString ? fullQueryString : ""
    }`,
  });

  const tbody = document.querySelector("#driversTableBody");
  tbody.innerHTML = "";
  const driver = response?.data;
  localStorage.setItem("drivers", JSON.stringify(driver));

  driver?.data?.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap font-semibold text-gray-900">${
              item?.driverName
            }</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">${
              item?.phone
            }</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">${
              item?.licenseNo
            }</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">${
              item?.reference
            }</td>
            <td class="px-6 py-4 whitespace-nowrap">
            <span class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">${
              item?.status
            }</span>
            </td>
            <td class="px-9 py-4 whitespace-nowrap">
                <button class="edit-driver-btn text-blue-600 hover:text-blue-800 font-medium" data-driver-id="${
                  item?._id
                }">Edit</button>
            </td>
            <td class="px-9 py-4 whitespace-nowrap">
                <button class="text-blue-600 hover:text-blue-800 font-medium" data-driver-id="${
                  item?._id
                }" onclick="downloadReport(event , '${item?._id}')">Download</button>
            </td>
        `;
    tbody.appendChild(tr);
  });
  if (driver?.currentPage === 1) {
    driverPrevious.disabled = true;
  } else {
    driverPrevious.disabled = false;
  }
  if (driver?.currentPage === driver?.totalPages) {
    driverNext.disabled = true;
  } else {
    driverNext.disabled = false;
  }
}

async function initializeDriverMapping() {
  await getDriverOverviewDetails();
  const modal = document.getElementById("driverModal");
  const addDriverBtn = document.getElementById("addDriverBtn");
  const closeModal = document.getElementById("closeDriverModal");
  const cancelBtn = document.getElementById("cancelDriverBtn");
  const driverForm = document.getElementById("driverForm");
  const modalTitle = document.getElementById("driverModalTitle");
  const submitBtnText = document.getElementById("submitDriverBtnText");
  const driverPrevious = document.getElementById("driverPrevious");
  const driverNext = document.getElementById("driverNext");
  const searchBtnText = document.getElementById("driverSearch");
  const driverResetText = document.getElementById("driverReset");

  if (!modal || !addDriverBtn) return;

  let isEditMode = false;
  let currentDriverId = null;

  driverPrevious.addEventListener("click", async () => {
    const drivers = JSON.parse(localStorage.getItem("drivers") || "[]");
    await getDriverOverviewDetails(`?page=${drivers?.currentPage - 1}`);
  });

  driverNext.addEventListener("click", async () => {
    const drivers = JSON.parse(localStorage.getItem("drivers") || "[]");
    await getDriverOverviewDetails(`?page=${drivers?.currentPage + 1}`);
  });

  searchBtnText.addEventListener("click", async () => {
    const search = document.getElementById("driverInputSearch")?.value;
    const status = document.getElementById("driverStatus")?.value;

    const params = new URLSearchParams();

    if (search) params.append("search", search);
    if (status) params.append("status", status);

    const queryString = params.toString();
    // Result will be like: "search=toyota&status=active&brand=honda"

    // If you need it with a '?' prefix for a URL:
    const fullQueryString = queryString ? `?${queryString}` : "";

    await getDriverOverviewDetails(fullQueryString);
  });
  //reset the search value
  driverResetText.addEventListener("click", async () => {
    ["driverInputSearch", "driverStatus"].forEach((id) => {
      const element = document.getElementById(id);
      if (element) element.value = "";
    });
    await getDriverOverviewDetails();
  });

  // Open modal for adding new driver
  addDriverBtn.addEventListener("click", async () => {
    isEditMode = false;
    currentDriverId = null;
    modalTitle.textContent = "Add Driver";
    submitBtnText.textContent = "Add Driver";
    driverForm.reset();
    await loadCarsDropdown();
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";
  });

  // Close modal
  const closeModalHandler = () => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    driverForm.reset();
    document.body.style.overflow = "";
  };

  closeModal.addEventListener("click", closeModalHandler);
  cancelBtn.addEventListener("click", closeModalHandler);

  // Close modal when clicking outside
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModalHandler();
    }
  });

  // Close modal with Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.classList.contains("hidden")) {
      closeModalHandler();
    }
  });

  // Handle edit buttons
  document.addEventListener("click", async (e) => {
    if (e.target.classList.contains("edit-driver-btn")) {
      isEditMode = true;
      currentDriverId = e.target.dataset.driverId;
      modalTitle.textContent = "Edit Driver";
      submitBtnText.textContent = "Update Driver";

      await loadCarsDropdown();

      // Load driver data from localStorage
      const response = await window.electronAPI.callApi({
        method: "GET",
        url: `http://127.0.0.1:7869/api/drivers/${currentDriverId}`,
      });
      const driver = response?.data?.data;

      if (driver) {
        document.getElementById("driverName").value = driver?.driverName || "";
        document.getElementById("phone").value = driver?.phone || "";
        document.getElementById("licenseNumber").value =
          driver?.licenseNo || "";
        document.getElementById("referenceName").value =
          driver?.reference || "";
        document.getElementById("driverStatusForm").value =
          driver?.status || "";
        document.getElementById("address").value = driver?.address || "";
      }

      modal.classList.remove("hidden");
      modal.classList.add("flex");
      document.body.style.overflow = "hidden";
    }
  });

  // Handle form submission
  driverForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = {
      driverName: document.getElementById("driverName").value,
      phone: document.getElementById("phone").value,
      licenseNo: document.getElementById("licenseNumber").value,
      reference: document.getElementById("referenceName").value,
      status: document.getElementById("driverStatusForm").value,
      address: document.getElementById("address").value,
    };

    try {
      let response = null;
      if (isEditMode) {
        response = await window.electronAPI.callApi({
          method: "PUT",
          url: `http://127.0.0.1:7869/api/drivers/${currentDriverId}`,
          data: formData,
        });
      } else {
        response = await window.electronAPI.callApi({
          method: "POST",
          url: `http://127.0.0.1:7869/api/drivers`,
          data: formData,
        });
      }
      if (response.success) {
        showToast(
          isEditMode
            ? "Driver updated successfully!"
            : "Driver Added successfully!",
        );
        await getDriverOverviewDetails();
        closeModalHandler();
        // await getCarOverviewDetails();
      } else {
        showToast(
          response?.data?.error || response?.data?.message || response?.message,
        );
      }
    } catch (error) {
      showToast(error.message);
    }
  });
}

async function downloadReport(e, id) {
  e.preventDefault();
  console.log("id=====>", id);
  
  try {
    const result = await window.electronAPI.callApi({
      method: "GET",
      url: `http://127.0.0.1:7869/api/driver-report/${id}`,
    });

    console.log("result=====>", result);
    
    if (result.success && result.isFileDownload) {
      // Show success message
      alert(`Report saved successfully at: ${result.filePath}`);
    } else if (!result.success && result.isFileDownload) {
      alert(result.message || 'Download canceled');
    } else if (!result.success) {
      alert('Failed to download report: ' + (result.message || 'Unknown error'));
    }
  } catch (error) {
    console.error('Error downloading report:', error);
    alert('Failed to download report');
  }
}

// Driver Overview
async function getRentPaymentDetails(fullQueryString = null) {
  const rentPaymentPrevious = document.getElementById("rentPaymentPrevious");
  const rentPaymentNext = document.getElementById("rentPaymentNext");

  const response = await window.electronAPI.callApi({
    method: "GET",
    url: `http://127.0.0.1:7869/api/payment${
      fullQueryString ? fullQueryString : ""
    }`,
  });

  const tbody = document.querySelector("#rentPaymentTableBody");
  tbody.innerHTML = "";
  const payments = response?.data;
  localStorage.setItem("payments", JSON.stringify(payments));

  payments?.data?.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap font-semibold text-gray-900">${
              item?.assignedCar?.regoNumber
            }</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">${
              item?.assignedDriver?.driverName
            }</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">${formatDate(
              item?.date,
            )}</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">$${
              item?.amountReceived
            }</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">${
              item?.paymentMode
            }</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">${
              item?.remarks
            }</td>
            <td>
                <button class="edit-payment-btn text-blue-600 hover:text-blue-800 font-medium" data-payment-id="${
                  item?._id
                }">Edit</button>
                /
                <button class="delete-payment-btn text-red-600 hover:text-red-800 font-medium" data-payment-id="${
                  item?._id
                }">delete</button>
            </td>
        `;
    tbody.appendChild(tr);
  });
  if (payments?.currentPage === 1) {
    rentPaymentPrevious.disabled = true;
  } else {
    rentPaymentPrevious.disabled = false;
  }
  if (payments?.currentPage === payments?.totalPages) {
    rentPaymentNext.disabled = true;
  } else {
    rentPaymentNext.disabled = false;
  }
}

//Rent-Payments
async function initializeRentPayments() {
  await loadCarsDropdown();
  await loadDriverDropdown();
  await getRentPaymentDetails();

  const paymentForm = document.getElementById("payment-form");
  const rentPaymentPrevious = document.getElementById("rentPaymentPrevious");
  const rentPaymentNext = document.getElementById("rentPaymentNext");
  const searchBtnText = document.getElementById("rentPaymentSearch");
  const resetText = document.getElementById("rentPaymentReset");

  let isEditMode = false;
  let paymentId = null;

  rentPaymentPrevious.addEventListener("click", async () => {
    const drivers = JSON.parse(localStorage.getItem("payments") || "[]");
    await getRentPaymentDetails(`?page=${drivers?.currentPage - 1}`);
  });

  rentPaymentNext.addEventListener("click", async () => {
    const drivers = JSON.parse(localStorage.getItem("payments") || "[]");
    await getRentPaymentDetails(`?page=${drivers?.currentPage + 1}`);
  });

  // search value for car
  searchBtnText.addEventListener("click", async () => {
    const driverName = document.getElementById("driverNameSearch")?.value;
    const date = document.getElementById("rentPaymentDate")?.value;

    const params = new URLSearchParams();

    if (driverName) params.append("driverId", driverName);
    if (date) params.append("endDate", date);

    const queryString = params.toString();
    // Result will be like: "search=toyota&status=active&brand=honda"

    // If you need it with a '?' prefix for a URL:
    const fullQueryString = queryString ? `?${queryString}` : "";

    await getRentPaymentDetails(fullQueryString);
  });

  //reset the search value
  resetText.addEventListener("click", async () => {
    ["driverNameSearch", "rentPaymentDate"].forEach((id) => {
      const element = document.getElementById(id);
      if (element) element.value = "";
    });
    await getRentPaymentDetails();
  });

  // Handle edit buttons
  document.addEventListener("click", async (e) => {
    if (e.target.classList.contains("edit-payment-btn")) {
      isEditMode = true;
      paymentId = e.target.dataset.paymentId;

      // Load driver data from localStorage
      const response = await window.electronAPI.callApi({
        method: "GET",
        url: `http://127.0.0.1:7869/api/payment/${paymentId}`,
      });
      const payment = response?.data?.data;

      if (payment) {
        document.getElementById("assignedCar").value =
          payment?.assignedCar || "";
        document.getElementById("driverName").value =
          payment?.assignedDriver || "";
        document.getElementById("date").value =
          formatDateForInput(payment?.date) || "";
        document.getElementById("amountReceived").value =
          payment?.amountReceived || "";
        document.getElementById("remarks").value = payment?.remarks || "";
        // Set payment mode from payment data
        const paymentModeValue = payment.paymentMode || "Cash"; // Default to Cash if undefined

        // Method 1: Direct selection
        document.querySelector(
          `input[name="paymentMode"][value="${paymentModeValue}"]`,
        ).checked = true;

        // Method 2: Safer with null check
        const radioToSelect = document.querySelector(
          `input[name="paymentMode"][value="${paymentModeValue}"]`,
        );
        if (radioToSelect) {
          radioToSelect.checked = true;
        }
      }
    }
  });

  // Handle delete buttons
  document.addEventListener("click", async (e) => {
    if (e.target.classList.contains("delete-payment-btn")) {
      const paymentId = e.target.dataset.paymentId;

      // Show confirmation dialog
      const isConfirmed = confirm(
        "Are you sure you want to delete this payment record?",
      );

      // If user clicks "Cancel", exit the function
      if (!isConfirmed) {
        return;
      }

      try {
        // Load driver data from localStorage
        const response = await window.electronAPI.callApi({
          method: "DELETE",
          url: `http://127.0.0.1:7869/api/payment/${paymentId}`,
        });
        const payment = response?.data?.data;

        if (response.success) {
          await getRentPaymentDetails();
          showToast("Payment Deleted successfully!");
        } else {
          showToast(
            response?.data?.error ||
              response?.data?.message ||
              response?.message,
          );
        }
      } catch (error) {
        console.error("Error deleting payment:", error);
        showToast("An error occurred while deleting the payment.");
      }
    }
  });

  // Handle form submission
  paymentForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = {
      assignedCar: document.getElementById("assignedCar").value,
      assignedDriver: document.getElementById("driverName").value,
      date: document.getElementById("date").value,
      amountReceived: document.getElementById("amountReceived").value,
      remarks: document.getElementById("remarks").value,
      paymentMode:
        document.querySelector('input[name="paymentMode"]:checked')?.value ||
        "Cash",
    };

    try {
      let response = null;
      if (isEditMode) {
        response = await window.electronAPI.callApi({
          method: "PUT",
          url: `http://127.0.0.1:7869/api/payment/${paymentId}`,
          data: formData,
        });
      } else {
        response = await window.electronAPI.callApi({
          method: "POST",
          url: `http://127.0.0.1:7869/api/payment`,
          data: formData,
        });
      }
      if (response.success) {
        paymentForm.reset();
        await getRentPaymentDetails();
        showToast(
          isEditMode
            ? "Payment updated successfully!"
            : "Payment Added successfully!",
        );
      } else {
        showToast(
          response?.data?.error || response?.data?.message || response?.message,
        );
      }
    } catch (error) {
      showToast(error.message);
    }
  });
}

const getOverdueIndicator = (weeksOverdue) => {
  if (weeksOverdue <= 0) {
    return 'green';
  }

  if (weeksOverdue === 1 || weeksOverdue === 2) {
    return 'yellow';
  }

  return 'red';
};

async function getRentOverdueDetails(fullQueryString = null) {
  const response = await window.electronAPI.callApi({
    method: "GET",
    url: `http://127.0.0.1:7869/api/overDue/overdue-list${
      fullQueryString ? fullQueryString : ""
    }`,
  });

  const tbody = document.querySelector("#rent-overdue-tbody");
  const rentOverduePrevious = document.getElementById("rentOverduePrevious");
  const rentOverdueNext = document.getElementById("rentOverdueNext");
  tbody.innerHTML = "";
  const overdue = response?.data;
  console.log("overdue=====>",overdue);
  
  localStorage.setItem("overdue", JSON.stringify(overdue));

  overdue?.data?.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
            <td style="text-align: center; vertical-align: middle;">
              <span
                style="
                  display: inline-block;
                  width: 10px;
                  height: 10px;
                  border-radius: 50%;
                  background-color: ${getOverdueIndicator(item?.weeksOverdue)};
                "
              ></span>
            </td>
            <td>${item?.registrationNumber}</td>
            <td>${item?.driverName}</td
            <td>${formatDate(item?.dueSince)}</td>
            <td>$${item?.overDueAmount}</td>
            <td>${item?.status}</td>`;
    tbody.appendChild(tr);
  });

  if (overdue?.currentPage === 1) {
    rentOverduePrevious.disabled = true;
  } else {
    rentOverduePrevious.disabled = false;
  }
  if (overdue?.currentPage === overdue?.totalPages) {
    rentOverdueNext.disabled = true;
  } else {
    rentOverdueNext.disabled = false;
  }
}

async function initializeRentOverdue() {
  await loadDriverDropdown();
  await getRentOverdueDetails();

  const rentOverduePrevious = document.getElementById("rentOverduePrevious");
  const rentOverdueNext = document.getElementById("rentOverdueNext");

  rentOverduePrevious.addEventListener("click", async () => {
    const insurances = JSON.parse(localStorage.getItem("overdue") || "[]");
    await getRentOverdueDetails(`?page=${insurances?.currentPage - 1}`);
  });

  rentOverdueNext.addEventListener("click", async () => {
    const insurances = JSON.parse(localStorage.getItem("overdue") || "[]");
    await getRentOverdueDetails(`?page=${insurances?.currentPage + 1}`);
  });
}

async function getCarAllocationDetails(fullQueryString = null) {
  const response = await window.electronAPI.callApi({
    method: "GET",
    url: `http://127.0.0.1:7869/api/car-allocation${
      fullQueryString ? fullQueryString : ""
    }`,
  });

  console.log("response=====>", response);

  const tbody = document.querySelector("#carAllocationBody");
  const carAllocationPrevious = document.getElementById("carAllocationPrevious");
  const carAllocationNext = document.getElementById("carAllocationNext");
  tbody.innerHTML = "";
  const carAllocation = response?.data;
  localStorage.setItem("carAllocation", JSON.stringify(carAllocation));

  carAllocation?.data?.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">${item?.assignedDriver?.driverName}</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">${item?.assignedCar?.regoNumber}</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">${formatDate(item?.startDate)}</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">${formatDate(item?.endDate)}</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">$${item?.weeklyRent}</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">${item?.rentDay}</td>
            <td class="px-6 py-4 whitespace-nowrap text-gray-700">${item?.status}</td>
            `;
    tbody.appendChild(tr);
  });

  if (carAllocation?.currentPage === 1) {
    carAllocationPrevious.disabled = true;
  } else {
    carAllocationPrevious.disabled = false;
  }
  if (carAllocation?.currentPage === carAllocation?.totalPages) {
    carAllocationNext.disabled = true;
  } else {
    carAllocationNext.disabled = false;
  }
}

async function initializeCarAllocation() {
  await getCarAllocationDetails();
  await loadCarsDropdown()
  await loadDriverDropdown()
  const modal = document.getElementById("carAllocationModal");
  const addDriverBtn = document.getElementById("carAllocationBtn");
  const closeModal = document.getElementById("closeCarAllocationModal");
  const cancelBtn = document.getElementById("cancelcarAllocationBtn");
  const driverForm = document.getElementById("carAllocationForm");
  const modalTitle = document.getElementById("carAllocationModalTitle");
  const submitBtnText = document.getElementById("submitcarAllocationBtnText");
  const carAllocationReset = document.getElementById("carAllocationReset");
  const carAllocationSearch = document.getElementById("carAllocationSearch");

  if (!modal || !addDriverBtn) return;


    // search value for car
  carAllocationSearch.addEventListener("click", async () => {
    const assignedCar = document.getElementById("assignedCar")?.value;
    const driverNameSearch = document.getElementById("driverNameSearch")?.value;
    console.log("assignedCar====>", assignedCar);
    console.log("driverNameSearch=====>",driverNameSearch);
    
    const params = new URLSearchParams();

    if (assignedCar) params.append("carId", assignedCar);
    if (driverNameSearch) params.append("driverId", driverNameSearch);

    const queryString = params.toString();
    // Result will be like: "search=toyota&status=active&brand=honda"

    // If you need it with a '?' prefix for a URL:
    const fullQueryString = queryString ? `?${queryString}` : "";

    await getCarAllocationDetails(fullQueryString);
  });

    //reset the search value
  carAllocationReset.addEventListener("click", async () => {
    ["assignedCar", "driverNameSearch"].forEach((id) => {
      const element = document.getElementById(id);
      if (element) element.value = "";
    });
    await getCarAllocationDetails();
  });

  const carAllocationPrevious = document.getElementById("carAllocationPrevious");
  const carAllocationNext = document.getElementById("carAllocationNext");

  carAllocationPrevious.addEventListener("click", async () => {
    const carAllocation = JSON.parse(localStorage.getItem("carAllocation") || "[]");
    await getCarAllocationDetails(`?page=${carAllocation?.currentPage - 1}`);
  });

  carAllocationNext.addEventListener("click", async () => {
    const carAllocation = JSON.parse(localStorage.getItem("carAllocation") || "[]");
    await getCarAllocationDetails(`?page=${carAllocation?.currentPage + 1}`);
  });
  // Open modal for adding new driver
  addDriverBtn.addEventListener("click", async () => {
    isEditMode = false;
    currentDriverId = null;
    modalTitle.textContent = "Add Car Allocation";
    submitBtnText.textContent = "Add Car Allocation";
    driverForm.reset();
    await loadCarsDropdown();
    await loadDriverDropdown();
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";
  });

  // Close modal
  const closeModalHandler = () => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    driverForm.reset();
    document.body.style.overflow = "";
  };

  closeModal.addEventListener("click", closeModalHandler);
  cancelBtn.addEventListener("click", closeModalHandler);

  // Close modal when clicking outside
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModalHandler();
    }
  });

  // Close modal with Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.classList.contains("hidden")) {
      closeModalHandler();
    }
  });
}

async function carAllocation(e) {
  // Close modal
  const carAllocationCarAllocation = () => {
    const carAllocationCarAllocation =
      document.getElementById("carAllocationForm");
    const modal = document.getElementById("carAllocationModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    carAllocationCarAllocation.reset();
    document.body.style.overflow = "";
  };

  e.preventDefault();

  const formData = {
    assignedCar: document.getElementById("assignedCar").value,
    assignedDriver: document.getElementById("driverName").value,
    startDate: document.getElementById("startDate").value,
    endDate: document.getElementById("endDate").value,
    weeklyRent: document.getElementById("weeklyRent").value,
    rentDay: document.getElementById("rentDay").value,
    status: document.getElementById("driverStatusForm").value,
    notes: document.getElementById("note").value,
  };

  console.log("formData====>", formData);
  try {
    const response = await window.electronAPI.callApi({
      method: "POST",
      url: `http://127.0.0.1:7869/api/car-allocation`,
      data: formData,
    });

    if (response.success) {
      await getCarAllocationDetails();
      carAllocationCarAllocation();
      showToast("Car Allocation Added successfully!");
    } else {
      showToast(
        response?.data?.error || response?.data?.message || response?.message,
      );
    }
  } catch (error) {
    showToast(error.message);
  }
}

async function rentOverdueSearch() {
  const search = document.getElementById("driverNameSearch")?.value;
  const params = new URLSearchParams();
  if (search) params.append("driverId", search);
  const queryString = params.toString();
  const fullQueryString = queryString ? `?${queryString}` : "";
  await getRentOverdueDetails(fullQueryString);
}

async function rentOverdueReset() {
  ["driverNameSearch"].forEach((id) => {
    const element = document.getElementById(id);
    if (element) element.value = "";
  });
  await getRentOverdueDetails();
}

let insuranceId = null;
let permitId = null;
let maintenanceId = null;

// Add these functions for expenses management
async function initializeExpenses() {
  // Load cars dropdown for all expense modals
  await loadCarsDropdown();
  await loadDriverDropdown();
  // Initialize with insurance data
  await renderInsuranceTable();
  await renderPermitsTable();
  await renderMaintenanceTable();

  //insurance
  const insurancePrevious = document.getElementById("insurancePrevious");
  const insuranceNext = document.getElementById("insuranceNext");

  //permit
  const permitPrevious = document.getElementById("permitPrevious");
  const permitNext = document.getElementById("permitNext");

  //maintenance
  const maintenancePrevious = document.getElementById("maintenancePrevious");
  const maintenanceNext = document.getElementById("maintenanceNext");

  insurancePrevious.addEventListener("click", async () => {
    const insurances = JSON.parse(localStorage.getItem("insurances") || "[]");
    await renderInsuranceTable(`?page=${insurances?.currentPage - 1}`);
  });

  insuranceNext.addEventListener("click", async () => {
    const insurances = JSON.parse(localStorage.getItem("insurances") || "[]");
    await renderInsuranceTable(`?page=${insurances?.currentPage + 1}`);
  });

  permitPrevious.addEventListener("click", async () => {
    const insurances = JSON.parse(localStorage.getItem("permits") || "[]");
    await renderPermitsTable(`?page=${insurances?.currentPage - 1}`);
  });

  permitNext.addEventListener("click", async () => {
    const insurances = JSON.parse(localStorage.getItem("permits") || "[]");
    await renderPermitsTable(`?page=${insurances?.currentPage + 1}`);
  });

  maintenancePrevious.addEventListener("click", async () => {
    const insurances = JSON.parse(localStorage.getItem("maintenances") || "[]");
    await renderMaintenanceTable(`?page=${insurances?.currentPage - 1}`);
  });

  maintenanceNext.addEventListener("click", async () => {
    const insurances = JSON.parse(localStorage.getItem("maintenances") || "[]");
    await renderMaintenanceTable(`?page=${insurances?.currentPage + 1}`);
  });
}

let currentExpenseTab = "insurance";

async function switchExpenseTab(tab) {
  currentExpenseTab = tab;

  // Update tab buttons
  document.querySelectorAll('[id^="tab-"]').forEach((btn) => {
    btn.className =
      "flex items-center gap-2 px-4 py-3 text-gray-500 hover:text-gray-700";
  });
  document.getElementById(`tab-${tab}`).className =
    "flex items-center gap-2 px-4 py-3 text-blue-500 border-b-2 border-blue-500 font-medium";

  // Update add button text
  const buttonTexts = {
    insurance: "Add New Insurance",
    permits: "Add New Permit",
    maintenance: "Add New Maintenance",
  };
  document.getElementById("addButtonText").textContent = buttonTexts[tab];

  // Show/hide tables
  document.getElementById("insurance-table").style.display =
    tab === "insurance" ? "block" : "none";
  document.getElementById("permits-table").style.display =
    tab === "permits" ? "block" : "none";
  document.getElementById("maintenance-table").style.display =
    tab === "maintenance" ? "block" : "none";
}

function openExpenseModal() {
  const modals = {
    insurance: "insuranceModal",
    permits: "permitsModal",
    maintenance: "maintenanceModal",
  };
  const modal = document.getElementById(modals[currentExpenseTab]);
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.body.style.overflow = "hidden";
  if (modals[currentExpenseTab] === "insuranceModal") {
    document
      .querySelectorAll(".insuranceModelAssignedCar")
      .forEach((select) => {
        select.addEventListener("change", function () {
          const selectedCarId = this.value;

          // Get cars from localStorage
          const cars = JSON.parse(localStorage.getItem("loadCars")) || [];

          // Find selected car
          const selectedCar = cars.find((car) => car._id === selectedCarId);

          // Assign insurance policy number (uppercase if needed)
          document.getElementById("policyNo").value =
            selectedCar?.insurancePolicyNumber
              ? selectedCar.insurancePolicyNumber
              : "";
        });
      });
  }
}

function closeExpenseModal(modalId) {
  const modal = document.getElementById(modalId);
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  document.querySelector(`#${modalId} form`).reset();
  document.body.style.overflow = "";
}

// Close modal with Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    ["insuranceModal", "permitsModal", "maintenanceModal"].forEach(
      (modalId) => {
        const modal = document.getElementById(modalId);
        if (modal && !modal.classList.contains("hidden")) {
          closeExpenseModal(modalId);
        }
      },
    );
  }
});

async function saveInsurance(e) {
  e.preventDefault();

  const formData = {
    assignedCar: document.getElementById("assignedCar").value,
    insuranceName: document.getElementById("insuranceName").value,
    policyNo: document.getElementById("policyNo").value,
    amount: document.getElementById("amount").value,
    startDate: document.getElementById("startDate").value,
    expiryDate: document.getElementById("expiryDate").value,
    notes: document.getElementById("notes").value,
  };
  let response = null;
  try {
    if (insuranceId) {
      response = await window.electronAPI.callApi({
        method: "PUT",
        url: `http://127.0.0.1:7869/api/insurance/${insuranceId}`,
        data: formData,
      });
    } else {
      response = await window.electronAPI.callApi({
        method: "POST",
        url: `http://127.0.0.1:7869/api/insurance`,
        data: formData,
      });
    }
    if (response.success) {
      showToast(
        insuranceId
          ? "Insurance updated successfully!"
          : "Insurance Added successfully!",
      );
      renderInsuranceTable();
      closeExpenseModal("insuranceModal");
    } else {
      showToast(
        response?.data?.error || response?.data?.message || response?.message,
      );
    }
  } catch (error) {
    showToast(error.message);
  }
}

async function savePermit(e) {
  e.preventDefault();

  const formData = {
    assignedCar: document.getElementById("assignedCarPermit").value,
    startDate: document.getElementById("startDatePermit").value,
    expiryDate: document.getElementById("expiryDatePermit").value,
    amount: document.getElementById("amountPermit").value,
    notes: document.getElementById("notesPermit").value,
  };

  let response = null;

  try {
    if (permitId) {
      response = await window.electronAPI.callApi({
        method: "PUT",
        url: `http://127.0.0.1:7869/api/permit/${permitId}`,
        data: formData,
      });
    } else {
      response = await window.electronAPI.callApi({
        method: "POST",
        url: `http://127.0.0.1:7869/api/permit`,
        data: formData,
      });
    }
    if (response.success) {
      showToast(
        permitId
          ? "Permit updated successfully!"
          : "Permit Added successfully!",
      );
      renderPermitsTable();
      closeExpenseModal("permitsModal");
    } else {
      showToast(
        response?.data?.error || response?.data?.message || response?.message,
      );
    }
  } catch (error) {
    showToast(error.message);
  }
}

async function saveMaintenance(e) {
  e.preventDefault();

  const formData = {
    assignedCar: document.getElementById("assignedCarMaintenance").value,
    driverName: document.getElementById("driverName").value,
    serviceType: document.getElementById("serviceMaintenance").value,
    date: document.getElementById("dateMaintenance").value,
    amount: document.getElementById("amountMaintenance").value,
    workshopName: document.getElementById("workshopMaintenance").value,
    notes: document.getElementById("notesMaintenance").value,
  };

  let response = null;

  try {
    if (maintenanceId) {
      response = await window.electronAPI.callApi({
        method: "PUT",
        url: `http://127.0.0.1:7869/api/maintenance/${maintenanceId}`,
        data: formData,
      });
    } else {
      response = await window.electronAPI.callApi({
        method: "POST",
        url: `http://127.0.0.1:7869/api/maintenance`,
        data: formData,
      });
    }
    if (response.success) {
      showToast(
        maintenanceId
          ? "Maintenance updated successfully!"
          : "Maintenance Added successfully!",
      );
      renderMaintenanceTable();
      closeExpenseModal("maintenanceModal");
    } else {
      showToast(
        response?.data?.error || response?.data?.message || response?.message,
      );
    }
  } catch (error) {
    showToast(error.message);
  }
}

async function renderInsuranceTable(fullQueryString = null) {
  insuranceId = null;
  const tbody = document.getElementById("insurance-tbody");
  const insurancePrevious = document.getElementById("insurancePrevious");
  const insuranceNext = document.getElementById("insuranceNext");
  tbody.innerHTML = "";

  const response = await window.electronAPI.callApi({
    method: "GET",
    url: `http://127.0.0.1:7869/api/insurance${
      fullQueryString ? fullQueryString : ""
    }`,
  });
  const insurances = response?.data;
  localStorage.setItem("insurances", JSON.stringify(insurances));

  // Keep the existing sample data, add new entries
  insurances?.data?.forEach((item) => {
    const row = `
      <tr class="border-b border-gray-100 hover:bg-gray-50">
        <td class="py-4 px-4 text-gray-700 font-medium">${
          item.assignedCar?.regoNumber
        }</td>
        <td class="py-4 px-4 text-gray-600">${item.insuranceName}</td>
        <td class="py-4 px-4 text-gray-600">${item.policyNo}</td>
        <td class="py-4 px-4 text-gray-600">${formatDate(item.startDate)}</td>
        <td class="py-4 px-4 text-gray-600">${formatDate(item.expiryDate)}</td>
        <td class="py-4 px-4 text-gray-900 font-semibold">$${item.amount}</td>
        <td class="py-4 px-4 text-gray-500">${item.notes || "-"}</td>
        <td class="py-4 px-4">
          <button class="text-blue-500 hover:text-blue-600" onclick="editInsurance('${
            item._id
          }')">
            edit
          </button>
        </td>
      </tr>
    `;
    tbody.insertAdjacentHTML("beforeend", row);
  });
  if (insurances?.currentPage === 1) {
    insurancePrevious.disabled = true;
  } else {
    insurancePrevious.disabled = false;
  }
  if (insurances?.currentPage === insurances?.totalPages) {
    insuranceNext.disabled = true;
  } else {
    insuranceNext.disabled = false;
  }
}

async function renderPermitsTable(fullQueryString = null) {
  permitId = null;
  const tbody = document.getElementById("permits-tbody");
  const permitPrevious = document.getElementById("permitPrevious");
  const permitNext = document.getElementById("permitNext");
  tbody.innerHTML = "";

  const response = await window.electronAPI.callApi({
    method: "GET",
    url: `http://127.0.0.1:7869/api/permit${
      fullQueryString ? fullQueryString : ""
    }`,
  });
  const permits = response?.data;
  localStorage.setItem("permits", JSON.stringify(permits));

  permits?.data?.forEach((item) => {
    const row = `
      <tr class="border-b border-gray-100 hover:bg-gray-50">
        <td class="py-4 px-4 text-gray-700 font-medium">${
          item.assignedCar?.regoNumber
        }</td>
        <td class="py-4 px-4 text-gray-600">${formatDate(item.startDate)}</td>
        <td class="py-4 px-4 text-gray-600">${formatDate(item.expiryDate)}</td>
        <td class="py-4 px-4 text-gray-900 font-semibold">$${item.amount}</td>
        <td class="py-4 px-4 text-gray-500">${item.notes || "-"}</td>
        <td class="py-4 px-4">
          <button class="text-blue-500 hover:text-blue-600" onclick="editPermit('${
            item._id
          }')">
           edit
          </button>
        </td>
      </tr>
    `;
    tbody.insertAdjacentHTML("beforeend", row);
  });
  if (permits?.currentPage === 1) {
    permitPrevious.disabled = true;
  } else {
    permitPrevious.disabled = false;
  }
  if (permits?.currentPage === permits?.totalPages) {
    permitNext.disabled = true;
  } else {
    permitNext.disabled = false;
  }
}

async function renderMaintenanceTable(fullQueryString = null) {
  maintenanceId = null;
  const tbody = document.getElementById("maintenance-tbody");
  const maintenancePrevious = document.getElementById("maintenancePrevious");
  const maintenanceNext = document.getElementById("maintenanceNext");
  tbody.innerHTML = "";

  const response = await window.electronAPI.callApi({
    method: "GET",
    url: `http://127.0.0.1:7869/api/maintenance${
      fullQueryString ? fullQueryString : ""
    }`,
  });

  const maintenances = response?.data;
  localStorage.setItem("maintenances", JSON.stringify(maintenances));

  maintenances?.data?.forEach((item) => {
    const row = `
      <tr class="border-b border-gray-100 hover:bg-gray-50">
        <td class="py-4 px-4 text-gray-700 font-medium">${
          item.assignedCar?.regoNumber
        }</td>
        <td class="py-4 px-4 text-gray-700 font-medium">${
          item?.driverName?.driverName || '-'
        }</td>
        <td class="py-4 px-4 text-gray-600">${item.serviceType}</td>
        <td class="py-4 px-4 text-gray-600">${formatDate(item.date)}</td>
        <td class="py-4 px-4 text-gray-900 font-semibold">$${item.amount}</td>
        <td class="py-4 px-4 text-gray-600">${item.workshopName || "-"}</td>
        <td class="py-4 px-4 text-gray-500">${item.notes || "-"}</td>
        <td class="py-4 px-4">
          <button class="text-blue-500 hover:text-blue-600" onclick="editMaintenance('${
            item._id
          }')">
            edit
          </button>
        </td>
      </tr>
    `;
    tbody.insertAdjacentHTML("beforeend", row);
  });
  if (maintenances?.currentPage === 1) {
    maintenancePrevious.disabled = true;
  } else {
    maintenancePrevious.disabled = false;
  }
  if (maintenances?.currentPage === maintenances?.totalPages) {
    maintenanceNext.disabled = true;
  } else {
    maintenanceNext.disabled = false;
  }
}

async function filterExpenses() {
  const carFilter = document.getElementById("filterCarExpenses").value;

  const params = new URLSearchParams();

  if (carFilter) params.append("carId", carFilter);

  const queryString = params.toString();
  const fullQueryString = queryString ? `?${queryString}` : null;

  await renderInsuranceTable(fullQueryString);
  await renderPermitsTable(fullQueryString);
  await renderMaintenanceTable(fullQueryString);
}

async function resetExpenses() {
  ["filterCarExpenses"].forEach((id) => {
    const element = document.getElementById(id);
    if (element) element.value = "";
  });
  await renderInsuranceTable();
  await renderPermitsTable();
  await renderMaintenanceTable();
}

async function editInsurance(id) {
  insuranceId = id;
  console.log("Edit insurance:", id);
  openExpenseModal();
  // Load car data from localStorage
  const response = await window.electronAPI.callApi({
    method: "GET",
    url: `http://127.0.0.1:7869/api/insurance/${id}`,
  });

  const insurance = response?.data?.data;
  if (insurance) {
    document.getElementById("assignedCar").value = insurance?.assignedCar || "";
    document.getElementById("insuranceName").value =
      insurance?.insuranceName || "";
    document.getElementById("policyNo").value = insurance?.policyNo || "";
    document.getElementById("amount").value = insurance?.amount || "";
    document.getElementById("startDate").value =
      formatDateForInput(insurance?.startDate) || "";
    document.getElementById("expiryDate").value =
      formatDateForInput(insurance?.expiryDate) || "";
    document.getElementById("notes").value = insurance?.notes || "";
  }
  // Add edit functionality
}

async function editPermit(id) {
  permitId = id;
  console.log("Edit insurance:", id);
  openExpenseModal();
  // Load car data from localStorage
  const response = await window.electronAPI.callApi({
    method: "GET",
    url: `http://127.0.0.1:7869/api/permit/${id}`,
  });

  const permit = response?.data?.data;
  if (permit) {
    document.getElementById("assignedCarPermit").value =
      permit?.assignedCar || "";
    document.getElementById("startDatePermit").value =
      formatDateForInput(permit?.startDate) || "";
    document.getElementById("expiryDatePermit").value =
      formatDateForInput(permit?.expiryDate) || "";
    document.getElementById("amountPermit").value = permit?.amount || "";
    document.getElementById("notesPermit").value = permit?.notes || "";
  }
}

async function editMaintenance(id) {
  maintenanceId = id;
  console.log("Edit maintenance:", id);
  // Add edit functionality
  openExpenseModal();
  // Load car data from localStorage
  const response = await window.electronAPI.callApi({
    method: "GET",
    url: `http://127.0.0.1:7869/api/maintenance/${id}`,
  });

  const insurance = response?.data?.data;
  if (insurance) {
    document.getElementById("assignedCarMaintenance").value =
      insurance?.assignedCar || "";
    document.getElementById("driverName").value = insurance?.driverName || "";
    document.getElementById("serviceMaintenance").value =
      insurance?.serviceType || "";
    document.getElementById("workshopMaintenance").value =
      insurance?.workshopName || "";
    document.getElementById("amountMaintenance").value =
      insurance?.amount || "";
    document.getElementById("dateMaintenance").value =
      formatDateForInput(insurance?.date) || "";
    document.getElementById("notesMaintenance").value = insurance?.notes || "";
  }
}

async function initializeProfitChart(fullQueryString = null) {
  const totalInvestment = document.getElementById("totalInvestment");
  const totalIncome = document.getElementById("totalIncome");
  const totalProfit = document.getElementById("totalProfit");

  const response = await window.electronAPI.callApi({
    method: "GET",
    url: `http://127.0.0.1:7869/api/investment/summary${
      fullQueryString ? fullQueryString : ""
    }`,
  });

  const tbody = document.querySelector("#ProfitLossTableBody");
  tbody.innerHTML = "";
  const summaryData = response?.data;

  totalInvestment.innerText = `$${toTwoDecimal(
    summaryData?.summary?.totalInvestment,
  )}`;
  totalIncome.innerText = `$${toTwoDecimal(summaryData?.summary?.totalIncome)}`;
  totalProfit.innerText = `$${toTwoDecimal(summaryData?.summary?.netProfit)}`;

  summaryData?.vehiclePerformance?.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
            <td>${item?.carName}</td>
            <td>$${toTwoDecimal(item?.totalInvestment)}</td>
            <td>$${toTwoDecimal(item?.totalIncome)}</td>
            <td>$${toTwoDecimal(item?.netProfit)}</td>
            <td>${toTwoDecimal(item?.roi)}</td>
        `;
    tbody.appendChild(tr);
  });
}

async function initializeprofitLoss() {
  await loadCarsDropdown();
  await initializeProfitChart();
}

async function profitLossReset() {
  ["assignedCar"].forEach((id) => {
    const element = document.getElementById(id);
    if (element) element.value = "";
  });
  await initializeProfitChart();
}

async function profitLossSearch() {
  const search = document.getElementById("assignedCar")?.value;
  const params = new URLSearchParams();
  if (search) params.append("carId", search);
  const queryString = params.toString();
  const fullQueryString = queryString ? `?${queryString}` : "";
  await initializeProfitChart(fullQueryString);
}

//date Formation
const formatDate = (dateString) => {
  if (!dateString) return "";

  const date = new Date(dateString);

  const day = date.getDate();
  const month = date.toLocaleDateString("en-US", { month: "long" });
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
};

const formatDateForInput = (isoDate) => {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  return date.toISOString().split("T")[0];
};

function toTwoDecimal(num) {
  return parseFloat(num).toFixed(2);
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", async () => {
  // Check URL hash for initial page
  // const hash = window.location.hash.substring(1);
  // if (hash) {
  //   loadPage(hash);
  // }
  initializeApp();

  // Handle window controls
  window.electronAPI.onExportReport(() => {
    console.log("Export report requested from menu");
    // Add export functionality here
  });
});
