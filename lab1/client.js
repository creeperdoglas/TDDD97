
//STEP 2:
// Function to switch views
function displayView(viewId) {
  const viewContent = document.getElementById(viewId).innerHTML;
  document.getElementById("view-container").innerHTML = viewContent;
}

// Initial load logic
window.onload = function () {
  // Check if user is already logged in (Step 5 requirement)
  if (localStorage.getItem("token")) {
    displayView("profile-view");
    initProfileView(); // defined later
  } else {
    displayView("welcome-view");
  }
};

//step 3
function validateSignup(formData) {
  const password = formData.get('password');
  const repeat = formData.get('password_repeat');

  if (password.length < 6) {
    showFeedback("Password must be at least 6 characters.");
    return false;
  }
  if (password !== repeat) {
    showFeedback("Passwords do not match.");
    return false;
  }
  return true;
}

function showFeedback(message) {
  const el = document.getElementById("feedback-area");
  if (el) el.textContent = message;
}

//Step 4 and 5
function handleSignup(event) {
  event.preventDefault(); // Prevent page reload
  const form = event.target;
  const formData = new FormData(form);

  // Convert FormData to object for serverstub
  const data = Object.fromEntries(formData.entries());

  if (!validateSignup(formData)) return;

  const result = serverstub.signUp(data);

  if (result.success) {
    showFeedback("Signup successful! You can now log in.");
    form.reset();
  } else {
    showFeedback(result.message);
  }
}

function handleLogin(event) {
  event.preventDefault();
  const form = event.target;
  const email = form.email.value;
  const password = form.password.value;

  const result = serverstub.signIn(email, password);

  if (result.success) {
    localStorage.setItem("token", result.data); // save token
    displayView("profile-view");
    initProfileView();
  } else {
    showFeedback(result.message);
  }
}

//step 6
function openTab(tabName) {
  // hiide all panels
  const panels = document.getElementsByClassName("tab-panel");
  for (let p of panels) p.style.display = "none";

  // show selected
  document.getElementById(tabName + "-panel").style.display = "block";
}

//step 7
function changePassword() {
  const token = localStorage.getItem("token");
  const oldPass = document.getElementById("old-pass").value;
  const newPass = document.getElementById("new-pass").value;
  const rptPass = document.getElementById("new-pass-rpt").value;

  if (newPass !== rptPass) {
    document.getElementById("account-feedback").innerText = "New passwords don't match.";
    return;
  }

  const result = serverstub.changePassword(token, oldPass, newPass);
  document.getElementById("account-feedback").innerText = result.message;
}

function handleLogout() {
  const token = localStorage.getItem("token");
  serverstub.signOut(token);
  localStorage.removeItem("token");
  displayView("welcome-view");
}

//step 8
function initProfileView() {
  loadUserInfo();
  refreshWall();
}

function loadUserInfo() {
  const token = localStorage.getItem("token");
  const userData = serverstub.getUserDataByToken(token);
  if (userData.success) {
    const u = userData.data;
    document.getElementById("user-info").innerHTML =
      `<p>Name: ${u.firstname} ${u.familyname}</p>
             <p>Email: ${u.email}</p>
             <p>City: ${u.city}</p>`;
  }
}

function refreshWall() {
  const token = localStorage.getItem("token");
  const msgs = serverstub.getUserMessagesByToken(token);

  const wallDiv = document.getElementById("wall-messages");
  wallDiv.innerHTML = ""; // Clear current

  if (msgs.success) {
    msgs.data.forEach(msg => {
      wallDiv.innerHTML += `<div class="message"><b>${msg.writer}</b>: ${msg.content}</div>`;
    });
  }
}

function postToWall() {
  const token = localStorage.getItem("token");
  const content = document.getElementById("wall-input").value;
  // We need our own email to post to our own wall
  const user = serverstub.getUserDataByToken(token).data;

  if (content.trim() === "") return;

  serverstub.postMessage(token, content, user.email);
  document.getElementById("wall-input").value = "";
  refreshWall();
}


//step 9, perhaps writing helper functions for step 8 and 9 would be more perferable, will keep as is for now.
function browseUser() {
  const email = document.getElementById("browse-email").value;
  const token = localStorage.getItem("token");

  const result = serverstub.getUserDataByEmail(token, email);
  const container = document.getElementById("browse-result");

  if (result.success) {
    const u = result.data;
    container.innerHTML = `
            <h3>${u.firstname}'s Wall</h3>
            <div id="browse-wall-msgs"></div>
            <textarea id="browse-wall-input"></textarea>
            <button onclick="postToBrowseWall('${u.email}')">Post</button>
            <button onclick="refreshBrowseWall('${u.email}')">Refresh</button>
        `;
    refreshBrowseWall(u.email);
  } else {
    container.innerText = "User not found.";
  }
}

function refreshBrowseWall(email) {
  const token = localStorage.getItem("token");
  const msgs = serverstub.getUserMessagesByEmail(token, email);
  const wallDiv = document.getElementById("browse-wall-msgs");

  wallDiv.innerHTML = "";
  if (msgs.success) {
    msgs.data.forEach(msg => {
      wallDiv.innerHTML += `<div class="message"><b>${msg.writer}</b>: ${msg.content}</div>`;
    });
  }
}

function postToBrowseWall(email) {
  const token = localStorage.getItem("token");
  const content = document.getElementById("browse-wall-input").value;
  serverstub.postMessage(token, content, email);
  refreshBrowseWall(email);
}