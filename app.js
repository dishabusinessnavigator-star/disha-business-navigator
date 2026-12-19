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
const profilePhotoInput = el("profilePhotoInput");
const profilePhotoPreview = el("profilePhotoPreview");
const profilePhotoStatus = el("profilePhotoStatus");
const viewMyProfileBtn = el("viewMyProfileBtn");
const profilePreviewPanel = el("profilePreviewPanel");
const profilePreviewContent = el("profilePreviewContent");
const profilePreviewPrivacyNote = el("profilePreviewPrivacyNote");
const backToEditProfileBtn = el("backToEditProfileBtn");

let selectedProfilePhoto = null;
let savedProfilePhotoPath = null;

const PROFILE_PHOTO_BUCKET = "profile-photos";
const PROFILE_PAGE_KEY = "dishaCurrentPage";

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
// Remember the last page visited by the logged-in user.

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
  if (!Object.prototype.hasOwnProperty.call(views, viewName)) {
    console.error("Unknown Disha view:", viewName);
    return;
  }

  const targetView = views[viewName];

  if (!targetView) {
    console.error(
      "Disha view is missing. Check the HTML ID for:",
      viewName
    );
    showMessage(
      "The " + viewName + " page is missing from index.html. Please check its HTML ID.",
      true
    );
    return;
  }

  Object.entries(views).forEach(([name, section]) => {
    if (section) {
      section.style.display = name === viewName ? "block" : "none";
    }
  });

  try {
    localStorage.setItem(PROFILE_PAGE_KEY, viewName);
  } catch (storageError) {
    console.warn("Could not remember the selected page:", storageError);
  }

  if (profilePreviewPanel && viewName === "profile") {
    profilePreviewPanel.style.display = "none";
  }

  Object.entries(navButtons).forEach(([name, button]) => {
    if (button) {
      button.classList.toggle("active", name === viewName);
      button.setAttribute(
        "aria-current",
        name === viewName ? "page" : "false"
      );
    }
  });

  if (viewName === "directory") {
    loadFilterOptions();
  } else if (viewName === "saved") {
    loadSavedLeads();
  } else if (viewName === "profile") {
    loadProfessionalProfile();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function bindNavigationButton(button, viewName) {
  if (!button) {
    console.warn("Navigation button not found:", viewName);
    return;
  }

  button.addEventListener("click", event => {
    event.preventDefault();
    showView(viewName);
  });
}

bindNavigationButton(navButtons.dashboard, "dashboard");
bindNavigationButton(navButtons.directory, "directory");
bindNavigationButton(navButtons.saved, "saved");
bindNavigationButton(navButtons.profile, "profile");

const goToDirectoryBtn = el("goToDirectoryBtn");

if (goToDirectoryBtn) {
  goToDirectoryBtn.addEventListener("click", event => {
    event.preventDefault();
    showView("directory");
  });
}

const goToSavedLeadsBtn = el("goToSavedLeadsBtn");

if (goToSavedLeadsBtn) {
  goToSavedLeadsBtn.addEventListener("click", event => {
    event.preventDefault();
    showView("saved");
  });
}

const refreshSavedLeadsBtn = el("refreshSavedLeadsBtn");

if (refreshSavedLeadsBtn) {
  refreshSavedLeadsBtn.addEventListener("click", event => {
    event.preventDefault();
    loadSavedLeads();
  });
}

// 9. AUTHENTICATION SCREEN

function showDashboard() {
  authSection.style.display = "none";
  appSection.style.display = "block";
  logoutBtn.style.display = "inline-block";

  let lastPage = "dashboard";

  try {
    const rememberedPage = localStorage.getItem(PROFILE_PAGE_KEY);

    if (
      rememberedPage &&
      Object.prototype.hasOwnProperty.call(views, rememberedPage)
    ) {
      lastPage = rememberedPage;
    }
  } catch (storageError) {
    console.warn("Could not restore the selected page:", storageError);
  }

  showView(lastPage);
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

  if (data.session) {
    showDashboard();
  } else {
    showLogin();
  }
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
      .eq("verification_status", "approved");

    if (error) throw error;

    const industries = [...new Set(
      data.map(row => row.industry).filter(Boolean)
    )].sort();

    const cities = [...new Set(
      data.map(row => row.city).filter(Boolean)
    )].sort();

    const states = [...new Set(
      data.map(row => row.state).filter(Boolean)
    )].sort();

    industries.forEach(value => {
      const option = document.createElement("option");
      option.value = value;
             option.textContent = value;
      industryFilter.appendChild(option);
    });

    cities.forEach(value => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      cityFilter.appendChild(option);
    });

    states.forEach(value => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      stateFilter.appendChild(option);
    });

    filterOptionsLoaded = true;

  } catch (error) {
    console.error("Filter loading error:", error.message);
  }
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
  directoryStatus.textContent = "Search the directory to discover companies.";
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
    directoryStatus.textContent = "Search error: " + error.message;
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
  selectedProfilePhoto = null;
  savedProfilePhotoPath = null;
  if (profilePhotoInput) profilePhotoInput.value = "";
  if (profilePhotoPreview) profilePhotoPreview.removeAttribute("src");
  if (profilePhotoStatus) profilePhotoStatus.textContent = "Add a clear professional photograph.";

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

    selectedProfilePhoto = null;
         savedProfilePhotoPath = profile.profile_photo_url || null;
    if (profilePhotoInput) profilePhotoInput.value = "";

    if (profilePhotoPreview) {
      if (savedProfilePhotoPath) {
        const { data: photoData, error: photoError } =
          await supabaseClient.storage
            .from(PROFILE_PHOTO_BUCKET)
            .createSignedUrl(savedProfilePhotoPath, 3600);

        if (photoError) {
          console.warn(
            "Could not create profile photo preview URL:",
            photoError.message
          );
          profilePhotoPreview.removeAttribute("src");
        } else {
          profilePhotoPreview.src = photoData.signedUrl;
        }
      } else {
        profilePhotoPreview.removeAttribute("src");
      }
    }

    if (profilePhotoStatus) {
      profilePhotoStatus.textContent = savedProfilePhotoPath
        ? "Your saved profile picture is loaded."
        : "No profile picture uploaded yet.";
    }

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

// Profile picture selection and local preview

if (profilePhotoInput) {
  profilePhotoInput.addEventListener("change", () => {
    const file = profilePhotoInput.files && profilePhotoInput.files[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      profilePhotoInput.value = "";
      selectedProfilePhoto = null;

      if (profilePhotoStatus) {
        profilePhotoStatus.textContent =
          "Please choose a JPG, PNG or WEBP image.";
      }

      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      profilePhotoInput.value = "";
      selectedProfilePhoto = null;

      if (profilePhotoStatus) {
        profilePhotoStatus.textContent =
          "Image must be 5 MB or smaller.";
      }

      return;
    }

    selectedProfilePhoto = file;

    if (profilePhotoPreview) {
      const localPreviewUrl = URL.createObjectURL(file);
      profilePhotoPreview.src = localPreviewUrl;
      profilePhotoPreview.onload = () =>
        URL.revokeObjectURL(localPreviewUrl);
    }

    if (profilePhotoStatus) {
      profilePhotoStatus.textContent =
        "Photo selected. Tap Save Professional Profile to upload and save it.";
    }
  });
}

// Create a temporary secure URL after the profile row exists.

async function getProfilePhotoUrl(path) {
  if (!path) return "";

  const { data, error } = await supabaseClient.storage
    .from(PROFILE_PHOTO_BUCKET)
    .createSignedUrl(path, 3600);

  if (error) throw error;

  return data.signedUrl;
}

// Save or update the logged-in member's profile

if (professionalProfileForm) {
  professionalProfileForm.addEventListener("submit", async event => {
    event.preventDefault();

    const fullName = el("profileFullName").value.trim();
    const accountType = el("profileAccountType").value;

    if (fullName.length < 2) {
      setProfileStatus("Please enter your full name.", true);
      return;
    }

    if (!accountType) {
      setProfileStatus(
        "Please select your primary account type.",
        true
      );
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
        throw new Error(
          "Your session has expired. Please log in again."
        );
      }

      // Upload a newly selected photo first.
      // The database stores only its storage path.

      let photoPathToSave = savedProfilePhotoPath;

      if (selectedProfilePhoto) {
        const extension = selectedProfilePhoto.name
          .split(".")
          .pop()
          .toLowerCase();

        const safeExtension = [
          "jpg",
          "jpeg",
          "png",
          "webp"
        ].includes(extension) ? extension : "jpg";

        const filePath =
          user.id + "/profile-" + Date.now() + "." + safeExtension;

        if (profilePhotoStatus) {
          profilePhotoStatus.textContent =
            "Uploading your profile picture...";
        }

        const { error: uploadError } =
          await supabaseClient.storage
            .from(PROFILE_PHOTO_BUCKET)
            .upload(filePath, selectedProfilePhoto, {
              cacheControl: "3600",
              upsert: false,
              contentType: selectedProfilePhoto.type
            });

        if (uploadError) throw uploadError;

        photoPathToSave = filePath;
      }

      const profileData = {
        full_name: fullName,
        profile_photo_url: photoPathToSave || null,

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

        const { error: updateError } =
          await supabaseClient
            .from("disha_professional_profiles")
            .update(profileData)
            .eq("user_id", user.id);

        if (updateError) throw updateError;

        setProfileStatus(
          "Your professional profile has been updated successfully."
        );

      } else {
        // Create a new profile

        const { error: insertError } =
          await supabaseClient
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

      savedProfilePhotoPath = photoPathToSave;
      selectedProfilePhoto = null;

      if (profilePhotoInput) {
        profilePhotoInput.value = "";
      }

      if (savedProfilePhotoPath && profilePhotoPreview) {
        profilePhotoPreview.src =
          await getProfilePhotoUrl(savedProfilePhotoPath);
      }

      if (profilePhotoStatus) {
        profilePhotoStatus.textContent = savedProfilePhotoPath
          ? "Profile picture uploaded and saved successfully."
          : "No profile picture uploaded.";
      }

    } catch (error) {
      console.error(
        "Professional profile saving error:",
        error
      );

      setProfileStatus(
        "Unable to save profile: " + error.message,
        true
      );

    } finally {
      setLoading(button, false);
    }
  });

} else {
  console.warn(
    "Professional profile form not found. Check index.html for id=professionalProfileForm."
  );
}
// Profile preview: show the information currently saved/entered in the form.

