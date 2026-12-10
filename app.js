
// ============================================
// DISHA BUSINESS NAVIGATOR
// Supabase connection and account management
// ============================================

// STEP 1: Enter your Supabase Project URL below.
const SUPABASE_URL = "https://ihmkinrglikokimtdllq.supabase.co";

// STEP 2: Enter your Supabase Publishable Key below.
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_62a5r_IK8ptF9VTbMZoHjw_wr51_lzJ";

// Create Supabase connection
const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// Page elements
const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");
const logoutBtn = document.getElementById("logoutBtn");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");

// Create a message area
const messageBox = document.createElement("p");
messageBox.id = "appMessage";
messageBox.style.cssText =
  "margin-top:15px;text-align:center;font-size:14px;line-height:1.5;";
document.querySelector(".auth-card").appendChild(messageBox);

// Show messages
function showMessage(message, isError = false) {
  messageBox.textContent = message;
  messageBox.style.color = isError ? "#c62828" : "#087eaf";
}

// Switch between Login and Signup
loginTab.addEventListener("click", function () {
  loginForm.style.display = "block";
  signupForm.style.display = "none";

  loginTab.classList.add("active");
  signupTab.classList.remove("active");

  showMessage("");
});

signupTab.addEventListener("click", function () {
  loginForm.style.display = "none";
  signupForm.style.display = "block";

  signupTab.classList.add("active");
  loginTab.classList.remove("active");

  showMessage("");
});

// Login
loginForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  showMessage("Logging in...");

  const { error } = await supabaseClient.auth.signInWithPassword({
    email: email,
    password: password
  });

  if (error) {
    showMessage(error.message, true);
    return;
  }

  showMessage("Login successful.");
});

// Registration
signupForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const fullName = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value;

  if (fullName.length < 2) {
    showMessage("Please enter your full name.", true);
    return;
  }

  if (password.length < 8) {
    showMessage("Password must contain at least 8 characters.", true);
    return;
  }

  showMessage("Creating your account...");

  const { data, error } = await supabaseClient.auth.signUp({
    email: email,
    password: password,
    options: {
  emailRedirectTo: "https://dishabusinessnavigator-star.github.io/disha-business-navigator/",
  data: {
    full_name: fullName
  }
}
  });

  if (error) {
    showMessage(error.message, true);
    return;
  }

  if (data.session) {
    showMessage("Account created successfully.");
  } else {
    showMessage(
      "Registration successful. Please check your email to confirm your account, then log in."
    );
  }

  signupForm.reset();
});

// Show logged-in dashboard
function showDashboard() {
  authSection.style.display = "none";
  appSection.style.display = "block";
  logoutBtn.style.display = "inline-block";
}

// Show login screen
function showLogin() {
  authSection.style.display = "block";
  appSection.style.display = "none";
  logoutBtn.style.display = "none";
}

// Logout
logoutBtn.addEventListener("click", async function () {
  logoutBtn.disabled = true;

  const { error } = await supabaseClient.auth.signOut();

  logoutBtn.disabled = false;

  if (error) {
    alert("Logout error: " + error.message);
  }
});

// Check login state whenever authentication changes
supabaseClient.auth.onAuthStateChange(function (event, session) {
  if (session) {
    showDashboard();
  } else {
    showLogin();
  }
});

// Check existing session on page load
async function checkSession() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    showMessage(error.message, true);
    return;
  }

  if (data.session) {
    showDashboard();
  } else {
    showLogin();
  }
}

checkSession();

// Company search
const searchBtn = document.getElementById("searchBtn");
const companySearch = document.getElementById("companySearch");
const searchResults = document.getElementById("searchResults");

searchBtn.addEventListener("click", searchCompanies);

companySearch.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    searchCompanies();
  }
});

async function searchCompanies() {
  const keyword = companySearch.value.trim();

  if (keyword.length < 2) {
    searchResults.textContent = "Please enter at least 2 characters.";
    return;
  }

  searchResults.textContent = "Searching companies...";

  const pattern = "%" + keyword.replace(/[%_,]/g, " ") + "%";

  const { data, error } = await supabaseClient
    .from("india_companies")
    .select("id, company_name, industry, city, state")
    .eq("verification_status", "approved")
    .or(
      "company_name.ilike." + pattern +
      ",industry.ilike." + pattern +
      ",city.ilike." + pattern +
      ",state.ilike." + pattern
    )
    .limit(20);

  if (error) {
    searchResults.textContent =
      "Company search is not ready yet. We will configure the company database next.";
    return;
  }

  searchResults.replaceChildren();

  if (!data || data.length === 0) {
    searchResults.textContent = "No approved companies found.";
    return;
  }

  data.forEach(function (company) {
    const card = document.createElement("div");

    card.style.cssText =
      "padding:14px;margin-bottom:10px;border:1px solid #e1e8ef;border-radius:9px;";

    const name = document.createElement("strong");
    name.textContent = company.company_name || "Unnamed company";

    const details = document.createElement("p");
    details.style.cssText = "margin-top:6px;color:#627d98;font-size:13px;";
    details.textContent = [
      company.industry,
      company.city,
      company.state
    ].filter(Boolean).join(" • ");

    card.appendChild(name);
    card.appendChild(details);
    searchResults.appendChild(card);
  });
}

console.log("Disha Business Navigator app.js loaded.");

// ============================================
// RESEND EMAIL CONFIRMATION
// ============================================

const resendConfirmationBtn = document.getElementById(
  "resendConfirmationBtn"
);

resendConfirmationBtn.addEventListener("click", async function () {
  const email = document.getElementById("signupEmail").value.trim();

  if (!email) {
    showMessage("Please enter your registered email address.", true);
    return;
  }

  resendConfirmationBtn.disabled = true;
  showMessage("Sending a fresh confirmation email...");

  const { error } = await supabaseClient.auth.resend({
    type: "signup",
    email: email,
    options: {
      emailRedirectTo:
        "https://dishabusinessnavigator-star.github.io/disha-business-navigator/"
    }
  });

  resendConfirmationBtn.disabled = false;

  if (error) {
    showMessage(error.message, true);
    return;
  }

  showMessage(
    "Confirmation email requested. Please check your inbox and spam folder."
  );
});

