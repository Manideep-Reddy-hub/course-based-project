// Contact Form Submission & History (MODIFIED)
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("bookingForm");
    const successOverlay = document.getElementById('confirmOverlay');
    const closeSuccessOverlay = document.getElementById('closeOverlay');
    const historyEl = document.getElementById('submissionHistory');
    
    // NEW ELEMENTS FOR SIGN IN REQUIRED MODAL
    const signInOverlay = document.getElementById('signInRequiredOverlay');
    const closeSignInOverlay = document.getElementById('closeSignInOverlay');

    // show submission count from localStorage
    function refreshHistory() {
        const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
        if (historyEl) {
            historyEl.textContent = submissions.length ? `You have made ${submissions.length} request(s).` : '';
        }
    }

    refreshHistory();

    if (form) {
        form.addEventListener('submit', async (e) => { // Added 'async'
            e.preventDefault(); 
            
            const storedEmail = sessionStorage.getItem('loggedInUserEmail'); 

            // --- AUTHENTICATION CHECK: If NOT logged in, show modal ---
            if (!storedEmail) {
                const signInOverlay = document.getElementById('signInRequiredOverlay');
                if (signInOverlay) {
                    signInOverlay.classList.remove('hidden');
                }
                return; // Stop form processing
            }
            // --- END AUTHENTICATION CHECK ---
            
            // Proceed with submission only if logged in
            const data = {
                name: form.name.value.trim(),
                email: form.email.value.trim(), // Use email from the form or storedEmail for backend validation
                phone: form.phone.value.trim(),
                car: form.car.value,
                message: form.message.value.trim(),
                at: new Date().toISOString()
            };

            // Basic front-end validation
            if (!data.name || !data.email || !data.phone) {
                alert('Please fill name, email and phone.');
                return;
            }
            
            // --- SEND DATA TO BACKEND API ---
            try {
                const response = await fetch('/api/submit-request', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                const result = await response.json();

                if (response.ok) {
                    // Success logic: save locally (optional, for history), show overlay
                    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
                    submissions.push(data); // Save the submission data
                    localStorage.setItem('submissions', JSON.stringify(submissions));

                    const successOverlay = document.getElementById('confirmOverlay');
                    if (successOverlay) successOverlay.classList.remove('hidden');

                    refreshHistory(); // Update history count
                    form.reset(); // Clear form

                } else {
                    // Handle server-side errors (e.g., validation failed)
                    alert(`Submission Failed: ${result.message || 'Server error'}`);
                }

            } catch (error) {
                console.error('Network Error:', error);
                alert('Could not connect to the server. Please check your connection.');
            }
        });
    }   

    // Existing close success overlay logic
    if (closeSuccessOverlay) {
        closeSuccessOverlay.addEventListener('click', () => {
            successOverlay.classList.add('hidden');
        });
    }

    // NEW close sign-in required overlay logic
    if (closeSignInOverlay) {
        closeSignInOverlay.addEventListener('click', () => {
            signInOverlay.classList.add('hidden');
        });
    }
    
    const callBtn = document.getElementById('callMe');
    if (callBtn) {
        callBtn.addEventListener('click', () => {
            alert('Thanks — our team will call you back within 1 hour during business hours.');
        });
    }
});


// DROPDOWN AUTHENTICATION LOGIC (Restored from previous step's successful implementation)
document.addEventListener('DOMContentLoaded', function() {
    const authLink = document.getElementById('auth-link');
    const authLinkContainer = document.querySelector('.auth-dropdown-container');
    const dropdownMenu = document.getElementById('dropdown-menu');
    const dropdownEmailEl = document.getElementById('dropdown-email');
    const signoutLink = document.getElementById('signout-link');
    
    const storedEmail = sessionStorage.getItem('loggedInUserEmail');

    function signOut(e) {
        e.preventDefault();
        sessionStorage.removeItem('loggedInUserEmail');
        window.location.reload(); 
    }

    if (storedEmail && authLink && dropdownMenu) {
        const username = storedEmail.split('@')[0];

        authLink.textContent = username;
        authLink.href = '#';
        
        // Remove styling related to the Sign In button look
        authLink.style.border = 'none'; 
        authLink.style.color = '#fff'; 
        authLink.style.padding = '5px 10px'; 
        
        dropdownEmailEl.textContent = storedEmail;
        
        authLink.addEventListener('click', function(e) {
            e.preventDefault();
            dropdownMenu.classList.toggle('hidden');
        });
        
        if (signoutLink) {
            signoutLink.addEventListener('click', signOut);
        }
        
        document.addEventListener('click', function(e) {
            if (authLinkContainer && !authLinkContainer.contains(e.target) && !dropdownMenu.classList.contains('hidden')) {
                dropdownMenu.classList.add('hidden');
            }
        });

    } else if (authLink) {
        authLink.href = 'signin.html';
        authLink.textContent = 'Sign In';
        // Restore styling for the Sign In button look
        authLink.style.cssText = 'color: #00bfff; border: 1px solid #00bfff; padding: 5px 10px; border-radius: 5px; text-decoration: none;';

        if (dropdownMenu) dropdownMenu.classList.add('hidden');
    }
});