function addPreviewText(parent, text, className) {
  const node = document.createElement("p");

  if (className) node.className = className;

  node.textContent = text || "";
  parent.appendChild(node);

  return node;
}

function addPreviewSection(parent, heading, value) {
  if (!value) return;

  const section = document.createElement("div");
  section.className = "public-profile-section";

  const title = document.createElement("h4");
  title.textContent = heading;

  const body = document.createElement("p");
  body.textContent = value;

  section.append(title, body);
  parent.appendChild(section);
}

async function showProfilePreview() {
  if (!profilePreviewPanel || !profilePreviewContent) return;

  profilePreviewContent.replaceChildren();

  if (profilePreviewPrivacyNote) {
    profilePreviewPrivacyNote.textContent =
      el("profileVisibility").value === "public" &&
      el("profileDiscoveryEnabled").checked
        ? "Your profile is set to Public and discovery is enabled. This preview shows the profile information you have entered."
        : "Your profile is currently private or discovery is disabled. Other users may not be able to discover it.";
  }

  const card = document.createElement("div");
  card.className = "public-profile-card";

  const cover = document.createElement("div");
  cover.className = "public-profile-cover";

  const main = document.createElement("div");
  main.className = "public-profile-main";

  const photo = document.createElement("img");
  photo.className = "public-profile-photo";
  photo.alt = "Professional profile photo";

  if (profilePhotoPreview && profilePhotoPreview.src) {
    photo.src = profilePhotoPreview.src;
  }

  const name = document.createElement("h3");
  name.textContent =
    el("profileFullName").value.trim() || "Your Name";

  const designation = el("profileDesignation").value.trim();
  const accountType = el("profileAccountType").value;
  const company = el("profileCompany").value.trim();

  const cityState = [
    el("profileCity").value.trim(),
    el("profileState").value.trim()
  ].filter(Boolean).join(", ");

  addPreviewText(
    main,
    [
      designation,
      accountType,
      company
    ]
      .filter(Boolean)
      .join(" • "),
    "public-profile-meta"
  );

  addPreviewText(
    main,
    cityState,
    "public-profile-meta"
  );

  main.prepend(name);
  main.prepend(photo);

  card.append(cover, main);

  addPreviewSection(
    main,
    "About",
    el("profileIntroduction").value.trim()
  );

  addPreviewSection(
    main,
    "Skills and Expertise",
    el("profileSkills").value.trim()
  );

  addPreviewSection(
    main,
    "Professional Interests",
    el("profileInterests").value.trim()
  );

  addPreviewSection(
    main,
    "Preferred Meeting Types",
    getSelectedMeetingTypes().join(", ")
  );

  profilePreviewContent.appendChild(card);

  profilePreviewPanel.style.display = "block";

  profilePreviewPanel.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

if (viewMyProfileBtn) {
  viewMyProfileBtn.addEventListener(
    "click",
    showProfilePreview
  );
}

if (backToEditProfileBtn) {
  backToEditProfileBtn.addEventListener("click", () => {
    if (profilePreviewPanel) {
      profilePreviewPanel.style.display = "none";
    }

    if (professionalProfileForm) {
      professionalProfileForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  });
}

// 19. INITIAL READY MESSAGE

console.log(
  "Disha Professional Connect and Business Navigator loaded successfully."
);

// ============================================
// ============================================
// SHARED BLOCKING HELPERS
// Requires public.disha_user_blocks and its RLS policies.
// ============================================
async function getDishaBlockedUserIds(currentUserId) {
  const { data, error } = await supabaseClient
    .from("disha_user_blocks")
    .select("blocked_by,blocked_user_id")
    .or("blocked_by.eq." + currentUserId + ",blocked_user_id.eq." + currentUserId);
  if (error) throw error;
  const ids = new Set();
  (data || []).forEach(row => {
    if (row.blocked_by === currentUserId) ids.add(row.blocked_user_id);
    if (row.blocked_user_id === currentUserId) ids.add(row.blocked_by);
  });
  return ids;
   }

async function blockDishaUser(otherUserId) {
  const { data, error: authError } = await supabaseClient.auth.getUser();
  if (authError) throw authError;
  if (!data.user) throw new Error("Please log in again.");
  if (!otherUserId || otherUserId === data.user.id) {
    throw new Error("You cannot block this account.");
  }
  const { error } = await supabaseClient
    .from("disha_user_blocks")
    .upsert(
      { blocked_by: data.user.id, blocked_user_id: otherUserId },
      { onConflict: "blocked_by,blocked_user_id", ignoreDuplicates: true }
    );
  if (error) throw error;
}

// 20. DISHA PROFESSIONAL DISCOVERY
// ============================================

(function setupDishaDiscovery() {
  const mainNav = document.querySelector(".main-nav");

  if (!mainNav || !views || !navButtons) {
    console.error("Disha navigation is not available.");
    return;
  }

  // Create Discover navigation button
  const discoverNavButton = document.createElement("button");
  discoverNavButton.type = "button";
  discoverNavButton.id = "navDiscover";
  discoverNavButton.textContent = "Discover Professionals";

  const profileNavButton = navButtons.profile;

  if (profileNavButton) {
    mainNav.insertBefore(discoverNavButton, profileNavButton);
  } else {
    mainNav.appendChild(discoverNavButton);
  }

  // Create Discover page
  const discoverView = document.createElement("section");
  discoverView.id = "discoverView";
  discoverView.style.display = "none";

  discoverView.innerHTML = `
    <div class="section-card">
      <h3>Discover Professionals</h3>
      <p>Meet business owners, founders, executives, consultants,
      recruiters, investors and other professionals.</p>

      <input
        id="dishaDiscoverSearch"
        class="filter-control"
        type="search"
        placeholder="Search by name, profession, company or city"
        style="margin-top:15px;"
      >

      <p id="dishaDiscoverStatus" class="status-note">
        Discovering professionals...
      </p>

      <div id="dishaDiscoverResults" class="results-grid"></div>
    </div>
  `;

  const dashboardView = views.dashboard;

  if (dashboardView && dashboardView.parentNode) {
    dashboardView.parentNode.insertBefore(
      discoverView,
      dashboardView
    );
  } else {
    appSection.appendChild(discoverView);
  }

  // Add Discover to the existing navigation system
  views.discover = discoverView;
  navButtons.discover = discoverNavButton;

  // Open Discover directly. This avoids relying on an older navigation
  // listener and ensures the dynamically-created view is displayed.
  discoverNavButton.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();

    Object.values(views).forEach(section => {
      if (section) section.style.display = "none";
    });

    discoverView.style.display = "block";

    Object.values(navButtons).forEach(button => {
      if (button) {
        button.classList.remove("active");
        button.setAttribute("aria-current", "false");
      }
    });

    discoverNavButton.classList.add("active");
    discoverNavButton.setAttribute("aria-current", "page");

    try {
      localStorage.setItem(PROFILE_PAGE_KEY, "discover");
    } catch (storageError) {
      console.warn("Could not remember Discover page:", storageError);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    loadDishaDiscoverProfiles();
  });

  // Discovery card styling
  const discoveryStyle = document.createElement("style");

  discoveryStyle.textContent = `
    .disha-professional-card {
      background: white;
      border: 1px solid #dce5ee;
      border-radius: 15px;
      padding: 20px;
      box-shadow: 0 5px 18px rgba(16,42,67,.07);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .disha-professional-photo {
      width: 94px;
      height: 94px;
      border-radius: 50%;
      object-fit: cover;
      background: #eaf0f6;
      border: 3px solid #eaf0f6;
      align-self: center;
    }

    .disha-professional-card h4 {
      text-align: center;
      color: #102a43;
      font-size: 18px;
    }

    .disha-professional-card p {
      color: #627d98;
      font-size: 13px;
      line-height: 1.6;
      overflow-wrap: anywhere;
    }

    .disha-professional-actions {
      display: flex;
      gap: 9px;
      margin-top: auto;
    }

    .disha-professional-actions button {
      flex: 1;
      border: 0;
      border-radius: 8px;
      padding: 11px 8px;
      font-weight: bold;
      cursor: pointer;
    }

    .disha-connect-button {
      background: #087eaf;
      color: white;
    }

    .disha-pass-button {
      background: #eaf0f6;
      color: #334e68;
    }

    .disha-block-button {
      background: #b42318;
      color: white;
    }
  `;

  document.head.appendChild(discoveryStyle);

  const discoverStatus = document.getElementById(
    "dishaDiscoverStatus"
  );

  const discoverResults = document.getElementById(
    "dishaDiscoverResults"
  );

  const discoverSearch = document.getElementById(
    "dishaDiscoverSearch"
  );

  let discoveredProfiles = [];

  function addDiscoveryText(parent, value) {
    if (!value) return;

    const paragraph = document.createElement("p");
    paragraph.textContent = value;
    parent.appendChild(paragraph);
  }

  function profileSearchText(profile) {
    return [
      profile.full_name,
      profile.professional_designation,
      profile.account_type,
      profile.company_name,
      profile.industry,
      profile.city,
      profile.state,
      profile.professional_introduction,
      ...(profile.skills || []),
      ...(profile.professional_interests || [])
    ].filter(Boolean).join(" ").toLowerCase();
  }

  function renderDishaDiscoverProfiles() {
    const keyword = discoverSearch.value.trim().toLowerCase();

    discoverResults.replaceChildren();

    const filteredProfiles = discoveredProfiles.filter(profile =>
      profileSearchText(profile).includes(keyword)
    );

    if (!filteredProfiles.length) {
      discoverStatus.textContent =
        keyword
          ? "No professionals match your search."
          : "No public professional profiles are available yet.";

      return;
    }

    discoverStatus.textContent =
      "Showing " + filteredProfiles.length + " professionals.";

    filteredProfiles.forEach(profile => {
      const card = document.createElement("article");
      card.className = "disha-professional-card";

      const photo = document.createElement("img");
      photo.className = "disha-professional-photo";
      photo.alt = "Professional profile picture";
      photo.src =
        "data:image/svg+xml," +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100%" height="100%" fill="#eaf0f6"/><circle cx="50" cy="36" r="19" fill="#9fb3c8"/><path d="M15 100c2-25 17-37 35-37s33 12 35 37" fill="#9fb3c8"/></svg>'
        );

      card.appendChild(photo);

      const name = document.createElement("h4");
      name.textContent = profile.full_name || "Professional";
      card.appendChild(name);

      addDiscoveryText(
        card,
        [
          profile.professional_designation,
          profile.account_type
        ].filter(Boolean).join(" • ")
      );

      addDiscoveryText(
        card,
        [
          profile.company_name,
          profile.industry
        ].filter(Boolean).join(" • ")
      );

      addDiscoveryText(
        card,
        [profile.city, profile.state]
          .filter(Boolean).join(", ")
      );

      addDiscoveryText(
        card,
        profile.professional_introduction
      );

      if (profile.skills?.length) {
        addDiscoveryText(
          card,
          "Skills: " + profile.skills.join(", ")
        );
      }

      if (profile.professional_interests?.length) {
        addDiscoveryText(
          card,
          "Interests: " +
          profile.professional_interests.join(", ")
        );
      }

      if (profile.preferred_meeting_types?.length) {
        addDiscoveryText(
          card,
          "Open to: " +
          profile.preferred_meeting_types.join(", ")
        );
      }

      // Load the profile photo securely
      if (profile.profile_photo_url) {
        supabaseClient.storage
          .from(PROFILE_PHOTO_BUCKET)
          .createSignedUrl(profile.profile_photo_url, 3600)
          .then(({ data, error }) => {
            if (!error && data?.signedUrl) {
              photo.src = data.signedUrl;
            }
          })
          .catch(error => {
            console.warn("Profile photo could not load:", error);
          });
      }

      const actions = document.createElement("div");
      actions.className = "disha-professional-actions";

      const passButton = document.createElement("button");
      passButton.className = "disha-pass-button";
      passButton.textContent = "Pass";

      passButton.addEventListener("click", () => {
        discoveredProfiles = discoveredProfiles.filter(
          item => item.user_id !== profile.user_id
        );

        renderDishaDiscoverProfiles();
      });

      const connectButton = document.createElement("button");
      connectButton.className = "disha-connect-button";
      connectButton.textContent = "Connect";

      connectButton.addEventListener("click", async () => {
        connectButton.disabled = true;
        connectButton.textContent = "Sending...";

        try {
          const { data: userData, error: userError } =
            await supabaseClient.auth.getUser();

          if (userError) throw userError;

          const currentUser = userData.user;

          if (!currentUser) {
            throw new Error("Please log in again.");
          }

          const { data: existing, error: existingError } =
            await supabaseClient
              .from("disha_connection_requests")
              .select("id,status")
              .eq("requester_id", currentUser.id)
              .eq("recipient_id", profile.user_id)
              .maybeSingle();

          if (existingError) throw existingError;

          if (existing) {
            connectButton.textContent =
              existing.status === "accepted"
                ? "Connected"
                : "Request Sent";

            return;
          }

          const { error: insertError } =
            await supabaseClient
              .from("disha_connection_requests")
              .insert({
                requester_id: currentUser.id,
                recipient_id: profile.user_id,
                status: "pending"
              });

          if (insertError) {
            if (insertError.code === "23505") {
              connectButton.textContent = "Request Sent";
              return;
            }

            throw insertError;
          }

          connectButton.textContent = "Request Sent";
          discoverStatus.textContent =
            "Connection request sent to " +
            profile.full_name + ".";

        } catch (error) {
          console.error("Connection request error:", error);

          connectButton.disabled = false;
          connectButton.textContent = "Connect";

          discoverStatus.textContent =
            "Could not send request: " + error.message;
        }
      });

      const blockButton = document.createElement("button");
      blockButton.type = "button";
      blockButton.className = "disha-block-button";
      blockButton.textContent = "Block";
      blockButton.addEventListener("click", async () => {
        if (!window.confirm("Block this professional? They will be hidden from your discovery and network lists.")) return;
        blockButton.disabled = true;
        blockButton.textContent = "Blocking...";
        try {
          await blockDishaUser(profile.user_id);
          discoveredProfiles = discoveredProfiles.filter(
            item => item.user_id !== profile.user_id
          );
          renderDishaDiscoverProfiles();
          discoverStatus.textContent = "Professional blocked successfully.";
        } catch (error) {
          blockButton.disabled = false;
          blockButton.textContent = "Block";
          discoverStatus.textContent = "Unable to block: " + error.message;
        }
      });
      actions.append(passButton, connectButton, blockButton);
      card.appendChild(actions);

      discoverResults.appendChild(card);
    });
  }

  async function loadDishaDiscoverProfiles() {
    discoverStatus.textContent =
      "Loading public professional profiles...";

    discoverResults.replaceChildren();

    try {
      const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

      if (userError) throw userError;

      const currentUser = userData.user;

      if (!currentUser) {
        throw new Error("Please log in again.");
      }

      const blockedUserIds = await getDishaBlockedUserIds(currentUser.id);

      // First find everyone who already has an accepted connection
      // with the logged-in user, regardless of who sent the request.
      const { data: acceptedRequests, error: connectionError } =
        await supabaseClient
          .from("disha_connection_requests")
          .select("requester_id, recipient_id")
          .eq("status", "accepted")
          .or(
            "requester_id.eq." + currentUser.id +
            ",recipient_id.eq." + currentUser.id
          );

      if (connectionError) throw connectionError;

      const connectedUserIds = new Set();

      (acceptedRequests || []).forEach(request => {
        if (request.requester_id !== currentUser.id) {
          connectedUserIds.add(request.requester_id);
        }

        if (request.recipient_id !== currentUser.id) {
          connectedUserIds.add(request.recipient_id);
        }
      });

      // Load public, active and discoverable profiles.
      const { data, error } = await supabaseClient
        .from("disha_professional_profiles")
               .select(`
          user_id,
          full_name,
          profile_photo_url,
          professional_designation,
          account_type,
          industry,
          company_name,
          city,
          state,
          skills,
          professional_introduction,
          preferred_meeting_types,
          professional_interests
        `)
        .eq("profile_visibility", "public")
               .eq("discovery_enabled", true)
        .eq("account_status", "active")
        .neq("user_id", currentUser.id)
        .limit(100);

      if (error) throw error;

      // Exclude accepted connections from Discover.
      // This works for both incoming and outgoing accepted requests.
      const uniqueProfiles = new Map();

      (data || []).forEach(profile => {
        if (
          profile.user_id &&
          !connectedUserIds.has(profile.user_id) &&
          !blockedUserIds.has(profile.user_id) &&
          !uniqueProfiles.has(profile.user_id)
        ) {
          uniqueProfiles.set(profile.user_id, profile);
        }
      });

      discoveredProfiles = Array.from(uniqueProfiles.values());

      renderDishaDiscoverProfiles();

      if (!discoveredProfiles.length) {
        discoverStatus.textContent =
          "No new professionals found. Check again later.";
      }

    } catch (error) {
      console.error("Discover professionals error:", error);

      discoverStatus.textContent =
        "Unable to load professionals: " + error.message;
    }
  }

  discoverSearch.addEventListener(
    "input",
    renderDishaDiscoverProfiles
  );

  console.log("Disha Discover Professionals screen initialized.");
})();

