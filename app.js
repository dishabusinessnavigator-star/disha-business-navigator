
/* ============================================
   DISHA BUSINESS NAVIGATOR
   Complete Supabase Application Script
   ============================================ */

// 1. SUPABASE CONNECTION

const SUPABASE_URL = "https://ihmkinrglikokimtdllq.supabase.co";

// Keep your existing Publishable Key here.
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_62a5r_IK8ptF9VTbMZoHjw_wr51_lzJ";

const WEBSITE_URL =
  "https://dishabusinessnavigator-star.github.io/disha-business-navigator/";

if (!window.supabase) {
  alert("Supabase library could not load. Please refresh the website.");
  throw new Error("Supabase library unavailable.");
}

if (
  SUPABASE_PUBLISHABLE_KEY ===
  "PASTE_YOUR_EXISTING_PUBLISHABLE_KEY_HERE"
) {
  alert("Please enter your Supabase Publishable Key in app.js.");
  throw new Error("Supabase Publishable Key missing.");
}

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);

// 2. PAGE ELEMENTS

const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");
const logoutBtn = document.getElementById("logoutBtn");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");

const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");

const signupName = document.getElementById("signupName");
const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");

const searchBtn = document.getElementById("searchBtn");
const companySearch = document.getElementById("companySearch");
const searchResults = document.getElementById("searchResults");

if (
  !authSection || !appSection || !logoutBtn ||
  !loginForm || !signupForm ||
  !loginTab || !signupTab
) {
  throw new Error(
    "Required HTML elements are missing. Please check index.html."
  );
}

// 3. MESSAGE AREA

const messageBox = document.createElement("p");

messageBox.id = "appMessage";
messageBox.style.cssText =
  "margin-top:15px;text-align:center;font-size:14px;line-height:1.6;";

const authCard = document.querySelector(".auth-card");

if (authCard) {
  authCard.appendChild(messageBox);
}

function showMessage(message, isError = false) {
  messageBox.textContent = message;
  messageBox.style.color = isError ? "#c62828" : "#087eaf";
}

// 4. BUTTON LOADING

function setButtonLoading(button, loading, originalText) {
  if (!button) return;

  button.disabled = loading;
  button.style.opacity = loading ? "0.65" : "1";

  if (loading) {
    button.dataset.originalText = button.textContent;
    button.textContent = originalText || "Please wait...";
  } else {
    button.textContent =
      button.dataset.originalText || originalText || "Submit";
  }
}

// 5. LOGIN AND SIGNUP TABS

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

// 6. CREATE RESEND BUTTON IF IT IS MISSING

let resendConfirmationBtn = document.getElementById(
  "resendConfirmationBtn"
);

if (!resendConfirmationBtn) {
  resendConfirmationBtn = document.createElement("button");

  resendConfirmationBtn.id = "resendConfirmationBtn";
  resendConfirmationBtn.type = "button";
  resendConfirmationBtn.textContent = "Resend Confirmation Email";

  resendConfirmationBtn.style.cssText =
    "width:100%;margin-top:12px;padding:12px;border:1px solid #087eaf;border-radius:8px;background:white;color:#087eaf;font-weight:bold;cursor:pointer;";

  signupForm.appendChild(resendConfirmationBtn);
}

// 7. ACCOUNT REGISTRATION

signupForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const fullName = signupName.value.trim();
  const email = signupEmail.value.trim().toLowerCase();
  const password = signupPassword.value;

  if (fullName.length < 2) {
    showMessage("Please enter your full name.", true);
    return;
  }

  if (!email) {
    showMessage("Please enter your email address.", true);
    return;
  }

  if (password.length < 8) {
    showMessage("Password must contain at least 8 characters.", true);
    return;
  }

  const submitButton = signupForm.querySelector(
    'button[type="submit"]'
  );

  setButtonLoading(submitButton, true, "Creating account...");
  showMessage("Creating your account...");

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email: email,
      password: password,
      options: {
        emailRedirectTo: WEBSITE_URL,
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
      showMessage("Your account has been created successfully.");
    } else {
      showMessage(
        "Registration received. Please confirm your email. If the email does not arrive, use Resend Confirmation Email below."
      );

      // Preserve the email for the resend function.
      signupEmail.value = email;
      signupPassword.value = "";
    }

  } catch (error) {
    showMessage(
      error.message || "Registration failed. Please try again.",
      true
    );
  } finally {
    setButtonLoading(submitButton, false);
  }
});

// 8. RESEND EMAIL CONFIRMATION

