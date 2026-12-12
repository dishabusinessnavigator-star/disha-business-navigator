
/* ============================================
   DISHA PROFESSIONAL CONNECT
   Dashboard, Company Directory, Saved Leads
   and Professional Profiles
   ============================================ */

// 1. SUPABASE CONNECTION

const SUPABASE_URL = "https://ihmkinrglikokimtdllq.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_62a5r_IK8ptF9VTbMZoHjw_wr51_lzJ";

const WEBSITE_URL =
  "https://dishabusinessnavigator-star.github.io/disha-business-navigator/";

if (!window.supabase) {
  alert("Supabase library could not load. Please refresh the website.");
  throw new Error("Supabase library unavailable.");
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

// 2. HTML ELEMENTS

const el = id => document.getElementById(id);

const authSection = el("authSection");
const appSection = el("appSection");
const logoutBtn = el("logoutBtn");

const loginForm = el("loginForm");
const signupForm = el("signupForm");
const loginTab = el("loginTab");
const signupTab = el("signupTab");

const loginEmail = el("loginEmail");
const loginPassword = el("loginPassword");
const signupName = el("signupName");
const signupEmail = el("signupEmail");
const signupPassword = el("signupPassword");

const resendConfirmationBtn = el("resendConfirmationBtn");

const companySearch = el("companySearch");
const industryFilter = el("industryFilter");
const cityFilter = el("cityFilter");
const stateFilter = el("stateFilter");
const searchBtn = el("searchBtn");
const clearFiltersBtn = el("clearFiltersBtn");
const searchResults = el("searchResults");
const directoryStatus = el("directoryStatus");

const savedLeadsResults = el("savedLeadsResults");
const savedLeadsStatus = el("savedLeadsStatus");

const companyCount = el("companyCount");
const leadCount = el("leadCount");
const followupCount = el("followupCount");

const companyDetailModal = el("companyDetailModal");
const companyDetailContent = el("companyDetailContent");

// Professional profile elements

const professionalProfileForm = el("professionalProfileForm");
const professionalProfileStatus = el("professionalProfileStatus");
const saveProfessionalProfileBtn = el("saveProfessionalProfileBtn");

// 3. MESSAGE DISPLAY

const messageBox = document.createElement("p");
messageBox.id = "appMessage";

messageBox.style.cssText =
  "margin-top:15px;text-align:center;font-size:14px;line-height:1.6;";

const authCard = document.querySelector(".auth-card");

if (authCard) authCard.appendChild(messageBox);

function showMessage(message, isError = false) {
  messageBox.textContent = message;
  messageBox.style.color = isError ? "#c62828" : "#087eaf";
}

function setLoading(button, loading, text) {
  if (!button) return;

  if (loading) {
    button.dataset.originalText = button.textContent;
    button.disabled = true;
    button.textContent = text || "Please wait...";
  } else {
    button.disabled = false;
    button.textContent =
      button.dataset.originalText || text || "Submit";
  }
}

function setProfileStatus(message, isError = false) {
  if (!professionalProfileStatus) return;

  professionalProfileStatus.textContent = message;
  professionalProfileStatus.style.color =
    isError ? "#c62828" : "#087eaf";
}

// 4. AUTHENTICATION TABS

loginTab.addEventListener("click", () => {
  loginForm.style.display = "block";
  signupForm.style.display = "none";
  loginTab.classList.add("active");
  signupTab.classList.remove("active");
  showMessage("");
});

signupTab.addEventListener("click", () => {
  loginForm.style.display = "none";
  signupForm.style.display = "block";
  signupTab.classList.add("active");
  loginTab.classList.remove("active");
  showMessage("");
});

// 5. REGISTRATION

signupForm.addEventListener("submit", async event => {
  event.preventDefault();

  const fullName = signupName.value.trim();
  const email = signupEmail.value.trim().toLowerCase();
  const password = signupPassword.value;

  if (fullName.length < 2) {
    showMessage("Please enter your full name.", true);
    return;
  }

  if (password.length < 8) {
    showMessage("Password must contain at least 8 characters.", true);
    return;
  }

  const button = signupForm.querySelector('[type="submit"]');

  setLoading(button, true, "Creating account...");
  showMessage("Creating your account...");

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: WEBSITE_URL,
        data: { full_name: fullName }
      }
    });

    if (error) throw error;

    if (data.session) {
      showMessage("Account created successfully.");
      showDashboard();
    } else {
      signupPassword.value = "";
      showMessage(
        "Registration received. Please check your email for confirmation."
      );
    }
  } catch (error) {
    showMessage(error.message || "Registration failed.", true);
  } finally {
    setLoading(button, false);
  }
});