// ============================================
// 21. INCOMING CONNECTION REQUESTS
// ============================================

(function setupIncomingConnectionRequests() {
  const mainNav = document.querySelector(".main-nav");

  if (!mainNav) {
    console.error("Main navigation not found.");
    return;
  }

  // Create navigation button
  const requestsNavButton = document.createElement("button");
  requestsNavButton.type = "button";
  requestsNavButton.id = "navIncomingRequests";
  requestsNavButton.textContent = "Incoming Requests";

  const profileButton = document.getElementById("navProfile");

  if (profileButton) {
    mainNav.insertBefore(requestsNavButton, profileButton);
  } else {
    mainNav.appendChild(requestsNavButton);
  }

  // Create requests page
  const requestsView = document.createElement("section");
  requestsView.id = "incomingRequestsView";
  requestsView.style.display = "none";

  requestsView.innerHTML = `
    <div class="section-card">
      <h3>Incoming Connection Requests</h3>
      <p>Review professionals who want to connect with you.</p>

      <button type="button" id="refreshIncomingRequests">
        Refresh Requests
      </button>

      <p id="incomingRequestsStatus" class="status-note">
        Loading requests...
      </p>

      <div id="incomingRequestsResults" class="results-grid"></div>
    </div>
  `;

  const dashboardView = document.getElementById("dashboardView");

  if (dashboardView && dashboardView.parentNode) {
    dashboardView.parentNode.insertBefore(
      requestsView,
      dashboardView
    );
  } else {
    appSection.appendChild(requestsView);
  }

  // Add the new page to the existing navigation system
  views.incomingRequests = requestsView;
  navButtons.incomingRequests = requestsNavButton;

  const statusElement = requestsView.querySelector(
    "#incomingRequestsStatus"
  );

  const resultsElement = requestsView.querySelector(
    "#incomingRequestsResults"
  );

  const refreshButton = requestsView.querySelector(
    "#refreshIncomingRequests"
  );

  // Navigation
  requestsNavButton.addEventListener("click", event => {
    event.preventDefault();

    showView("incomingRequests");
    loadIncomingConnectionRequests();
  });

  // Card styling
  const style = document.createElement("style");

  style.textContent = `
    .disha-incoming-request-card {
      background: #ffffff;
      border: 1px solid #dce5ee;
      border-radius: 14px;
      padding: 18px;
      margin: 12px 0;
      box-shadow: 0 4px 14px rgba(16,42,67,.06);
    }

    .disha-incoming-request-card h4 {
      color: #102a43;
      margin-bottom: 8px;
    }

    .disha-incoming-request-card p {
      color: #486581;
      font-size: 14px;
      line-height: 1.6;
      overflow-wrap: anywhere;
    }

    .disha-request-actions {
      display: flex;
      gap: 10px;
      margin-top: 14px;
    }

    .disha-request-actions button {
      flex: 1;
      border: 0;
      border-radius: 8px;
      padding: 11px;
      font-weight: bold;
      cursor: pointer;
    }

    .disha-accept-request {
      background: #087eaf;
      color: white;
    }

    .disha-decline-request {
      background: #f2f4f7;
      color: #334e68;
    }
  `;

  document.head.appendChild(style);

  // Safely create text fields
  function addRequestText(card, label, value) {
    if (!value) return;

    const paragraph = document.createElement("p");
    paragraph.textContent = label + ": " + value;
    card.appendChild(paragraph);
  }

  // Load incoming requests
  async function loadIncomingConnectionRequests() {
    statusElement.textContent = "Loading incoming requests...";
    resultsElement.replaceChildren();

    try {
      const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

      if (userError) throw userError;

      const currentUser = userData.user;

      if (!currentUser) {
        throw new Error("Please log in again.");
      }

      const { data: requests, error: requestError } =
        await supabaseClient
          .from("disha_connection_requests")
          .select(`
            id,
            requester_id,
            recipient_id,
            status,
            created_at
          `)
          .eq("recipient_id", currentUser.id)
          .eq("status", "pending")
          .order("created_at", { ascending: false });

      if (requestError) throw requestError;

      if (!requests || requests.length === 0) {
        statusElement.textContent =
          "You have no pending incoming connection requests.";
        return;
      }

      // Load sender profiles
      const senderIds = requests.map(request => request.requester_id);

      const { data: profiles, error: profileError } =
        await supabaseClient
          .from("disha_professional_profiles")
          .select(`
            user_id,
            full_name,
            profile_photo_url,
            professional_designation,
            account_type,
            industry,
            company_name,
            city,
            state,
            skills,
            professional_introduction
          `)
          .in("user_id", senderIds);

      if (profileError) throw profileError;

      const profileMap = new Map(
        (profiles || []).map(profile => [
          profile.user_id,
          profile
        ])
      );

      statusElement.textContent =
        "You have " + requests.length +
        " pending incoming connection request(s).";

      requests.forEach(request => {
        const profile = profileMap.get(request.requester_id);

        const card = document.createElement("article");
        card.className = "disha-incoming-request-card";

        const heading = document.createElement("h4");
        heading.textContent =
          profile?.full_name || "Professional";
        card.appendChild(heading);

        if (profile) {
          addRequestText(
            card,
            "Designation",
            profile.professional_designation
          );

          addRequestText(
            card,
            "Account type",
            profile.account_type
          );

          addRequestText(
            card,
            "Company",
            profile.company_name
          );

          addRequestText(
            card,
            "Industry",
            profile.industry
          );

          addRequestText(
            card,
            "Location",
            [profile.city, profile.state]
              .filter(Boolean)
              .join(", ")
          );

          addRequestText(
            card,
            "Introduction",
            profile.professional_introduction
          );

          addRequestText(
            card,
            "Skills",
            Array.isArray(profile.skills)
              ? profile.skills.join(", ")
              : ""
          );

          // Secure profile photo
          if (profile.profile_photo_url) {
            const photo = document.createElement("img");

            photo.alt = "Professional photograph";
            photo.style.width = "76px";
            photo.style.height = "76px";
            photo.style.objectFit = "cover";
            photo.style.borderRadius = "50%";
            photo.style.display = "block";
            photo.style.marginBottom = "12px";

            supabaseClient.storage
              .from(PROFILE_PHOTO_BUCKET)
              .createSignedUrl(profile.profile_photo_url, 3600)
              .then(({ data, error }) => {
                if (!error && data?.signedUrl) {
                  photo.src = data.signedUrl;
                }
              });

            card.prepend(photo);
          }
        } else {
          addRequestText(
            card,
            "Information",
            "The sender's professional profile could not be loaded."
          );
        }

        const actions = document.createElement("div");
        actions.className = "disha-request-actions";

        const acceptButton = document.createElement("button");
        acceptButton.type = "button";
        acceptButton.className = "disha-accept-request";
        acceptButton.textContent = "Accept";

        const declineButton = document.createElement("button");
        declineButton.type = "button";
        declineButton.className = "disha-decline-request";
        declineButton.textContent = "Reject";

        async function updateRequest(newStatus, button) {
          acceptButton.disabled = true;
          declineButton.disabled = true;
          button.textContent = "Please wait...";

          try {
            const { data: userResult, error: authError } =
              await supabaseClient.auth.getUser();

            if (authError) throw authError;

            const user = userResult.user;

            if (!user) {
              throw new Error("Please log in again.");
            }

            const { data: updatedRows, error: updateError } =
              await supabaseClient
                .from("disha_connection_requests")
                .update({
                  status: newStatus
                })
                .eq("id", request.id)
                .eq("recipient_id", user.id)
                .eq("status", "pending")
                .select("id,status");

            if (updateError) throw updateError;

            if (!updatedRows || updatedRows.length === 0) {
              throw new Error(
                "Request was not updated. It may already have been handled."
              );
            }

            card.remove();

            statusElement.textContent =
              newStatus === "accepted"
                ? "Connection request accepted successfully."
                : "Connection request declined.";

            if (!resultsElement.children.length) {
              statusElement.textContent +=
                " No more pending requests.";
            }

          } catch (error) {
            console.error("Request update error:", error);

            statusElement.textContent =
              "Unable to update request: " + error.message;

            acceptButton.disabled = false;
            declineButton.disabled = false;

            button.textContent =
              newStatus === "accepted" ? "Accept" : "Reject";
          }
        }

        acceptButton.addEventListener("click", () => {
          updateRequest("accepted", acceptButton);
        });

        declineButton.addEventListener("click", () => {
          updateRequest("declined", declineButton);
        });

        actions.append(acceptButton, declineButton);
        card.appendChild(actions);

        resultsElement.appendChild(card);
      });

    } catch (error) {
      console.error("Incoming requests error:", error);

      statusElement.textContent =
        "Unable to load incoming requests: " + error.message;
    }
  }

  refreshButton.addEventListener("click", () => {
    loadIncomingConnectionRequests();
  });

  console.log("Disha Incoming Requests screen initialized.");
})();