resendConfirmationBtn.addEventListener("click", async function () {
  const email = (
    signupEmail.value ||
    loginEmail.value ||
    ""
  ).trim().toLowerCase();

  if (!email) {
    showMessage(
      "Please enter your registered email address first.",
      true
    );
    return;
  }

  setButtonLoading(
    resendConfirmationBtn,
    true,
    "Sending confirmation email..."
  );

  showMessage("Requesting a fresh confirmation email...");

  try {
    const { error } = await supabaseClient.auth.resend({
      type: "signup",
      email: email,
      options: {
        emailRedirectTo: WEBSITE_URL
      }
    });

    if (error) {
      showMessage(
        "Email request failed: " + error.message,
        true
      );
      return;
    }

    showMessage(
      "Confirmation email request accepted. Check your inbox, Spam and Promotions folders."
    );

  } catch (error) {
    showMessage(
      error.message || "Unable to request confirmation email.",
      true
    );
  } finally {
    setButtonLoading(resendConfirmationBtn, false);
  }
});

// 9. LOGIN

loginForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const email = loginEmail.value.trim().toLowerCase();
  const password = loginPassword.value;

  if (!email || !password) {
    showMessage("Please enter your email and password.", true);
    return;
  }

  const submitButton = loginForm.querySelector(
    'button[type="submit"]'
  );

  setButtonLoading(submitButton, true, "Logging in...");
  showMessage("Checking your account...");

  try {
    const { error } = await supabaseClient.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (error) {
      if (
        error.message.toLowerCase().includes("email not confirmed")
      ) {
        showMessage(
          "Your email is not confirmed. Enter your email in the Create Account tab and use Resend Confirmation Email.",
          true
        );
      } else {
        showMessage(error.message, true);
      }

      return;
    }

    showMessage("Login successful.");

  } catch (error) {
    showMessage(
      error.message || "Login failed. Please try again.",
      true
    );
  } finally {
    setButtonLoading(submitButton, false);
  }
});

// 10. DASHBOARD AND LOGIN SCREEN

function showDashboard() {
  authSection.style.display = "none";
  appSection.style.display = "block";
  logoutBtn.style.display = "inline-block";
}

function showLogin() {
  authSection.style.display = "block";
  appSection.style.display = "none";
  logoutBtn.style.display = "none";
}

// 11. AUTHENTICATION STATE

supabaseClient.auth.onAuthStateChange(function (event, session) {
  if (session) {
    showDashboard();
  } else {
    showLogin();
  }
});

// 12. CHECK EXISTING SESSION

async function checkSession() {
  try {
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

  } catch (error) {
    showMessage(
      error.message || "Unable to check your login session.",
      true
    );
  }
}

checkSession();

// 13. LOGOUT

logoutBtn.addEventListener("click", async function () {
  logoutBtn.disabled = true;

  try {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      alert("Logout error: " + error.message);
      return;
    }

    loginForm.reset();
    showLogin();

  } catch (error) {
    alert("Logout failed: " + error.message);
  } finally {
    logoutBtn.disabled = false;
  }
});

// 14. COMPANY SEARCH

if (searchBtn && companySearch && searchResults) {
  searchBtn.addEventListener("click", searchCompanies);

  companySearch.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      searchCompanies();
    }
  });
}

async function searchCompanies() {
  const keyword = companySearch.value.trim();

  if (keyword.length < 2) {
    searchResults.textContent =
      "Please enter at least 2 characters.";
    return;
  }

  searchBtn.disabled = true;
  searchResults.textContent = "Searching companies...";

  // Remove characters that could interfere with the PostgREST filter.
  const safeKeyword = keyword.replace(/[%,_().]/g, " ").trim();

  try {
    const { data, error } = await supabaseClient
      .from("india_companies")
      .select("id, company_name, industry, city, state")
      .eq("verification_status", "approved")
      .or(
        "company_name.ilike.%" + safeKeyword +
        "%,industry.ilike.%" + safeKeyword +
        "%,city.ilike.%" + safeKeyword +
        "%,state.ilike.%" + safeKeyword + "%"
      )
      .limit(20);

    if (error) {
      searchResults.textContent =
        "Company search error: " + error.message;
      return;
    }

    searchResults.replaceChildren();

    if (!data || data.length === 0) {
      searchResults.textContent =
        "No approved companies found. The directory may not have any records yet.";
      return;
    }

    data.forEach(function (company) {
      const card = document.createElement("div");

      card.style.cssText =
        "padding:14px;margin-bottom:10px;border:1px solid #e1e8ef;border-radius:9px;background:white;";

      const name = document.createElement("strong");
      name.textContent = company.company_name || "Unnamed company";

      const details = document.createElement("p");

      details.style.cssText =
        "margin-top:6px;color:#627d98;font-size:13px;";

      details.textContent = [
        company.industry,
        company.city,
        company.state
      ].filter(Boolean).join(" • ");

      card.appendChild(name);
      card.appendChild(details);
      searchResults.appendChild(card);
    });

  } catch (error) {
    searchResults.textContent =
      "Search failed: " + error.message;
  } finally {
    searchBtn.disabled = false;
  }
}

// 15. APPLICATION READY

console.log("Disha Business Navigator loaded successfully.");