// 6. RESEND CONFIRMATION

if (resendConfirmationBtn) {
  resendConfirmationBtn.addEventListener("click", async () => {
    const email = (
      signupEmail.value ||
      loginEmail.value ||
      ""
    ).trim().toLowerCase();

    if (!email) {
      showMessage("Enter your registered email address first.", true);
      return;
    }

    setLoading(
      resendConfirmationBtn,
      true,
      "Sending email..."
    );

    try {
      const { error } = await supabaseClient.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: WEBSITE_URL }
      });

      if (error) throw error;

      showMessage(
        "Confirmation email request accepted. Check your inbox and Spam folder."
      );
    } catch (error) {
      showMessage(error.message, true);
    } finally {
      setLoading(resendConfirmationBtn, false);
    }
  });
}

// 7. LOGIN

loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  const email = loginEmail.value.trim().toLowerCase();
  const password = loginPassword.value;

  const button = loginForm.querySelector('[type="submit"]');

  setLoading(button, true, "Logging in...");
  showMessage("Checking your account...");

  try {
    const { error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    showMessage("Login successful.");
  } catch (error) {
    showMessage(error.message, true);
  } finally {
    setLoading(button, false);
  }
});

// 8. PAGE NAVIGATION

const views = {
  dashboard: el("dashboardView"),
  directory: el("directoryView"),
  saved: el("savedLeadsView"),
  profile: el("profileView")
};

const navButtons = {
  dashboard: el("navDashboard"),
  directory: el("navDirectory"),
  saved: el("navSavedLeads"),
  profile: el("navProfile")
};

function showView(viewName) {
  Object.entries(views).forEach(([name, section]) => {
    if (section) {
      section.style.display =
        name === viewName ? "block" : "none";
    }
  });

  Object.entries(navButtons).forEach(([name, button]) => {
    if (button) {
      button.classList.toggle("active", name === viewName);
    }
  });

  if (viewName === "directory") {
    loadFilterOptions();
  }

  if (viewName === "saved") {
    loadSavedLeads();
  }

  if (viewName === "profile") {
    loadProfessionalProfile();
  }
}

navButtons.dashboard.addEventListener("click", () => showView("dashboard"));
navButtons.directory.addEventListener("click", () => showView("directory"));
navButtons.saved.addEventListener("click", () => showView("saved"));
navButtons.profile.addEventListener("click", () => showView("profile"));

el("goToDirectoryBtn").addEventListener("click", () => showView("directory"));
el("goToSavedLeadsBtn").addEventListener("click", () => showView("saved"));

el("refreshSavedLeadsBtn").addEventListener("click", loadSavedLeads);

// 9. AUTHENTICATION SCREEN

function showDashboard() {
  authSection.style.display = "none";
  appSection.style.display = "block";
  logoutBtn.style.display = "inline-block";

  showView("dashboard");
  refreshStatistics();
}

function showLogin() {
  authSection.style.display = "block";
  appSection.style.display = "none";
  logoutBtn.style.display = "none";
}

supabaseClient.auth.onAuthStateChange((event, session) => {
  if (session) {
    showDashboard();
  } else {
    showLogin();
  }
});

async function checkSession() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    showMessage(error.message, true);
    return;
  }

  if (data.session) showDashboard();
  else showLogin();
}

