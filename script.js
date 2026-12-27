
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";


// =====================================
// FIREBASE CONFIGURATION
// =====================================

const firebaseConfig = {
  apiKey: "AIzaSyD7luVQpP4TngFnHZBg-Mnxt45fmftwWt8",
  authDomain: "angel-6cce6.firebaseapp.com",
  projectId: "angel-6cce6",
  storageBucket: "angel-6cce6.firebasestorage.app",
  messagingSenderId: "672455060505",
  appId: "1:672455060505:web:c70e88ef3c332893a78e88",
  measurementId: "G-323BR898LK"
};


// =====================================
// INITIALIZE FIREBASE
// =====================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);


// =====================================
// GOOGLE AUTHENTICATION
// =====================================

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});


// =====================================
// REDIRECT DESTINATION
// =====================================

const REDIRECT_URL =
  "https://sites.google.com/view/angelannppendejito/home";


// =====================================
// HTML ELEMENTS
// =====================================

const authForm = document.getElementById("authForm");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const nameField = document.getElementById("nameField");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");

const switchMode = document.getElementById("switchMode");
const switchLabel = document.getElementById("switchLabel");

const togglePassword = document.getElementById("togglePassword");

const messageBox = document.getElementById("message");


// =====================================
// AUTHENTICATION STATE
// =====================================

let isSignup = true;
let isProcessing = false;


// =====================================
// FIREBASE PERSISTENCE
// =====================================

const persistenceReady = setPersistence(
  auth,
  browserLocalPersistence
).catch(error => {
  console.error("Persistence error:", error);
  throw error;
});


// =====================================
// MESSAGE HANDLER
// =====================================

function showMessage(message, type = "error") {
  messageBox.textContent = message;
  messageBox.className = `message show ${type}`;
}

function clearMessage() {
  messageBox.textContent = "";
  messageBox.className = "message";
}


// =====================================
// LOADING HANDLER
// =====================================

function setLoading(loading, text = "") {
  isProcessing = loading;

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;
  switchMode.disabled = loading;

  if (loading) {
    submitBtn.textContent = text || "PLEASE WAIT...";
  } else {
    submitBtn.textContent = isSignup
      ? "CREATE ACCOUNT"
      : "LOGIN";
  }
}


// =====================================
// ERROR HANDLER
// =====================================

function getErrorMessage(error) {
  console.error("Firebase error:", error);

  switch (error.code) {

    case "auth/email-already-in-use":
      return "This email is already registered. Please log in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must contain at least 6 characters.";

    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in window.";

    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase.";

    case "auth/operation-not-allowed":
      return "This authentication method is not enabled in Firebase.";

    case "auth/network-request-failed":
      return "Network error. Please check your connection.";

    case "auth/account-exists-with-different-credential":
      return "This email is already registered using another sign-in method.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    default:
      return error.message || "Something went wrong. Please try again.";
  }
}


// =====================================
// SUCCESSFUL AUTHENTICATION REDIRECT
// =====================================

function redirectAfterSuccess() {

  showMessage(
    "Authentication successful! Redirecting...",
    "success"
  );

  setTimeout(() => {
    window.location.replace(REDIRECT_URL);
  }, 1000);

}


// =====================================
// SWITCH BETWEEN SIGNUP AND LOGIN
// =====================================

switchMode.addEventListener("click", () => {

  if (isProcessing) return;

  isSignup = !isSignup;

  clearMessage();
  authForm.reset();

  if (isSignup) {

    formTitle.textContent = "Create Account";

    formSubtitle.textContent =
      "Join us and discover your signature scent.";

    submitBtn.textContent = "CREATE ACCOUNT";

    switchLabel.textContent =
      "Already have an account?";

    switchMode.textContent = "LOGIN";

    nameField.classList.remove("hidden");

    nameInput.required = true;

    passwordInput.autocomplete = "new-password";

  } else {

    formTitle.textContent = "Welcome Back";

    formSubtitle.textContent =
      "Your fragrance journey continues here.";

    submitBtn.textContent = "LOGIN";

    switchLabel.textContent =
      "Don't have an account?";

    switchMode.textContent = "SIGN UP";

    nameField.classList.add("hidden");

    nameInput.required = false;

    passwordInput.autocomplete = "current-password";

  }

  passwordInput.type = "password";
  togglePassword.textContent = "SHOW";

});


// =====================================
// SHOW / HIDE PASSWORD
// =====================================

togglePassword.addEventListener("click", () => {

  const isHidden = passwordInput.type === "password";

  passwordInput.type = isHidden
    ? "text"
    : "password";

  togglePassword.textContent = isHidden
    ? "HIDE"
    : "SHOW";

});


// =====================================
// EMAIL SIGNUP AND LOGIN
// =====================================

authForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (isProcessing) return;

  clearMessage();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const fullName = nameInput.value.trim();

  if (!email || !password) {
    showMessage("Please complete all required fields.");
    return;
  }

  if (isSignup && !fullName) {
    showMessage("Please enter your full name.");
    return;
  }

  if (password.length < 6) {
    showMessage("Password must contain at least 6 characters.");
    return;
  }

  setLoading(true);

  try {

    await persistenceReady;

    if (isSignup) {

      // CREATE ACCOUNT

      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // SAVE FULL NAME

      await updateProfile(userCredential.user, {
        displayName: fullName
      });

      console.log(
        "Successfully registered:",
        userCredential.user.uid
      );

    } else {

      // LOGIN ACCOUNT

      const userCredential =
        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

      console.log(
        "Successfully logged in:",
        userCredential.user.uid
      );

    }

    // REDIRECT AFTER SUCCESS

    redirectAfterSuccess();

  } catch (error) {

    showMessage(getErrorMessage(error));

    setLoading(false);

  }

});


// =====================================
// GOOGLE SIGNUP AND LOGIN
// =====================================

googleBtn.addEventListener("click", async () => {

  if (isProcessing) return;

  clearMessage();

  setLoading(true, "CONNECTING TO GOOGLE...");

  try {

    await persistenceReady;

    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    console.log(
      "Google authentication successful:",
      result.user.uid
    );

    // FIREBASE AUTOMATICALLY CREATES
    // NEW GOOGLE ACCOUNTS OR LOGS IN EXISTING USERS.

    redirectAfterSuccess();

  } catch (error) {

    showMessage(getErrorMessage(error));

    setLoading(false);

  }

});


// =====================================
// AUTHENTICATION INITIALIZATION
// =====================================

console.log("Victoria's Secret Firebase authentication ready.");
