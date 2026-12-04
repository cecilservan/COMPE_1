
// @ts-nocheck
"use strict";

/* ==============================
   TRICYCLEGO ONLINE BOOKING
   ============================== */

// STORAGE KEYS
const USERS_KEY = "tricycleUsers";
const BOOKINGS_KEY = "tricycleBookings";
const SESSION_KEY = "currentUser";


// ==============================
// STORAGE FUNCTIONS
// ==============================

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch (error) {
        return [];
    }
}

function getBookings() {
    try {
        return JSON.parse(localStorage.getItem(BOOKINGS_KEY)) || [];
    } catch (error) {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function saveBookings(bookings) {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
}

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch (error) {
        return null;
    }
}


// ==============================
// INITIALIZE WEBSITE
// ==============================

document.addEventListener("DOMContentLoaded", function() {

    showHome();

    // Set minimum booking date
    const dateInput = document.getElementById("bookingDate");

    if (dateInput) {
        const today = new Date();

        const localDate =
            today.getFullYear() + "-" +
            String(today.getMonth() + 1).padStart(2, "0") + "-" +
            String(today.getDate()).padStart(2, "0");

        dateInput.min = localDate;
    }

    // LOGIN FORM
    document.getElementById("loginForm").addEventListener(
        "submit",
        loginUser
    );

    // REGISTER FORM
    document.getElementById("registerForm").addEventListener(
        "submit",
        registerUser
    );

    // BOOKING FORM
    document.getElementById("bookingForm").addEventListener(
        "submit",
        createBooking
    );

});


// ==============================
// PAGE NAVIGATION
// ==============================

// SHOW MAIN PAGE FIRST
function showHome() {

    document.getElementById("homePage").classList.remove("hidden");

    document.getElementById("authPage").classList.add("hidden");

    document.getElementById("dashboardPage").classList.add("hidden");

}

// SHOW LOGIN PAGE
function showLogin() {

    document.getElementById("homePage").classList.add("hidden");

    document.getElementById("authPage").classList.remove("hidden");

    document.getElementById("dashboardPage").classList.add("hidden");

    document.getElementById("loginPage").classList.remove("hidden");

    document.getElementById("registerPage").classList.add("hidden");

}

// SHOW REGISTER PAGE
function showRegister() {

    document.getElementById("homePage").classList.add("hidden");

    document.getElementById("authPage").classList.remove("hidden");

    document.getElementById("dashboardPage").classList.add("hidden");

    document.getElementById("loginPage").classList.add("hidden");

    document.getElementById("registerPage").classList.remove("hidden");

}


// ==============================
// SHOW / HIDE PASSWORD
// ==============================

function togglePassword(inputId, button) {

    const passwordInput = document.getElementById(inputId);

    if (!passwordInput) return;

    if (passwordInput.type === "password") {

        passwordInput.type = "text";

        button.textContent = "Hide";

    } else {

        passwordInput.type = "password";

        button.textContent = "Show";

    }

}


// ==============================
// PASSWORD VALIDATION
// ==============================

function isStrongPassword(password) {

    const passwordPattern =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$/;

    return passwordPattern.test(password);

}


// ==============================
// DISPLAY MESSAGES
// ==============================

function showMessage(elementId, message, type) {

    const element = document.getElementById(elementId);

    if (!element) return;

    element.textContent = message;

    element.className = "message " + type;

}


// ==============================
// REGISTER ACCOUNT
// ==============================

function registerUser(event) {

    event.preventDefault();

    const name = document.getElementById("regName").value.trim();

    const email = document.getElementById("regEmail").value.trim().toLowerCase();

    const phone = document.getElementById("regPhone").value.trim();

    const password = document.getElementById("regPassword").value;

    const confirmPassword = document.getElementById("confirmPassword").value;

    const role = document.getElementById("regRole").value;

    const users = getUsers();

    // CHECK PHONE NUMBER
    if (!/^09[0-9]{9}$/.test(phone)) {

        showMessage(
            "registerMessage",
            "Enter a valid 11-digit Philippine phone number.",
            "error"
        );

        return;
    }

    // CHECK PASSWORD
    if (!isStrongPassword(password)) {

        showMessage(
            "registerMessage",
            "Password needs 8 characters, uppercase, lowercase, number, and special character.",
            "error"
        );

        return;
    }

    // CHECK CONFIRM PASSWORD
    if (password !== confirmPassword) {

        showMessage(
            "registerMessage",
            "Passwords do not match!",
            "error"
        );

        return;
    }

    // CHECK EXISTING EMAIL
    const existingUser = users.find(function(user) {

        return user.email === email;

    });

    if (existingUser) {

        showMessage(
            "registerMessage",
            "Email is already registered!",
            "error"
        );

        return;
    }

    // CREATE NEW ACCOUNT
    const newUser = {

        id: "USER-" + Date.now(),

        name: name,

        email: email,

        phone: phone,

        password: password,

        role: role

    };

    users.push(newUser);

    saveUsers(users);

    document.getElementById("registerForm").reset();

    showMessage(
        "registerMessage",
        "Registration successful! Please login.",
        "success"
    );

    setTimeout(function() {

        showLogin();

    }, 1200);

}


// ==============================
// LOGIN ACCOUNT
// ==============================

function loginUser(event) {

    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();

    const password = document.getElementById("loginPassword").value;

    const role = document.getElementById("loginRole").value;

    const users = getUsers();

    // FIND ACCOUNT
    const user = users.find(function(account) {

        return account.email === email &&
            account.password === password &&
            account.role === role;

    });

    if (!user) {

        showMessage(
            "loginMessage",
            "Incorrect email, password, or account type.",
            "error"
        );

        return;
    }

    // SAVE SESSION
    const session = {

        id: user.id,

        name: user.name,

        email: user.email,

        phone: user.phone,

        role: user.role

    };

    localStorage.setItem(
        SESSION_KEY,
        JSON.stringify(session)
    );

    document.getElementById("loginForm").reset();

    openDashboard();

}


// ==============================
// OPEN DASHBOARD
// ==============================

function openDashboard() {

    const user = getCurrentUser();

    if (!user) {

        showLogin();

        return;
    }

    document.getElementById("homePage").classList.add("hidden");

    document.getElementById("authPage").classList.add("hidden");

    document.getElementById("dashboardPage").classList.remove("hidden");

    document.getElementById("welcomeUser").textContent =
        "Welcome, " + user.name + " (" + user.role + ")";

    if (user.role === "Passenger") {

        document.getElementById("passengerDashboard").classList.remove("hidden");

        document.getElementById("driverDashboard").classList.add("hidden");

        document.getElementById("bookingName").value = user.name;

        document.getElementById("bookingPhone").value = user.phone;

        displayPassengerBookings();

    } else {

        document.getElementById("driverDashboard").classList.remove("hidden");

        document.getElementById("passengerDashboard").classList.add("hidden");

        displayDriverBookings();

    }

}


// ==============================
// LOGOUT
// ==============================

function logout() {

    localStorage.removeItem(SESSION_KEY);

    document.getElementById("loginForm").reset();

    document.getElementById("registerForm").reset();

    document.getElementById("bookingForm").reset();

    showHome();

}


// ==============================
// CREATE BOOKING
// ==============================

function createBooking(event) {

    event.preventDefault();

    const user = getCurrentUser();

    if (!user || user.role !== "Passenger") {

        showMessage(
            "bookingMessage",
            "Please login as a passenger.",
            "error"
        );

        return;
    }

    const name = document.getElementById("bookingName").value.trim();

    const phone = document.getElementById("bookingPhone").value.trim();

    const pickup = document.getElementById("pickup").value.trim();

    const destination = document.getElementById("destination").value.trim();

    const date = document.getElementById("bookingDate").value;

    const time = document.getElementById("bookingTime").value;

    const passengers = document.getElementById("passengers").value;

    const payment = document.getElementById("paymentMethod").value;

    // VALIDATE PHONE
    if (!/^09[0-9]{9}$/.test(phone)) {

        showMessage(
            "bookingMessage",
            "Enter a valid 11-digit phone number.",
            "error"
        );

        return;
    }

    // VALIDATE LOCATIONS
    if (pickup.toLowerCase() === destination.toLowerCase()) {

        showMessage(
            "bookingMessage",
            "Pickup and destination must be different.",
            "error"
        );

        return;
    }

    // VALIDATE DATE AND TIME
    const selectedDate = new Date(date + "T" + time);

    if (Number.isNaN(selectedDate.getTime()) ||
        selectedDate.getTime() <= Date.now()) {

        showMessage(
            "bookingMessage",
            "Please choose a future booking date and time.",
            "error"
        );

        return;
    }

    // CREATE BOOKING
    const bookings = getBookings();

    const newBooking = {

        id: "BOOK-" + Date.now(),

        userId: user.id,

        name: name,

        phone: phone,

        pickup: pickup,

        destination: destination,

        date: date,

        time: time,

        passengers: passengers,

        payment: payment,

        status: "Pending"

    };

    bookings.push(newBooking);

    saveBookings(bookings);

    document.getElementById("bookingForm").reset();

    document.getElementById("bookingName").value = user.name;

    document.getElementById("bookingPhone").value = user.phone;

    showMessage(
        "bookingMessage",
        "Your booking has been submitted successfully!",
        "success"
    );

    displayPassengerBookings();

}


// ==============================
// PASSENGER BOOKING HISTORY
// ==============================

function displayPassengerBookings() {

    const user = getCurrentUser();

    if (!user) return;

    const bookings = getBookings();

    const myBookings = bookings.filter(function(booking) {

        return booking.userId === user.id;

    });

    const container = document.getElementById("bookingHistory");

    container.innerHTML = "";

    if (myBookings.length === 0) {

        container.textContent = "No bookings yet.";

        return;
    }

    myBookings.slice().reverse().forEach(function(booking) {

        const card = document.createElement("div");

        card.className = "booking-item";

        const details = document.createElement("p");

        details.textContent =
            "Booking ID: " + booking.id +
            "\nName: " + booking.name +
            "\nPickup: " + booking.pickup +
            "\nDestination: " + booking.destination +
            "\nDate: " + booking.date +
            "\nTime: " + booking.time +
            "\nPassengers: " + booking.passengers +
            "\nPayment: " + booking.payment +
            "\nStatus: " + booking.status;

        details.style.whiteSpace = "pre-line";

        card.appendChild(details);

        // CANCEL BUTTON
        if (booking.status === "Pending") {

            const cancelButton = document.createElement("button");

            cancelButton.textContent = "Cancel Booking";

            cancelButton.className = "cancel-btn";

            cancelButton.addEventListener("click", function() {

                cancelBooking(booking.id);

            });

            card.appendChild(cancelButton);

        }

        container.appendChild(card);

    });

}


// ==============================
// CANCEL BOOKING
// ==============================

function cancelBooking(bookingId) {

    const confirmCancel = confirm(
        "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    const bookings = getBookings();

    const updatedBookings = bookings.map(function(booking) {

        if (booking.id === bookingId &&
            booking.status === "Pending") {

            booking.status = "Cancelled";

        }

        return booking;

    });

    saveBookings(updatedBookings);

    displayPassengerBookings();

}


// ==============================
// DRIVER DASHBOARD
// ==============================

function displayDriverBookings() {

    const bookings = getBookings();

    const container = document.getElementById("driverBookings");

    container.innerHTML = "";

    if (bookings.length === 0) {

        container.textContent = "No booking requests yet.";

        return;
    }

    bookings.slice().reverse().forEach(function(booking) {

        const card = document.createElement("div");

        card.className = "booking-item";

        const details = document.createElement("p");

        details.textContent =
            "Booking ID: " + booking.id +
            "\nPassenger: " + booking.name +
            "\nPhone: " + booking.phone +
            "\nPickup: " + booking.pickup +
            "\nDestination: " + booking.destination +
            "\nDate: " + booking.date +
            "\nTime: " + booking.time +
            "\nPassengers: " + booking.passengers +
            "\nPayment: " + booking.payment +
            "\nStatus: " + booking.status;

        details.style.whiteSpace = "pre-line";

        card.appendChild(details);

        // ACCEPT OR REJECT
        if (booking.status === "Pending") {

            addDriverButton(
                card,
                "Accept",
                "accept-btn",
                booking.id,
                "Accepted"
            );

            addDriverButton(
                card,
                "Reject",
                "reject-btn",
                booking.id,
                "Rejected"
            );

        }

        // COMPLETE RIDE
        else if (booking.status === "Accepted") {

            addDriverButton(
                card,
                "Complete Ride",
                "complete-btn",
                booking.id,
                "Completed"
            );

        }

        container.appendChild(card);

    });

}


// ==============================
// DRIVER ACTION BUTTONS
// ==============================

function addDriverButton(
    card,
    text,
    className,
    bookingId,
    newStatus
) {

    const button = document.createElement("button");

    button.textContent = text;

    button.className = "driver-btn " + className;

    button.addEventListener("click", function() {

        updateBookingStatus(bookingId, newStatus);

    });

    card.appendChild(button);

}


// ==============================
// UPDATE BOOKING STATUS
// ==============================

function updateBookingStatus(bookingId, newStatus) {

    const bookings = getBookings();

    const updatedBookings = bookings.map(function(booking) {

        if (booking.id === bookingId) {

            booking.status = newStatus;

        }

        return booking;

    });

    saveBookings(updatedBookings);

    displayDriverBookings();

}

// ==============================
// END OF TRICYCLEGO
// ==============================