/* ============================================
   22. DISHA CONNECTIONS CENTRE
   Incoming, Sent, Accepted and Activity (deduplicated)
   ============================================ */

(function setupDishaConnectionsCentre() {
  const mainNav = document.querySelector(".main-nav");
  if (!mainNav) return;

  // Hide the old standalone Incoming Requests button.
  const oldRequestsButton = document.getElementById(
    "navIncomingRequests"
  );

  if (oldRequestsButton) {
    oldRequestsButton.style.display = "none";
  }

  // Create Connections navigation button.
  const navButton = document.createElement("button");
  navButton.type = "button";
     navButton.id = "navConnections";
  navButton.textContent = "Connections";

  const discoverButton = document.getElementById("navDiscover");

  if (discoverButton) {
    mainNav.insertBefore(navButton, discoverButton);
  } else {
    mainNav.appendChild(navButton);
  }

  // Create Connections page.
  const page = document.createElement("section");
  page.id = "connectionsView";
  page.style.display = "none";

  page.innerHTML = `
    <div class="section-card">
      <h3>My Professional Network</h3>
      <p>Manage your professional connections and networking activity.</p>

      <button type="button" id="findNewConnections"
        style="background:#087eaf;color:white;margin:10px 0;">
        + Find New Connections
      </button>

      <div id="connectionTabs"
        style="display:flex;flex-wrap:wrap;gap:8px;margin:15px 0;">
        <button type="button" data-tab="incoming">Incoming Requests</button>
        <button type="button" data-tab="connections">My Connections</button>
        <button type="button" data-tab="sent">Sent Requests</button>
        <button type="button" data-tab="activity">Activity</button>
      </div>

      <button type="button" id="refreshConnections">
        Refresh
      </button>

      <p id="connectionsStatus" class="status-note">
        Loading your network...
      </p>

      <div id="connectionsResults" class="results-grid"></div>
    </div>
  `;

  const dashboard = document.getElementById("dashboardView");

  if (dashboard && dashboard.parentNode) {
    dashboard.parentNode.insertBefore(page, dashboard);
  } else {
    appSection.appendChild(page);
  }

  views.connections = page;
  navButtons.connections = navButton;

  // Put Account & Privacy at the bottom of the user's Professional Profile,
  // not inside the Connections Centre.
  const profileView = document.getElementById("profileView");
  if (profileView && !document.getElementById("dishaAccountPrivacyPanel")) {
    const accountPrivacyPanel = document.createElement("div");
    accountPrivacyPanel.id = "dishaAccountPrivacyPanel";
    accountPrivacyPanel.style.cssText =
      "margin:18px 0;padding:14px;border:1px solid #f1b7b7;border-radius:10px;";
    accountPrivacyPanel.innerHTML = `
      <h4>Account &amp; Privacy</h4>
      <div style="margin:12px 0;padding:12px;border:1px solid #ddd;border-radius:8px;">
        <h5 style="margin:0 0 8px;">Blocked Users</h5>
        <p>View accounts you have blocked and unblock them whenever you choose.</p>
        <button type="button" id="viewDishaBlockedUsers">View Blocked Users</button>
        <p id="blockedUsersStatus" class="status-note" aria-live="polite"></p>
        <div id="dishaBlockedUsersList"></div>
      </div>
      <p>Deleting your account is permanent and cannot be undone.</p>
      <button type="button" id="deleteDishaAccount" style="background:#b42318;color:white;">
        Delete My Account
      </button>
      <p id="deleteAccountStatus" class="status-note"></p>
    `;
    profileView.appendChild(accountPrivacyPanel);
  } else if (!profileView) {
    console.warn("Professional Profile view not found; Account & Privacy panel was not moved.");
  }

  const status = page.querySelector("#connectionsStatus");
  const results = page.querySelector("#connectionsResults");
  const tabs = page.querySelector("#connectionTabs");
  const deleteAccountButton = document.getElementById("deleteDishaAccount");
  const deleteAccountStatus = document.getElementById("deleteAccountStatus");

  // Load only blocks created by the signed-in user. The existing RLS
  // policies restrict users to their own block records.
  const viewBlockedUsersButton = document.getElementById("viewDishaBlockedUsers");
  const blockedUsersStatus = document.getElementById("blockedUsersStatus");
  const blockedUsersList = document.getElementById("dishaBlockedUsersList");

  async function loadDishaBlockedUsers() {
    if (!blockedUsersStatus || !blockedUsersList) return;
    blockedUsersStatus.textContent = "Loading blocked users...";
    blockedUsersList.replaceChildren();

    try {
      const { data: authData, error: authError } = await supabaseClient.auth.getUser();
      if (authError) throw authError;
      const currentUser = authData.user;
      if (!currentUser) throw new Error("Please log in again.");

      const { data: blockRows, error: blockError } = await supabaseClient
        .from("disha_user_blocks")
        .select("blocked_user_id,created_at")
        .eq("blocked_by", currentUser.id)
        .order("created_at", { ascending: false });
      if (blockError) throw blockError;

      if (!blockRows || blockRows.length === 0) {
        blockedUsersStatus.textContent = "You have not blocked anyone.";
        return;
      }

      const blockedIds = blockRows.map(row => row.blocked_user_id);
      const { data: profiles, error: profileError } = await supabaseClient
        .from("disha_professional_profiles")
        .select("user_id,full_name,professional_designation,company_name")
        .in("user_id", blockedIds);
      if (profileError) throw profileError;

      const profileById = new Map((profiles || []).map(profile => [profile.user_id, profile]));

      blockRows.forEach(blockRow => {
        const profile = profileById.get(blockRow.blocked_user_id);
        const card = document.createElement("div");
        card.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:10px;margin:8px 0;border:1px solid #ddd;border-radius:8px;";

        const details = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = profile?.full_name || "Unavailable professional profile";
        details.appendChild(name);
        const meta = document.createElement("p");
        meta.style.margin = "4px 0 0";
        meta.textContent = [profile?.professional_designation, profile?.company_name].filter(Boolean).join(" • ") || "";
        details.appendChild(meta);

        const unblockButton = document.createElement("button");
        unblockButton.type = "button";
        unblockButton.textContent = "Unblock";
        unblockButton.addEventListener("click", async () => {
          if (!window.confirm("Unblock this professional? They may be able to find and contact you again, subject to your privacy settings.")) return;
          unblockButton.disabled = true;
          unblockButton.textContent = "Unblocking...";
          try {
            const { error: deleteError } = await supabaseClient
              .from("disha_user_blocks")
              .delete()
              .eq("blocked_by", currentUser.id)
              .eq("blocked_user_id", blockRow.blocked_user_id);
            if (deleteError) throw deleteError;
            card.remove();
            if (!blockedUsersList.children.length) {
              blockedUsersStatus.textContent = "You have not blocked anyone.";
            } else {
              blockedUsersStatus.textContent = "Professional unblocked successfully.";
            }
          } catch (error) {
            console.error("Unblock user error:", error);
            unblockButton.disabled = false;
            unblockButton.textContent = "Unblock";
            blockedUsersStatus.textContent = "Unable to unblock: " + error.message;
          }
        });

        card.append(details, unblockButton);
        blockedUsersList.appendChild(card);
      });

      blockedUsersStatus.textContent = "Showing " + blockRows.length + " blocked account(s).";
    } catch (error) {
      console.error("Load blocked users error:", error);
      blockedUsersStatus.textContent = "Unable to load blocked users: " + error.message;
    }
  }

  if (viewBlockedUsersButton) {
    viewBlockedUsersButton.addEventListener("click", async () => {
      viewBlockedUsersButton.disabled = true;
      viewBlockedUsersButton.textContent = "Refreshing...";
      await loadDishaBlockedUsers();
      viewBlockedUsersButton.disabled = false;
      viewBlockedUsersButton.textContent = "Refresh Blocked Users";
    });
  }

  if (deleteAccountButton) {
    deleteAccountButton.addEventListener("click", async () => {
      if (!window.confirm("This permanently deletes your Disha account. Continue?")) return;
      const typed = window.prompt('Type DELETE to confirm permanent account deletion:');
      if (typed !== "DELETE") {
        if (deleteAccountStatus) deleteAccountStatus.textContent = "Account deletion cancelled.";
        return;
      }
      deleteAccountButton.disabled = true;
      deleteAccountButton.textContent = "Deleting account...";
      if (deleteAccountStatus) deleteAccountStatus.textContent = "Contacting secure deletion service...";
      try {
        const { data, error } = await supabaseClient.functions.invoke(
          "disha-delete-account",
          { body: { confirmation: "DELETE" } }
        );
        if (error) throw error;
        if (data?.error) throw new Error(data.error);
        await supabaseClient.auth.signOut();
        alert("Your account deletion request was completed.");
        window.location.reload();
      } catch (error) {
        console.error("Account deletion error:", error);
        if (deleteAccountStatus) {
          deleteAccountStatus.textContent =
            "Account was not deleted: " + error.message +
            ". Deploy and configure the disha-delete-account Edge Function before using this option.";
        }
        deleteAccountButton.disabled = false;
        deleteAccountButton.textContent = "Delete My Account";
      }
    });
  }

  // Remember the selected Connections Centre tab across page refreshes.
  const CONNECTIONS_TAB_KEY = "dishaConnectionsActiveTab";
  const VALID_CONNECTION_TABS = [
    "incoming",
    "connections",
    "sent",
    "activity"
  ];

  let activeTab = "incoming";

  try {
    const savedConnectionsTab = localStorage.getItem(CONNECTIONS_TAB_KEY);

    if (VALID_CONNECTION_TABS.includes(savedConnectionsTab)) {
      activeTab = savedConnectionsTab;
    }
  } catch (storageError) {
    console.warn("Could not restore the selected Connections tab:", storageError);
  }

  // Open Connections.
  navButton.addEventListener("click", event => {
    event.preventDefault();
    showView("connections");
    loadConnections();
  });

  // Find new professionals.
  page.querySelector("#findNewConnections").addEventListener(
    "click",
    () => {
      const discover = document.getElementById("navDiscover");

      if (discover) {
        discover.click();
      } else {
        status.textContent =
          "Discover Professionals is not available.";
      }
    }
  );

  // Tab styling.
   const style = document.createElement("style");

  style.textContent = `
    #connectionTabs button {
      border: 1px solid #dce5ee;
      background: #f2f6fa;
      color: #334e68;
      border-radius: 9px;
      padding: 10px 12px;
      cursor: pointer;
    }

    #connectionTabs button.active {
      background: #087eaf;
      color: white;
      border-color: #087eaf;
    }

    .disha-network-card {
      background: white;
      border: 1px solid #dce5ee;
      border-radius: 13px;
      padding: 16px;
      margin: 12px 0;
      box-shadow: 0 3px 12px rgba(16,42,67,.05);
    }

    .disha-network-card h4 {
      color: #102a43;
      margin-bottom: 8px;
    }

    .disha-network-card p {
      color: #486581;
      font-size: 14px;
      line-height: 1.6;
      overflow-wrap: anywhere;
    }

    .disha-network-card img {
      width: 65px;
      height: 65px;
      border-radius: 50%;
      object-fit: cover;
      margin-bottom: 10px;
    }

    .disha-network-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;
    }
  `;

  document.head.appendChild(style);

  function addText(card, label, value) {
    if (!value) return;

    const p = document.createElement("p");
    p.textContent = label + ": " + value;
    card.appendChild(p);
  }

  function makeButton(label, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", callback);
    return button;
  }

  async function updateRequest(request, newStatus, button) {
    button.disabled = true;
    button.textContent = "Please wait...";

    try {
      const { data: authData, error: authError } =
        await supabaseClient.auth.getUser();

      if (authError) throw authError;

      const user = authData.user;
      if (!user) throw new Error("Please log in again.");

      const { data, error } = await supabaseClient
        .from("disha_connection_requests")
        .update({ status: newStatus })
        .eq("id", request.id)
        .eq("recipient_id", user.id)
        .eq("status", "pending")
        .select("id,status");

      if (error) throw error;

      if (!data || !data.length) {
        throw new Error("Request could not be updated.");
      }

      await loadConnections();

    } catch (error) {
      status.textContent =
        "Unable to update request: " + error.message;

      button.disabled = false;
      button.textContent =
        newStatus === "accepted" ? "Accept" : "Reject";
    }
  }

  async function loadConnections() {
    status.textContent = "Loading your professional network...";
    results.replaceChildren();

    try {
      const { data: authData, error: authError } =
        await supabaseClient.auth.getUser();

      if (authError) throw authError;

      const user = authData.user;
      if (!user) throw new Error("Please log in again.");

      const blockedUserIds = await getDishaBlockedUserIds(user.id);

      const { data: requests, error } = await supabaseClient
        .from("disha_connection_requests")
        .select(`
          id,
          requester_id,
          recipient_id,
          status,
          created_at
        `)
        .or(
          "requester_id.eq." + user.id +
          ",recipient_id.eq." + user.id
        )
        .order("created_at", { ascending: false });

      if (error) throw error;

      const allRequests = requests || [];

      const filteredRequests = allRequests.filter(request => {
        const otherId = request.requester_id === user.id
          ? request.recipient_id
          : request.requester_id;
        if (blockedUserIds.has(otherId)) return false;

        if (activeTab === "incoming") {
          return request.recipient_id === user.id && request.status === "pending";
        }
        if (activeTab === "connections") return request.status === "accepted";
        if (activeTab === "sent") return request.requester_id === user.id;
        return true;
      });

      // Keep only the newest row for each other member, preventing duplicate
      // cards in My Connections and Activity when reciprocal records exist.
      const latestByOtherUser = new Map();
      filteredRequests.forEach(request => {
        const otherId = request.requester_id === user.id
          ? request.recipient_id
          : request.requester_id;
        const previous = latestByOtherUser.get(otherId);
        if (!previous ||
            new Date(request.created_at || 0).getTime() >
            new Date(previous.created_at || 0).getTime()) {
          latestByOtherUser.set(otherId, request);
        }
      });
      const relevantRequests = Array.from(latestByOtherUser.values());

      if (!relevantRequests.length) {
        const messages = {
          incoming: "You have no pending incoming requests.",
          connections: "You have no accepted connections yet.",
          sent: "You have not sent any connection requests yet.",
          activity: "No connection activity is available yet."
        };

        status.textContent = messages[activeTab];
        return;
      }

      const otherUserIds = [
        ...new Set(
          relevantRequests.map(request =>
            request.requester_id === user.id
              ? request.recipient_id
              : request.requester_id
          )
        )
      ];

      const { data: profiles, error: profileError } =
        await supabaseClient
          .from("disha_professional_profiles")
          .select(`
            user_id,
            full_name,
            profile_photo_url,
            professional_designation,
            account_type,
            industry,
            company_name,
            city,
            state
          `)
          .in("user_id", otherUserIds);

      if (profileError) throw profileError;

      const profileMap = new Map(
        (profiles || []).map(profile => [
          profile.user_id,
          profile
        ])
      );

      status.textContent =
        "Showing " + relevantRequests.length +
        " networking record(s).";

      relevantRequests.forEach(request => {
        const otherUserId =
          request.requester_id === user.id
            ? request.recipient_id
            : request.requester_id;

        const profile = profileMap.get(otherUserId);

        const card = document.createElement("article");
        card.className = "disha-network-card";

        if (profile?.profile_photo_url) {
          const photo = document.createElement("img");
          photo.alt = "Professional photograph";

          supabaseClient.storage
            .from(PROFILE_PHOTO_BUCKET)
            .createSignedUrl(profile.profile_photo_url, 3600)
            .then(({ data }) => {
              if (data?.signedUrl) photo.src = data.signedUrl;
            });

          card.appendChild(photo);
        }

        const heading = document.createElement("h4");
        heading.textContent =
          profile?.full_name || "Professional";
        card.appendChild(heading);

        if (profile) {
          addText(card, "Designation",
            profile.professional_designation);
          addText(card, "Account type", profile.account_type);
          addText(card, "Company", profile.company_name);
          addText(card, "Industry", profile.industry);
          addText(card, "Location",
            [profile.city, profile.state].filter(Boolean).join(", "));
        } else {
          addText(card, "Information",
            "Professional profile details are unavailable.");
        }

        const statusLabel = {
          pending: "Pending",
          accepted: "Connected",
          declined: "Declined",
          cancelled: "Cancelled"
        }[request.status] || request.status;

        addText(card, "Request status", statusLabel);

        if (request.created_at) {
          addText(
            card,
            "Request date",
            new Date(request.created_at).toLocaleString()
          );
        }

        const actions = document.createElement("div");
        actions.className = "disha-network-actions";

        if (
          activeTab === "incoming" &&
          request.status === "pending"
        ) {
          actions.append(
            makeButton("Accept", button =>
              updateRequest(request, "accepted", button)
            ),
            makeButton("Reject", button =>
              updateRequest(request, "declined", button)
            )
          );
        }

        if (
          activeTab === "connections" &&
          request.status === "accepted"
        ) {
          const connected = document.createElement("strong");
          connected.textContent = "✓ Connected";
          connected.style.color = "#087eaf";
          actions.appendChild(connected);
        }

        const blockButton = makeButton("Block", async button => {
          if (!window.confirm("Block this professional? They will be hidden from your network.")) return;
          button.disabled = true;
          button.textContent = "Blocking...";
          try {
            await blockDishaUser(otherUserId);
            await loadConnections();
            status.textContent = "Professional blocked successfully.";
          } catch (error) {
            button.disabled = false;
            button.textContent = "Block";
            status.textContent = "Unable to block: " + error.message;
          }
        });
        blockButton.style.background = "#b42318";
        blockButton.style.color = "white";
        actions.appendChild(blockButton);

        card.appendChild(actions);
        results.appendChild(card);
      });

    } catch (error) {
      console.error("Connections loading error:", error);
      status.textContent =
        "Unable to load connections: " + error.message;
    }
  }

  tabs.querySelectorAll("button[data-tab]").forEach(button => {
    button.addEventListener("click", () => {
      const selectedTab = button.dataset.tab;

      if (!VALID_CONNECTION_TABS.includes(selectedTab)) return;

      activeTab = selectedTab;

      try {
        localStorage.setItem(CONNECTIONS_TAB_KEY, activeTab);
      } catch (storageError) {
        console.warn("Could not save the selected Connections tab:", storageError);
      }

      tabs.querySelectorAll("button[data-tab]").forEach(tab => {
        tab.classList.toggle("active", tab.dataset.tab === activeTab);
      });

      loadConnections();
    });
  });

  page.querySelector("#refreshConnections").addEventListener(
    "click",
    loadConnections
  );

  // Restore the active tab styling to match the saved tab.
  tabs.querySelectorAll("button[data-tab]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.tab === activeTab
    );
  });

  console.log("Disha Connections Centre initialized.");
})();
/* =========================================================
   24. DISHA MESSAGING AND MEETINGS
   Only accepted connections can message or request meetings.
   Requires the existing Supabase tables and RLS policies.
   ========================================================= */