checkSession();

// 10. LOGOUT

logoutBtn.addEventListener("click", async () => {
  logoutBtn.disabled = true;

  try {
    const { error } = await supabaseClient.auth.signOut();

    if (error) throw error;

    loginForm.reset();
    showLogin();
  } catch (error) {
    alert("Logout error: " + error.message);
  } finally {
    logoutBtn.disabled = false;
  }
});

// 11. LOAD FILTER OPTIONS

let filterOptionsLoaded = false;

async function loadFilterOptions() {
  if (filterOptionsLoaded) return;

  try {
    const { data, error } = await supabaseClient
      .from("india_companies")
      .select("industry,city,state")
      .eq("verification_status", "approved")
      .limit(1000);

    if (error) throw error;

    populateSelect(industryFilter, data, "industry", "All industries");
    populateSelect(cityFilter, data, "city", "All cities");
    populateSelect(stateFilter, data, "state", "All states");

    filterOptionsLoaded = true;
  } catch (error) {
    directoryStatus.textContent =
      "Unable to load filters: " + error.message;
  }
}

function populateSelect(select, rows, key, firstLabel) {
  const values = [...new Set(
    (rows || [])
      .map(row => row[key])
      .filter(Boolean)
  )].sort((a, b) => a.localeCompare(b));

  select.replaceChildren();

  const first = document.createElement("option");
  first.value = "";
  first.textContent = firstLabel;
  select.appendChild(first);

  values.forEach(value => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
}

// 12. COMPANY SEARCH

searchBtn.addEventListener("click", searchCompanies);

companySearch.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    event.preventDefault();
    searchCompanies();
  }
});

clearFiltersBtn.addEventListener("click", () => {
  companySearch.value = "";
  industryFilter.value = "";
  cityFilter.value = "";
  stateFilter.value = "";

  searchResults.replaceChildren();
  directoryStatus.textContent =
    "Filters cleared. Enter a search or select filters.";
});

async function searchCompanies() {
  const keyword = companySearch.value.trim();
  const industry = industryFilter.value;
  const city = cityFilter.value;
  const state = stateFilter.value;

  if (keyword.length < 2 && !industry && !city && !state) {
    directoryStatus.textContent =
      "Enter at least 2 characters or select a filter.";
    return;
  }

  setLoading(searchBtn, true, "Searching...");
  directoryStatus.textContent = "Searching approved companies...";
  searchResults.replaceChildren();

  try {
    let query = supabaseClient
      .from("india_companies")
      .select("*")
      .eq("verification_status", "approved");

    if (keyword.length >= 2) {
      const safeKeyword = keyword.replace(/[%,_().]/g, " ").trim();

      query = query.or(
        "company_name.ilike.%" + safeKeyword +
        "%,industry.ilike.%" + safeKeyword +
        "%,city.ilike.%" + safeKeyword +
        "%,state.ilike.%" + safeKeyword + "%"
      );
    }

    if (industry) query = query.eq("industry", industry);
    if (city) query = query.eq("city", city);
    if (state) query = query.eq("state", state);

    const { data, error } = await query
      .order("company_name", { ascending: true })
      .limit(100);

    if (error) throw error;

    companyCount.textContent = data.length;

    if (!data.length) {
      directoryStatus.textContent = "No matching approved companies found.";
      return;
    }

    directoryStatus.textContent =
      "Showing " + data.length + " matching companies.";

    data.forEach(company => {
      searchResults.appendChild(createCompanyCard(company));
    });
  } catch (error) {
    directoryStatus.textContent =
      "Search error: " + error.message;
  } finally {
    setLoading(searchBtn, false);
  }
}

// 13. COMPANY CARDS

