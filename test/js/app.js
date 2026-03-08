const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authSubmit = document.getElementById("authSubmit");
const toggleAuth = document.getElementById("toggleAuth");
const authNote = document.getElementById("authNote");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");

const dashboard = document.getElementById("dashboard");
const authSection = document.getElementById("auth");
const signOut = document.getElementById("signOut");
const generateEmail = document.getElementById("generateEmail");
const copyEmail = document.getElementById("copyEmail");
const generatedEmail = document.getElementById("generatedEmail");
const refreshInbox = document.getElementById("refreshInbox");
const inboxBody = document.getElementById("inboxBody");
const inboxEmpty = document.getElementById("inboxEmpty");
const messagesList = document.getElementById("messages");
const messageDetail = document.getElementById("messageDetail");
const backToInbox = document.getElementById("backToInbox");
const messageSubject = document.getElementById("messageSubject");
const messageFrom = document.getElementById("messageFrom");
const messageDate = document.getElementById("messageDate");
const messageBody = document.getElementById("messageBody");

const STORAGE_USERS = "impactcc_users";
const STORAGE_SESSION = "impactcc_session";
const STORAGE_TEMP_EMAIL = "impactcc_temp_email";

const apiRoot = "https://www.1secmail.com/api/v1/";

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_USERS) || "{}") || {};
  } catch {
    return {};
  }
}

function setUsers(users) {
  localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
}

function setSession(email) {
  localStorage.setItem(STORAGE_SESSION, email);
}

function clearSession() {
  localStorage.removeItem(STORAGE_SESSION);
}

function getSession() {
  return localStorage.getItem(STORAGE_SESSION);
}

function setTempEmail(email) {
  localStorage.setItem(STORAGE_TEMP_EMAIL, email);
}

function getTempEmail() {
  return localStorage.getItem(STORAGE_TEMP_EMAIL);
}

function sanitize(text) {
  if (typeof text !== "string") return "";
  return text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function showNote(message, type = "info") {
  authNote.textContent = message;
  authNote.style.color = type === "error" ? "#ff6f6f" : "#bfb";
  if (!message) authNote.style.color = "";
}

function setAuthMode(isLogin) {
  if (isLogin) {
    authTitle.textContent = "Sign in to impact.cc";
    authSubmit.textContent = "Sign in";
    toggleAuth.textContent = "Create account";
    showNote("");
  } else {
    authTitle.textContent = "Create account";
    authSubmit.textContent = "Create";
    toggleAuth.textContent = "Already have an account?";
    showNote("");
  }
  authForm.dataset.mode = isLogin ? "login" : "signup";
}

async function generateTempEmail() {
  generatedEmail.textContent = "Generating…";
  const url = `${apiRoot}?action=genRandomMailbox&count=1`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    const address = Array.isArray(data) ? data[0] : "";
    if (!address) throw new Error("Could not generate email");

    generatedEmail.textContent = address;
    setTempEmail(address);
    await refreshInboxMessages();
  } catch (err) {
    generatedEmail.textContent = "Failed to generate";
    console.error(err);
  }
}

function parseEmail(address) {
  const [login, domain] = address.split("@");
  return { login, domain };
}

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return iso;
  }
}

function setInboxLoading(isLoading) {
  refreshInbox.disabled = isLoading;
  refreshInbox.textContent = isLoading ? "Refreshing…" : "Refresh";
}