(function setupDishaMessagingAndMeetings() {
  if (window.__dishaMessagingMeetingsInitialized) return;
  window.__dishaMessagingMeetingsInitialized = true;

  if (!appSection || !views || !navButtons || typeof showView !== "function") {
    console.error("Disha messaging setup: required app navigation is unavailable.");
    return;
  }

  const currentUser = async () => {
    const { data, error } = await supabaseClient.auth.getUser();
    if (error) throw error;
    if (!data.user) throw new Error("Please log in again.");
    return data.user;
  };

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const safeDate = value => {
    if (!value) return "Not scheduled";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
  };

  const style = document.createElement("style");
  style.id = "dishaMessagingMeetingsStyles";
  style.textContent = `
    .disha-mm-wrap{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
    .disha-mm-panel{background:#fff;border:1px solid #dce5ee;border-radius:13px;padding:15px;margin:12px 0}
    .disha-mm-status{font-size:14px;line-height:1.5;color:#486581;overflow-wrap:anywhere}
    .disha-mm-button{border:0;border-radius:8px;padding:10px 13px;background:#087eaf;color:#fff;font-weight:600;cursor:pointer;margin:4px 5px 4px 0}
    .disha-mm-button:disabled{opacity:.55;cursor:not-allowed}
    .disha-mm-secondary{background:#eaf2f8;color:#23445e}
    .disha-mm-danger{background:#a61b1b;color:#fff}
    .disha-mm-field{display:block;width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:8px;padding:11px;margin:6px 0 12px;font:inherit;background:#fff;color:#102a43}
    .disha-mm-label{display:block;font-weight:600;font-size:14px;margin-top:8px;color:#243b53}
    .disha-mm-connection{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#fff;border:1px solid #dce5ee;border-radius:10px;padding:11px;margin:7px 0;color:#102a43;cursor:pointer}
    .disha-mm-connection.active{border:2px solid #087eaf;background:#f0f9ff}
    .disha-mm-avatar{width:42px;height:42px;border-radius:50%;object-fit:cover;background:#eaf2f8;flex:0 0 42px}
    .disha-mm-chat{height: min(52vh,480px);min-height:230px;overflow:auto;border:1px solid #e1e8ef;border-radius:10px;padding:10px;background:#f7fafc}
    .disha-mm-bubble{max-width:84%;padding:10px 12px;border-radius:12px;margin:8px 0;white-space:pre-wrap;overflow-wrap:anywhere}
    .disha-mm-mine{margin-left:auto;background:#d9f1ff;color:#123b54}
    .disha-mm-theirs{margin-right:auto;background:#fff;border:1px solid #e1e8ef;color:#243b53}
    .disha-mm-time{font-size:11px;opacity:.7;margin-top:5px}
    .disha-mm-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
    .disha-mm-card{border:1px solid #dce5ee;border-radius:11px;padding:13px;margin:10px 0;background:#fff;overflow-wrap:anywhere}
    .disha-mm-card h4{margin:0 0 8px;color:#102a43}
    @media(min-width:760px){.disha-mm-grid{grid-template-columns:minmax(230px,0.8fr) minmax(0,1.6fr)}}
  `;
  document.head.appendChild(style);

  function addPage(viewName, navId, navText, title, description) {
    const nav = document.createElement("button");
    nav.type = "button";
    nav.id = navId;
    nav.textContent = navText;
    const profileNav = document.getElementById("navProfile");
    const mainNav = document.querySelector(".main-nav");
    if (mainNav) {
      if (profileNav) mainNav.insertBefore(nav, profileNav);
      else mainNav.appendChild(nav);
    }

    const page = document.createElement("section");
    page.id = viewName + "View";
    page.style.display = "none";
    const panel = make("div", "section-card");
    panel.appendChild(make("h3", "", title));
    panel.appendChild(make("p", "", description));
    page.appendChild(panel);
    const dashboard = document.getElementById("dashboardView");
    if (dashboard && dashboard.parentNode) dashboard.parentNode.insertBefore(page, dashboard);
    else appSection.appendChild(page);

    views[viewName] = page;
    navButtons[viewName] = nav;
    nav.addEventListener("click", async event => {
      event.preventDefault();
      showView(viewName);
      try {
        await currentUser();
        if (viewName === "messages") await loadConversations();
        if (viewName === "meetings") await loadMeetings();
      } catch (error) {
        const status = page.querySelector(".disha-mm-status");
        if (status) status.textContent = error.message;
      }
    });
    return { page, panel, nav };
  }

  const messagesUI = addPage(
    "messages", "navDishaMessages", "Messages",
    "Professional Messages",
    "Private messages are available only between accepted Disha connections."
  );
  const meetingsUI = addPage(
    "meetings", "navDishaMeetings", "Meetings",
    "Professional Meetings",
    "Request and manage meetings with your accepted Disha connections."
  );

  // ---------- Shared accepted-connection and block data ----------
  let signedInUser = null;
  let connections = [];
  let activeConversationUserId = null;
  let activeConversationProfile = null;
  let messageRefreshTimer = null;
  let unreadCounts = new Map();

  async function loadAcceptedConnections() {
    const user = await currentUser();
    signedInUser = user;
    const { data: accepted, error } = await supabaseClient
      .from("disha_connection_requests")
      .select("requester_id,recipient_id,created_at")
      .eq("status", "accepted")
      .or("requester_id.eq." + user.id + ",recipient_id.eq." + user.id);
    if (error) throw error;

    const ids = [...new Set((accepted || []).map(row =>
      row.requester_id === user.id ? row.recipient_id : row.requester_id
    ).filter(Boolean).filter(id => id !== user.id))];

    const { data: blockRows, error: blockError } = await supabaseClient
      .from("disha_user_blocks")
      .select("blocked_by,blocked_user_id")
      .or("blocked_by.eq." + user.id + ",blocked_user_id.eq." + user.id);
    if (blockError) throw blockError;

    const blocked = new Set();
    (blockRows || []).forEach(row => {
      if (row.blocked_by === user.id) blocked.add(row.blocked_user_id);
      if (row.blocked_user_id === user.id) blocked.add(row.blocked_by);
    });
    const allowedIds = ids.filter(id => !blocked.has(id));

    if (!allowedIds.length) {
      connections = [];
      return connections;
    }

    const { data: profiles, error: profileError } = await supabaseClient
      .from("disha_professional_profiles")
      .select("user_id,full_name,profile_photo_url,professional_designation,company_name,industry,city,state")
      .in("user_id", allowedIds);
    if (profileError) throw profileError;

    const profileMap = new Map((profiles || []).map(profile => [profile.user_id, profile]));
    connections = allowedIds.map(id => profileMap.get(id) || {
      user_id: id,
      full_name: "Disha connection",
      professional_designation: "Profile details unavailable"
    });
    return connections;
  }

  function profileLabel(profile) {
    return profile.full_name || "Disha connection";
  }

  function makeProfileButton(profile, selected, onClick) {
    const button = make("button", "disha-mm-connection" + (selected ? " active" : ""));
    button.type = "button";
    if (profile.profile_photo_url) {
      const photo = make("img", "disha-mm-avatar");
      photo.alt = "";
      supabaseClient.storage.from(PROFILE_PHOTO_BUCKET)
        .createSignedUrl(profile.profile_photo_url, 3600)
        .then(({ data }) => { if (data?.signedUrl) photo.src = data.signedUrl; })
        .catch(() => {});
      button.appendChild(photo);
    }
    const textWrap = make("span");
    textWrap.appendChild(make("strong", "", profileLabel(profile)));
    const detail = [profile.professional_designation, profile.company_name]
      .filter(Boolean).join(" · ");
    if (detail) textWrap.appendChild(make("small", "", detail));
    button.appendChild(textWrap);
    const unread = unreadCounts.get(profile.user_id) || 0;
    if (unread > 0) {
      const badge = make("strong", "", unread > 99 ? "99+" : String(unread));
      badge.style.cssText = "margin-left:auto;background:#b42318;color:white;border-radius:20px;padding:3px 8px;font-size:12px;";
      badge.setAttribute("aria-label", unread + " unread messages");
      button.appendChild(badge);
    }
    button.addEventListener("click", onClick);
    return button;
  }

  function setStatus(node, message, isError = false) {
    if (!node) return;
    node.textContent = message || "";
    node.style.color = isError ? "#a61b1b" : "#486581";
  }

  // ==================== MESSAGES ====================
  const msgPanel = messagesUI.panel;
  const msgStatus = make("p", "disha-mm-status", "Loading accepted connections...");
  msgPanel.appendChild(msgStatus);
  const msgGrid = make("div", "disha-mm-grid");
  const contactPanel = make("div", "disha-mm-panel");
  contactPanel.appendChild(make("h4", "", "Your connections"));
  const contactList = make("div");
  contactPanel.appendChild(contactList);
  const chatPanel = make("div", "disha-mm-panel");
  const chatHeading = make("h4", "", "Select a connection to start messaging");
  chatPanel.appendChild(chatHeading);
  const chatWindow = make("div", "disha-mm-chat");
  chatWindow.setAttribute("aria-live", "polite");
  chatPanel.appendChild(chatWindow);
  const messageForm = make("form");
  const messageInput = make("textarea", "disha-mm-field");
  messageInput.rows = 3;
  messageInput.maxLength = 5000;
  messageInput.placeholder = "Write a professional message (maximum 5,000 characters)...";
  messageInput.required = true;
  const sendButton = make("button", "disha-mm-button", "Send Message");
  sendButton.type = "submit";
  messageForm.append(messageInput, sendButton);
  chatPanel.appendChild(messageForm);
  const refreshMessagesButton = make("button", "disha-mm-button disha-mm-secondary", "Refresh Messages");
  refreshMessagesButton.type = "button";
  chatPanel.appendChild(refreshMessagesButton);
  msgGrid.append(contactPanel, chatPanel);
  msgPanel.appendChild(msgGrid);

  async function loadConversations() {
    setStatus(msgStatus, "Loading your accepted connections...");
    contactList.replaceChildren();
    try {
      await loadAcceptedConnections();
      unreadCounts = new Map();
      if (signedInUser) {
        const { data: unreadRows, error: unreadError } = await supabaseClient
          .from("disha_messages")
          .select("sender_id")
          .eq("recipient_id", signedInUser.id)
          .is("read_at", null)
          .limit(1000);
        if (unreadError) throw unreadError;
        (unreadRows || []).forEach(row => {
          unreadCounts.set(row.sender_id, (unreadCounts.get(row.sender_id) || 0) + 1);
        });
      }
      if (!connections.length) {
        setStatus(msgStatus, "You have no available accepted connections yet. Messages unlock after a connection is accepted.");
        chatHeading.textContent = "No available conversations";
        chatWindow.replaceChildren();
        return;
      }
      setStatus(msgStatus, "You can message " + connections.length + " accepted connection(s).");
      connections.forEach(profile => {
        contactList.appendChild(makeProfileButton(profile, profile.user_id === activeConversationUserId, async () => {
          activeConversationUserId = profile.user_id;
          activeConversationProfile = profile;
          await renderContactList();
          await loadConversation();
        }));
      });
      if (activeConversationUserId && !connections.some(p => p.user_id === activeConversationUserId)) {
        activeConversationUserId = null;
        activeConversationProfile = null;
      }
      if (!activeConversationUserId && connections.length) {
        activeConversationUserId = connections[0].user_id;
        activeConversationProfile = connections[0];
        await renderContactList();
      }
      if (activeConversationUserId) await loadConversation();
    } catch (error) {
      console.error("Disha messages load error:", error);
      setStatus(msgStatus, "Unable to load messages: " + error.message, true);
    }
  }

  async function renderContactList() {
    contactList.replaceChildren();
    connections.forEach(profile => {
      contactList.appendChild(makeProfileButton(profile, profile.user_id === activeConversationUserId, async () => {
        activeConversationUserId = profile.user_id;
        activeConversationProfile = profile;
        await renderContactList();
        await loadConversation();
      }));
    });
  }

  async function loadConversation() {
    if (!activeConversationUserId) return;
    try {
      const user = await currentUser();
      chatHeading.textContent = "Conversation with " + profileLabel(activeConversationProfile || {});
      chatWindow.replaceChildren();
      const { data, error } = await supabaseClient
        .from("disha_messages")
        .select("id,sender_id,recipient_id,message_text,created_at,read_at")
        .or(
          "and(sender_id.eq." + user.id + ",recipient_id.eq." + activeConversationUserId + ")," +
          "and(sender_id.eq." + activeConversationUserId + ",recipient_id.eq." + user.id + ")"
        )
        .order("created_at", { ascending: true })
        .limit(500);
      if (error) throw error;

      if (!data || !data.length) {
        chatWindow.appendChild(make("p", "disha-mm-status", "No messages yet. Start a professional conversation."));
      } else {
        data.forEach(row => {
          const mine = row.sender_id === user.id;
          const bubble = make("div", "disha-mm-bubble " + (mine ? "disha-mm-mine" : "disha-mm-theirs"));
          bubble.appendChild(make("div", "", row.message_text));
          bubble.appendChild(make("div", "disha-mm-time", safeDate(row.created_at) + (mine && row.read_at ? " · Read" : "")));
          chatWindow.appendChild(bubble);
        });
      }
      chatWindow.scrollTop = chatWindow.scrollHeight;

      const unreadIds = (data || [])
        .filter(row => row.recipient_id === user.id && !row.read_at)
        .map(row => row.id);
      if (unreadIds.length) {
        const { error: readError } = await supabaseClient
          .from("disha_messages")
          .update({ read_at: new Date().toISOString() })
          .in("id", unreadIds)
          .eq("recipient_id", user.id)
          .is("read_at", null);
        if (readError) console.warn("Could not update message read receipts:", readError.message);
        else {
          unreadCounts.delete(activeConversationUserId);
          await renderContactList();
        }
      }
    } catch (error) {
      console.error("Disha conversation error:", error);
      chatWindow.replaceChildren(make("p", "disha-mm-status", "Unable to load conversation: " + error.message));
    }
  }

  messageForm.addEventListener("submit", async event => {
    event.preventDefault();
    const text = messageInput.value.trim();
    if (!text || !activeConversationUserId) {
      setStatus(msgStatus, "Select an accepted connection and enter a message.", true);
      return;
    }
    if (text.length > 5000) {
      setStatus(msgStatus, "Messages cannot exceed 5,000 characters.", true);
      return;
    }
    sendButton.disabled = true;
    sendButton.textContent = "Sending...";
    try {
      const user = await currentUser();
      const { error } = await supabaseClient.from("disha_messages").insert({
        sender_id: user.id,
        recipient_id: activeConversationUserId,
        message_text: text
      });
      if (error) throw error;
      messageInput.value = "";
      setStatus(msgStatus, "Message sent.");
      await loadConversation();
    } catch (error) {
      console.error("Disha send message error:", error);
      setStatus(msgStatus, "Message could not be sent: " + error.message, true);
    } finally {
      sendButton.disabled = false;
      sendButton.textContent = "Send Message";
    }
  });

  refreshMessagesButton.addEventListener("click", async () => {
    await loadConversations();
  });

  // Refresh active conversation and contact list periodically while signed in.
  if (messageRefreshTimer) window.clearInterval(messageRefreshTimer);
  messageRefreshTimer = window.setInterval(async () => {
    if (document.visibilityState === "visible" && views.messages?.style.display !== "none") {
      try { await loadConversations(); } catch (_) {}
    }
  }, 15000);

  // ==================== MEETINGS ====================
  const meetingPanel = meetingsUI.panel;
  const meetingStatus = make("p", "disha-mm-status", "Loading accepted connections...");
  meetingPanel.appendChild(meetingStatus);

  const requestPanel = make("div", "disha-mm-panel");
  requestPanel.appendChild(make("h4", "", "Request a meeting"));
  const meetingForm = make("form");
  const recipientLabel = make("label", "disha-mm-label", "Choose an accepted connection");
  const recipientSelect = make("select", "disha-mm-field");
  recipientSelect.required = true;
  recipientLabel.appendChild(recipientSelect);
  const titleLabel = make("label", "disha-mm-label", "Meeting title *");
  const titleInput = make("input", "disha-mm-field");
  titleInput.type = "text";
  titleInput.maxLength = 180;
  titleInput.required = true;
  titleInput.placeholder = "e.g. Business collaboration discussion";
  titleLabel.appendChild(titleInput);
  const agendaLabel = make("label", "disha-mm-label", "Agenda (optional)");
  const agendaInput = make("textarea", "disha-mm-field");
  agendaInput.rows = 3;
  agendaInput.maxLength = 3000;
  agendaInput.placeholder = "What would you like to discuss?";
  agendaLabel.appendChild(agendaInput);
  const typeLabel = make("label", "disha-mm-label", "Meeting type");
  const typeSelect = make("select", "disha-mm-field");
  [["online","Online"],["in_person","In person"],["phone","Phone call"],["other","Other"]].forEach(([value,label]) => {
    const option = make("option", "", label);
    option.value = value;
    typeSelect.appendChild(option);
  });
  typeLabel.appendChild(typeSelect);
  const dateLabel = make("label", "disha-mm-label", "Date and time (optional)");
  const dateInput = make("input", "disha-mm-field");
  dateInput.type = "datetime-local";
  dateLabel.appendChild(dateInput);
  const linkLabel = make("label", "disha-mm-label", "Online meeting link (optional; HTTPS link)");
  const linkInput = make("input", "disha-mm-field");
  linkInput.type = "url";
  linkInput.placeholder = "https://meet.google.com/...";
  linkLabel.appendChild(linkInput);
  const durationLabel = make("label", "disha-mm-label", "Duration in minutes (5–480)");
  const durationInput = make("input", "disha-mm-field");
  durationInput.type = "number";
  durationInput.min = "5";
  durationInput.max = "480";
  durationInput.step = "5";
  durationInput.value = "30";
  durationInput.required = true;
  durationLabel.appendChild(durationInput);
  const createMeetingButton = make("button", "disha-mm-button", "Send Meeting Request");
  createMeetingButton.type = "submit";
  meetingForm.append(recipientLabel, titleLabel, agendaLabel, typeLabel, dateLabel, linkLabel, durationLabel, createMeetingButton);
  requestPanel.appendChild(meetingForm);
  meetingPanel.appendChild(requestPanel);

  const meetingsListPanel = make("div", "disha-mm-panel");
  const meetingsListHeading = make("h4", "", "Meeting requests and history");
  meetingsListPanel.appendChild(meetingsListHeading);
  const refreshMeetingsButton = make("button", "disha-mm-button disha-mm-secondary", "Refresh Meetings");
  refreshMeetingsButton.type = "button";
  meetingsListPanel.appendChild(refreshMeetingsButton);
  const meetingsList = make("div");
  meetingsListPanel.appendChild(meetingsList);
  meetingPanel.appendChild(meetingsListPanel);

  async function populateMeetingRecipients() {
    await loadAcceptedConnections();
    recipientSelect.replaceChildren();
    const placeholder = make("option", "", connections.length ? "Select a connection" : "No accepted connections available");
    placeholder.value = "";
    recipientSelect.appendChild(placeholder);
    connections.forEach(profile => {
      const option = make("option", "", profileLabel(profile));
      option.value = profile.user_id;
      recipientSelect.appendChild(option);
    });
    recipientSelect.disabled = !connections.length;
    createMeetingButton.disabled = !connections.length;
  }

  async function loadMeetings() {
    setStatus(meetingStatus, "Loading your meetings...");
    meetingsList.replaceChildren();
    try {
      const user = await currentUser();
      await populateMeetingRecipients();
      const { data, error } = await supabaseClient
        .from("disha_meetings")
        .select("id,requester_id,recipient_id,meeting_title,meeting_agenda,meeting_type,scheduled_at,duration_minutes,meeting_link,status,created_at,updated_at")
        .or("requester_id.eq." + user.id + ",recipient_id.eq." + user.id)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      if (!data || !data.length) {
        meetingsList.appendChild(make("p", "disha-mm-status", "No meeting requests yet."));
        setStatus(meetingStatus, connections.length
          ? "You can request meetings with your accepted connections."
          : "Accept a connection before requesting a meeting.");
        return;
      }

      const profileById = new Map(connections.map(profile => [profile.user_id, profile]));
      data.forEach(meeting => {
        const isRequester = meeting.requester_id === user.id;
        const otherId = isRequester ? meeting.recipient_id : meeting.requester_id;
        const other = profileById.get(otherId);
        const card = make("article", "disha-mm-card");
        card.appendChild(make("h4", "", meeting.meeting_title));
        card.appendChild(make("p", "", (isRequester ? "With: " : "Requested by: ") + (other ? profileLabel(other) : "Disha connection")));
        card.appendChild(make("p", "", "Status: " + meeting.status.toUpperCase()));
        card.appendChild(make("p", "", "Type: " + (meeting.meeting_type || "Not specified") + " · Duration: " + meeting.duration_minutes + " minutes"));
        card.appendChild(make("p", "", "Scheduled: " + safeDate(meeting.scheduled_at)));
        if (meeting.meeting_agenda) card.appendChild(make("p", "", "Agenda: " + meeting.meeting_agenda));
        if (meeting.meeting_link) {
          try {
            const safeLink = new URL(meeting.meeting_link);
            if (safeLink.protocol === "https:") {
              const link = make("a", "", "Open online meeting");
              link.href = safeLink.href;
              link.target = "_blank";
              link.rel = "noopener noreferrer";
              card.appendChild(link);
            }
          } catch (_) {}
        }
        const actions = make("div");
        if (!isRequester && meeting.status === "pending") {
          const accept = make("button", "disha-mm-button", "Accept");
          accept.type = "button";
          accept.addEventListener("click", () => updateMeetingStatus(meeting, "accepted", accept));
          const decline = make("button", "disha-mm-button disha-mm-danger", "Decline");
          decline.type = "button";
          decline.addEventListener("click", () => updateMeetingStatus(meeting, "declined", decline));
          actions.append(accept, decline);
        }
        if (isRequester && ["pending", "accepted"].includes(meeting.status)) {
          const cancel = make("button", "disha-mm-button disha-mm-danger", "Cancel Meeting");
          cancel.type = "button";
          cancel.addEventListener("click", () => updateMeetingStatus(meeting, "cancelled", cancel));
          actions.appendChild(cancel);
        }
        card.appendChild(actions);
        meetingsList.appendChild(card);
      });
      setStatus(meetingStatus, "Showing " + data.length + " meeting request(s).");
    } catch (error) {
      console.error("Disha meetings load error:", error);
      setStatus(meetingStatus, "Unable to load meetings: " + error.message, true);
    }
  }

  async function updateMeetingStatus(meeting, newStatus, button) {
    button.disabled = true;
    const oldText = button.textContent;
    button.textContent = "Updating...";
    try {
      const user = await currentUser();
      let query = supabaseClient.from("disha_meetings").update({ status: newStatus }).eq("id", meeting.id);
      if (newStatus === "accepted" || newStatus === "declined") {
        query = query.eq("recipient_id", user.id).eq("status", "pending");
      } else if (newStatus === "cancelled") {
        query = query.eq("requester_id", user.id).in("status", ["pending", "accepted"]);
      } else {
        throw new Error("Unsupported meeting status change.");
      }
      const { data, error } = await query.select("id");
      if (error) throw error;
      if (!data || !data.length) throw new Error("No meeting was updated. It may already have changed.");
      await loadMeetings();
    } catch (error) {
      console.error("Disha meeting update error:", error);
      setStatus(meetingStatus, "Could not update meeting: " + error.message, true);
      button.disabled = false;
      button.textContent = oldText;
    }
  }

  meetingForm.addEventListener("submit", async event => {
    event.preventDefault();
    const recipientId = recipientSelect.value;
    const title = titleInput.value.trim();
    const duration = Number(durationInput.value);
    if (!recipientId || !connections.some(profile => profile.user_id === recipientId)) {
      setStatus(meetingStatus, "Choose one of your accepted connections.", true);
      return;
    }
    if (!title || title.length > 180) {
      setStatus(meetingStatus, "Enter a meeting title (maximum 180 characters).", true);
      return;
    }
    if (!Number.isInteger(duration) || duration < 5 || duration > 480) {
      setStatus(meetingStatus, "Meeting duration must be between 5 and 480 minutes.", true);
      return;
    }
    createMeetingButton.disabled = true;
    createMeetingButton.textContent = "Sending request...";
    try {
      const user = await currentUser();
      let meetingLink = linkInput.value.trim() || null;
      if (meetingLink) {
        let parsedLink;
        try { parsedLink = new URL(meetingLink); } catch (_) { throw new Error("Enter a valid online meeting URL."); }
        if (parsedLink.protocol !== "https:") throw new Error("Meeting links must begin with https://");
        meetingLink = parsedLink.href;
      }
      const payload = {
        requester_id: user.id,
        recipient_id: recipientId,
        meeting_title: title,
        meeting_agenda: agendaInput.value.trim() || null,
        meeting_type: typeSelect.value,
        scheduled_at: dateInput.value ? new Date(dateInput.value).toISOString() : null,
        duration_minutes: duration,
        meeting_link: meetingLink
      };
      const { error } = await supabaseClient.from("disha_meetings").insert(payload);
      if (error) throw error;
      meetingForm.reset();
      durationInput.value = "30";
      linkInput.value = "";
      setStatus(meetingStatus, "Meeting request sent successfully.");
      await loadMeetings();
    } catch (error) {
      console.error("Disha meeting request error:", error);
      setStatus(meetingStatus, "Meeting request could not be sent: " + error.message, true);
    } finally {
      createMeetingButton.disabled = !connections.length;
      createMeetingButton.textContent = "Send Meeting Request";
    }
  });

  refreshMeetingsButton.addEventListener("click", loadMeetings);

  // Keep dynamically-added navigation compatible with saved-page restoration.
  // No existing login, profile, discovery, connections or saved-lead code is replaced.
  console.log("Disha Messaging and Meetings screens initialized.");
})();