function createCompanyCard(company, saved = false) {
  const card = document.createElement("article");
  card.className = "company-card";

  const name = document.createElement("h4");
  name.textContent = company.company_name || "Unnamed company";

  const industry = document.createElement("p");
  industry.textContent =
    "Industry: " + (company.industry || "Not available");

  const location = document.createElement("p");
  location.textContent =
    "Location: " +
    [company.city, company.state].filter(Boolean).join(", ");

  const status = document.createElement("p");
  status.textContent =
    "Status: " + (company.company_status || "Not specified");

  const detailsBtn = document.createElement("button");
  detailsBtn.textContent = "View Company Details";
  detailsBtn.addEventListener("click", () => showCompanyDetails(company));

  card.append(name, industry, location, status, detailsBtn);

  if (!saved) {
    const saveBtn = document.createElement("button");
    saveBtn.textContent = "Save Lead";
    saveBtn.style.marginLeft = "8px";
    saveBtn.style.background = "#0b806b";

    saveBtn.addEventListener("click", () => saveLead(company.id, saveBtn));

    card.appendChild(saveBtn);
  }

  return card;
}

// 14. COMPANY DETAIL VIEW

function showCompanyDetails(company) {
  companyDetailContent.replaceChildren();

  const title = document.createElement("h3");
  title.id = "companyDetailTitle";
  title.textContent = company.company_name || "Company details";

  companyDetailContent.appendChild(title);

  const fields = [
    ["Industry", company.industry],
    ["CIN", company.cin],
    ["Registration Number", company.registration_number],
    ["Legal Structure", company.legal_structure],
    ["Company Category", company.company_category],
    ["Company Status", company.company_status],
    ["Incorporation Date", company.incorporation_date],
    ["Business Description", company.business_description],
    ["Registered Address", company.registered_address],
    ["City", company.city],
    ["District", company.district],
    ["State", company.state],
    ["Pincode", company.pincode],
    ["Website", company.website],
    ["LinkedIn", company.linkedin_url],
    ["Employee Size", company.employee_size],
    ["Annual Turnover Range", company.annual_turnover_range],
    ["Last Verified", company.last_verified_at]
  ];

  fields.forEach(([label, value]) => {
    if (!value) return;

    const paragraph = document.createElement("p");
    paragraph.textContent = label + ": " + value;
    companyDetailContent.appendChild(paragraph);
  });

  if (company.website) {
    try {
      const url = new URL(company.website);
      if (url.protocol === "https:" || url.protocol === "http:") {
        const link = document.createElement("a");
        link.href = url.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Visit company website";
        link.style.display = "inline-block";
        link.style.marginTop = "12px";
        companyDetailContent.appendChild(link);
      }
    } catch (_) {}
  }

  const saveBtn = document.createElement("button");
  saveBtn.className = "action-btn";
  saveBtn.style.display = "block";
  saveBtn.style.marginTop = "20px";
  saveBtn.textContent = "Save This Lead";
  saveBtn.addEventListener("click", () => saveLead(company.id, saveBtn));

  companyDetailContent.appendChild(saveBtn);

  companyDetailModal.style.display = "block";
}

el("closeDetailBtn").addEventListener("click", () => {
  companyDetailModal.style.display = "none";
});

companyDetailModal.addEventListener("click", event => {
  if (event.target === companyDetailModal) {
    companyDetailModal.style.display = "none";
  }
});

// 15. SAVE LEAD

async function saveLead(companyId, button) {
  if (button) setLoading(button, true, "Saving...");

  try {
    const { data: userData, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError) throw userError;

    const user = userData.user;

    if (!user) {
      throw new Error("Please log in again to save leads.");
    }

    const { error } = await supabaseClient
      .from("disha_saved_leads")
      .upsert(
        {
          user_id: user.id,
          company_id: companyId,
          lead_status: "new"
        },
        {
          onConflict: "user_id,company_id",
          ignoreDuplicates: true
        }
      );

    if (error) throw error;

    if (button) button.textContent = "Saved";

    directoryStatus.textContent =
      "Company saved to your leads successfully.";

    await refreshStatistics();
  } catch (error) {
    alert("Unable to save lead: " + error.message);
  } finally {
    if (button && button.textContent !== "Saved") {
      setLoading(button, false);
    }
  }
}