async function refreshInboxMessages() {
  const address = getTempEmail();
  if (!address) {
    inboxEmpty.textContent = "Generate an email address first.";
    inboxEmpty.classList.remove("hidden");
    messagesList.innerHTML = "";
    return;
  }

  setInboxLoading(true);
  try {
    const { login, domain } = parseEmail(address);
    const url = `${apiRoot}?action=getMessages&login=${encodeURIComponent(login)}&domain=${encodeURIComponent(domain)}`;
    const res = await fetch(url);
    const messages = await res.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      inboxEmpty.textContent = "No messages yet. Send an email to your generated address.";
      inboxEmpty.classList.remove("hidden");
      messagesList.innerHTML = "";
      return;
    }

    inboxEmpty.classList.add("hidden");
    messagesList.innerHTML = "";

    messages
      .sort((a, b) => b.date.localeCompare(a.date))
      .forEach((message) => {
        const li = document.createElement("li");
        li.className = "inboxItem";
        li.dataset.id = message.id;
        li.innerHTML = `
          <div>
            <h3>${sanitize(message.from || "(no sender)")}</h3>
            <time>${formatDate(message.date)}</time>
          </div>
          <div class="badge">${sanitize(message.subject || "(no subject)")}</div>
        `;
        li.addEventListener("click", () => openMessage(message.id));
        messagesList.appendChild(li);
      });
  } catch (err) {
    inboxEmpty.textContent = "Failed to load messages. Try again.";
    inboxEmpty.classList.remove("hidden");
    messagesList.innerHTML = "";
    console.error(err);
  } finally {
    setInboxLoading(false);
  }
}

async function openMessage(messageId) {
  const address = getTempEmail();
  if (!address) return;

  const { login, domain } = parseEmail(address);
  const url = `${apiRoot}?action=readMessage&login=${encodeURIComponent(login)}&domain=${encodeURIComponent(domain)}&id=${encodeURIComponent(messageId)}`;

  messageDetail.classList.remove("hidden");
  inboxBody.classList.add("hidden");

  messageSubject.textContent = "Loading…";
  messageFrom.textContent = "";
  messageDate.textContent = "";
  messageBody.textContent = "";

  try {
    const res = await fetch(url);
    const message = await res.json();

    messageSubject.textContent = sanitize(message.subject || "(no subject)");
    messageFrom.textContent = sanitize(message.from || "");
    messageDate.textContent = formatDate(message.date);
    messageBody.innerHTML = sanitize(message.body || message.textBody || "(no body)");
  } catch (err) {
    messageSubject.textContent = "Failed to load message";
    messageBody.textContent = "There was an error fetching the message. Try again later.";
    console.error(err);
  }
}

function hideMessageDetail() {
  messageDetail.classList.add("hidden");
  inboxBody.classList.remove("hidden");
}

function goToDashboard() {
  authSection.classList.add("hidden");
  dashboard.classList.remove("hidden");

  const temp = getTempEmail();
  if (temp) {
    generatedEmail.textContent = temp;
    refreshInboxMessages();
  }
}

function goToAuth() {
  dashboard.classList.add("hidden");
  authSection.classList.remove("hidden");
  messageDetail.classList.add("hidden");
  inboxBody.classList.remove("hidden");
  setAuthMode(true);
}

function copyToClipboard(text) {
  if (!navigator.clipboard) {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
    return;
  }
  navigator.clipboard.writeText(text).catch(() => {});
}

function init() {
  const existing = getSession();
  if (existing) {
    goToDashboard();
  } else {
    goToAuth();
  }

  setAuthMode(true);

  authForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = authEmail.value.trim().toLowerCase();
    const password = authPassword.value;
    if (!email || !password) {
      showNote("Email and password are required.", "error");
      return;
    }

    const users = getUsers();
    const mode = authForm.dataset.mode;

    if (mode === "login") {
      if (!users[email] || users[email] !== password) {
        showNote("Invalid email or password.", "error");
        return;
      }
      setSession(email);
      goToDashboard();
      return;
    }

    // signup
    if (users[email]) {
      showNote("This email is already registered.", "error");
      return;
    }

    users[email] = password;
    setUsers(users);
    setSession(email);
    goToDashboard();
  });

  toggleAuth.addEventListener("click", () => {
    const isLogin = authForm.dataset.mode !== "login";
    setAuthMode(isLogin);
  });

  signOut.addEventListener("click", () => {
    clearSession();
    goToAuth();
  });

  generateEmail.addEventListener("click", generateTempEmail);
  refreshInbox.addEventListener("click", refreshInboxMessages);
  copyEmail.addEventListener("click", () => {
    const address = getTempEmail();
    if (!address) return;
    copyToClipboard(address);
  });

  backToInbox.addEventListener("click", hideMessageDetail);

  // Try to prefill email if stored
  const saved = getTempEmail();
  if (saved) {
    generatedEmail.textContent = saved;
  }
}

init();
