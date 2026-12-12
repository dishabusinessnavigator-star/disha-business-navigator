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
// Safer navigation: missing HTML IDs will not stop the rest of the app.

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

  // Keep the selected page visible at the top on mobile.
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function bindNavigationButton(button, viewName) {
  if (!button) {
    console.warn(
      "Navigation button not found: " +
      ({
        dashboard: "navDashboard",
        directory: "navDirectory",
        saved: "navSavedLeads",
        profile: "navProfile"
      }[viewName] || viewName)
    );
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
    console.error("Session check error:", error.message);
    showLogin();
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

    showMessage("You have been logged out.");
  } catch (error) {
    alert("Logout failed: " + error.message);
  } finally {
    logoutBtn.disabled = false;
  }
});

// 11. COMPANY DIRECTORY FILTER OPTIONS

async function loadFilterOptions() {
  try {
    const { data, error } = await supabaseClient
      .from("india_companies")
      .select("industry,city,state")
      .eq("verification_status", "approved");

    if (error) throw error;

    const industries = [...new Set(
      (data || []).map(item => item.industry).filter(Boolean)
    )].sort();

    const cities = [...new Set(
      (data || []).map(item => item.city).filter(Boolean)
    )].sort();

    const states = [...new Set(
      (data || []).map(item => item.state).filter(Boolean)
    )].sort();

    fillSelect(industryFilter, industries, "All industries");
    fillSelect(cityFilter, cities, "All cities");
    fillSelect(stateFilter, states, "All states");

  } catch (error) {
    console.error("Filter options error:", error.message);
  }
}

function fillSelect(selectElement, values, defaultLabel) {
  if (!selectElement) return;

  const currentValue = selectElement.value;

  selectElement.replaceChildren();

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = defaultLabel;
  selectElement.appendChild(defaultOption);

  values.forEach(value => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    selectElement.appendChild(option);
  });

  if (values.includes(currentValue)) {
    selectElement.value = currentValue;
  }
}

// 12. COMPANY SEARCH

searchBtn.addEventListener("click", () => {
  searchCompanies();
});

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
    "Filters cleared. Search for a company to get started.";
});

async function searchCompanies() {
  const searchText = companySearch.value.trim();

  directoryStatus.textContent = "Searching companies...";
  searchResults.replaceChildren();

  try {
    let query = supabaseClient
      .from("india_companies")
      .select("*")
      .eq("verification_status", "approved")
      .order("company_name", { ascending: true })
      .limit(100);

    if (searchText) {
      query = query.ilike("company_name", `%${searchText}%`);
    }

    if (industryFilter.value) {
      query = query.eq("industry", industryFilter.value);
    }

    if (cityFilter.value) {
      query = query.ilike("city", cityFilter.value);
    }

    if (stateFilter.value) {
      query = query.ilike("state", stateFilter.value);
    }

    const { data, error } = await query;

    if (error) throw error;

    if (!data || data.length === 0) {
      directoryStatus.textContent =
        "No matching approved companies found. Try different search terms.";
      return;
    }

    directoryStatus.textContent =
      "Found " + data.length + " companies.";

    data.forEach(company => {
      searchResults.appendChild(createCompanyCard(company));
    });

  } catch (error) {
    directoryStatus.textContent =
      "Search failed: " + error.message;
  }
}

// 13. COMPANY CARDS

function createCompanyCard(company, isSavedLead = false) {
  const card = document.createElement("article");
  card.className = "company-card";

  const heading = document.createElement("h3");
  heading.textContent = company.company_name || "Company name unavailable";

  const industry = document.createElement("p");
  industry.textContent =
    "Industry: " + (company.industry || "Not available");

  const location = document.createElement("p");
  location.textContent =
    "Location: " +
    [company.city, company.state].filter(Boolean).join(", ");

  const status = document.createElement("p");
  status.textContent =
    "Company status: " + (company.company_status || "Not available");

  const detailsButton = document.createElement("button");
  detailsButton.type = "button";
  detailsButton.textContent = "View Details";
  detailsButton.addEventListener("click", () => {
    showCompanyDetails(company);
  });

  card.appendChild(heading);
  card.appendChild(industry);
  card.appendChild(location);
  card.appendChild(status);
  card.appendChild(detailsButton);

  if (!isSavedLead) {
    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "Save Lead";
    saveButton.addEventListener("click", () => {
      saveLead(company.id, saveButton);
    });

    card.appendChild(saveButton);
  }

  return card;
}

// 14. COMPANY DETAILS

function showCompanyDetails(company) {
  companyDetailContent.replaceChildren();

  const title = document.createElement("h2");
  title.textContent = company.company_name || "Company details";

  companyDetailContent.appendChild(title);

  const fields = [
    ["CIN", company.cin],
    ["Registration number", company.registration_number],
    ["Legal structure", company.legal_structure],
    ["Category", company.company_category],
    ["Industry", company.industry],
    ["Description", company.business_description],
    ["Company status", company.company_status],
    ["Incorporation date", company.incorporation_date],
    ["Registered address", company.registered_address],
    ["City", company.city],
    ["District", company.district],
    ["State", company.state],
    ["Pincode", company.pincode],
    ["Website", company.website],
    ["LinkedIn", company.linkedin_url],
    ["Employee size", company.employee_size],
    ["Annual turnover", company.annual_turnover_range],
    ["Verification", company.verification_status]
  ];

  fields.forEach(([label, value]) => {
    if (value) {
      const paragraph = document.createElement("p");
      paragraph.textContent = label + ": " + value;
      companyDetailContent.appendChild(paragraph);
    }
  });

  if (companyDetailModal) {
    companyDetailModal.style.display = "flex";
  }
}

const closeCompanyModalBtn = el("closeCompanyModalBtn");

if (closeCompanyModalBtn) {
  closeCompanyModalBtn.addEventListener("click", () => {
    companyDetailModal.style.display = "none";
  });
}

if (companyDetailModal) {
  companyDetailModal.addEventListener("click", event => {
    if (event.target === companyDetailModal) {
      companyDetailModal.style.display = "none";
    }
  });
}

// 15. SAVE LEAD

async function saveLead(companyId, button) {
  if (!companyId) {
    alert("Company ID is missing.");
    return;
  }

  if (button) {
    button.disabled = true;
    button.textContent = "Saving...";
  }

  try {
    const { data: userData, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError) throw userError;

    const user = userData.user;

    if (!user) {
      throw new Error("Please log in to save a company.");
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
} else {
  console.warn(
    "Professional profile form not found. Check index.html for id=professionalProfileForm."
  );
}

// 19. INITIAL READY MESSAGE

console.log(
  "Disha Professional Connect and Business Navigator loaded successfully."
);
