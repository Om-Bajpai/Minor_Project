// ================================
// Food Nova Login JavaScript
// ================================

const form = document.getElementById("loginForm");
const email = document.getElementById("email");
const password = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

// Show / Hide Password
togglePassword.addEventListener("click", function () {

    if (password.type === "password") {
        password.type = "text";
        togglePassword.classList.remove("fa-eye");
        togglePassword.classList.add("fa-eye-slash");
    } else {
        password.type = "password";
        togglePassword.classList.remove("fa-eye-slash");
        togglePassword.classList.add("fa-eye");
    }

});

// Login
form.addEventListener("submit", function (e) {

    e.preventDefault();

    const emailValue = email.value.trim();
    const passwordValue = password.value.trim();

    if (emailValue === "" || passwordValue === "") {
        alert("Please enter Email and Password.");
        return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(emailValue)) {
        alert("Enter a valid Email Address.");
        return;
    }

    if (passwordValue.length < 6) {
        alert("Password must be at least 6 characters.");
        return;
    }

    alert("Login Successful!");

    // Save login status
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("userEmail", emailValue);

    // Redirect to Home Page
    window.location.href = "./index.html";

});