// 16. LOAD SAVED LEADS

async function loadSavedLeads() {
  savedLeadsStatus.textContent = "Loading your saved leads...";
  savedLeadsResults.replaceChildren();

  try {
    const { data, error } = await supabaseClient
      .from("disha_saved_leads")
      .select(`
        id,
        lead_status,
        notes,
        follow_up_date,
        created_at,
        india_companies (
          id,
          company_name,
          industry,
          city,
          state,
          company_status
        )
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const leads = (data || []).filter(lead => lead.india_companies);

    if (!leads.length) {
      savedLeadsStatus.textContent =
        "You have not saved any companies yet. Explore the directory to add your first lead.";
      return;
    }

    savedLeadsStatus.textContent =
      "You have saved " + leads.length + " companies.";

    leads.forEach(lead => {
      const company = lead.india_companies;
      const card = createCompanyCard(company, true);

      const leadInfo = document.createElement("p");
      leadInfo.textContent =
        "Lead status: " + (lead.lead_status || "new");

      card.appendChild(leadInfo);
      savedLeadsResults.appendChild(card);
    });
  } catch (error) {
    savedLeadsStatus.textContent =
      "Unable to load saved leads: " + error.message;
  }
}

// 17. DASHBOARD STATISTICS

async function refreshStatistics() {
  try {
    const { count: companies, error: companyError } =
      await supabaseClient
        .from("india_companies")
        .select("id", { count: "exact", head: true })
        .eq("verification_status", "approved");

    if (companyError) throw companyError;

    companyCount.textContent = companies || 0;

    const { data: leads, error: leadsError } =
      await supabaseClient
        .from("disha_saved_leads")
        .select("id,follow_up_date");

    if (leadsError) throw leadsError;

    leadCount.textContent = leads.length;

    const today = new Date().toISOString().slice(0, 10);

    followupCount.textContent = leads.filter(lead =>
      lead.follow_up_date && lead.follow_up_date <= today
    ).length;
  } catch (error) {
    console.error("Statistics error:", error.message);
  }
}

// ============================================
// 18. PROFESSIONAL PROFILE MODULE
// ============================================

// Convert comma-separated text into an array

function profileTextToArray(value) {
  return value
    .split(",")
    .map(item => item.trim())
    .filter(Boolean);
}

// Convert an array into comma-separated text

function profileArrayToText(value) {
  return Array.isArray(value) ? value.join(", ") : "";
}

// Read checked meeting preferences

function getSelectedMeetingTypes() {
  return Array.from(
    document.querySelectorAll(
      'input[name="profileMeetingType"]:checked'
    )
  ).map(input => input.value);
}

// Restore checked meeting preferences

function setSelectedMeetingTypes(values) {
  const selected = Array.isArray(values) ? values : [];

  document.querySelectorAll(
    'input[name="profileMeetingType"]'
  ).forEach(input => {
    input.checked = selected.includes(input.value);
  });
}

// Clear the form

function clearProfessionalProfileForm() {
  professionalProfileForm.reset();

  el("profileVisibility").value = "public";
  el("profileDiscoveryEnabled").checked = true;

  setSelectedMeetingTypes([]);

  setProfileStatus(
    "No professional profile found. Complete the form and save your profile."
  );
}

// Load the logged-in member's profile

async function loadProfessionalProfile() {
  setProfileStatus("Loading your professional profile...");

  try {
    const { data: userData, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError) throw userError;

    const user = userData.user;

    if (!user) {
      throw new Error("Please log in again.");
    }

    const { data: profile, error } = await supabaseClient
      .from("disha_professional_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw error;

    if (!profile) {
      clearProfessionalProfileForm();

      el("profileFullName").value =
        user.user_metadata?.full_name || "";

      setProfileStatus(
        "Your professional profile has not been created yet. Complete the form and save it."
      );

      return;
    }

    // Populate saved profile details

    el("profileFullName").value = profile.full_name || "";
    el("profileDesignation").value =
      profile.professional_designation || "";

    el("profileAccountType").value =
      profile.account_type || "";

    el("profileIndustry").value = profile.industry || "";
    el("profileCompany").value = profile.company_name || "";
    el("profileCity").value = profile.city || "";
    el("profileState").value = profile.state || "";

    el("profileSkills").value =
      profileArrayToText(profile.skills);

    el("profileIntroduction").value =
      profile.professional_introduction || "";

    el("profileInterests").value =
      profileArrayToText(profile.professional_interests);

    el("profileVisibility").value =
      profile.profile_visibility || "public";

    el("profileDiscoveryEnabled").checked =
      profile.discovery_enabled !== false;

    setSelectedMeetingTypes(profile.preferred_meeting_types);

    const verificationMessage =
      profile.verification_status === "approved"
        ? "Approved"
        : profile.verification_status === "rejected"
          ? "Rejected"
          : "Pending approval";

    setProfileStatus(
      "Your profile is loaded. Verification status: " +
      verificationMessage +
      ". You can update your professional details."
    );

  } catch (error) {
    console.error("Professional profile loading error:", error);

    setProfileStatus(
      "Unable to load profile: " + error.message,
      true
    );
  }
}

// Save or update the logged-in member's profile

professionalProfileForm.addEventListener("submit", async event => {
  event.preventDefault();

  const fullName = el("profileFullName").value.trim();
  const accountType = el("profileAccountType").value;

  if (fullName.length < 2) {
    setProfileStatus("Please enter your full name.", true);
    return;
  }

  if (!accountType) {
    setProfileStatus("Please select your primary account type.", true);
    return;
  }

  const button = saveProfessionalProfileBtn;

  setLoading(button, true, "Saving profile...");
  setProfileStatus("Saving your professional profile...");

  try {
    const { data: userData, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError) throw userError;

    const user = userData.user;

    if (!user) {
      throw new Error("Your session has expired. Please log in again.");
    }

    const profileData = {
      full_name: fullName,

      professional_designation:
        el("profileDesignation").value.trim() || null,

      account_type: accountType,

      industry:
        el("profileIndustry").value.trim() || null,

      company_name:
        el("profileCompany").value.trim() || null,

      city:
        el("profileCity").value.trim() || null,

      state:
        el("profileState").value.trim() || null,

      skills: profileTextToArray(
        el("profileSkills").value
      ),

      professional_introduction:
        el("profileIntroduction").value.trim() || null,

      preferred_meeting_types:
        getSelectedMeetingTypes(),

      professional_interests:
        profileTextToArray(el("profileInterests").value),

      profile_visibility:
        el("profileVisibility").value,

      discovery_enabled:
        el("profileDiscoveryEnabled").checked,

      updated_at: new Date().toISOString()
    };

    // Check whether this member already has a profile

    const { data: existingProfile, error: checkError } =
      await supabaseClient
        .from("disha_professional_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

    if (checkError) throw checkError;

    if (existingProfile) {

      // Update the existing profile

      const { error: updateError } = await supabaseClient
        .from("disha_professional_profiles")
        .update(profileData)
        .eq("user_id", user.id);

      if (updateError) throw updateError;

      setProfileStatus(
        "Your professional profile has been updated successfully."
      );

    } else {

      // Create a new profile

      const { error: insertError } = await supabaseClient
        .from("disha_professional_profiles")
        .insert({
          ...profileData,
          user_id: user.id,
          verification_status: "pending",
          account_status: "active"
        });

      if (insertError) throw insertError;

      setProfileStatus(
        "Your professional profile has been created successfully. It is awaiting verification approval."
      );
    }

  } catch (error) {
    console.error("Professional profile saving error:", error);

    setProfileStatus(
      "Unable to save profile: " + error.message,
      true
    );

  } finally {
    setLoading(button, false);
  }
});

// 19. INITIAL READY MESSAGE

console.log(
  "Disha Professional Connect and Business Navigator loaded successfully."
);
