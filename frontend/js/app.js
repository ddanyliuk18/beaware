/**
 * Main Application Logic
 * Handles Authentication and Workspace Modals
 */
document.addEventListener('DOMContentLoaded', () => {

    // =========================================
    // 1. AUTHENTICATION MODAL LOGIC
    // =========================================
    const authModal = document.getElementById('auth-modal');
    const btnCloseAuthModal = document.getElementById('btn-close-modal');
    const btnCreateWorkspaceHero = document.getElementById('btn-create-workspace');
    const btnSignInHero = document.getElementById('btn-sign-in-hero');
    const viewSignUp = document.getElementById('view-sign-up');
    const viewSignIn = document.getElementById('view-sign-in');
    const switchToSignIn = document.getElementById('switch-to-signin');
    const switchToSignUp = document.getElementById('switch-to-signup');

    function openAuthModal(viewType) {
        if (!authModal) return;
        authModal.classList.remove('hidden');
        
        if (viewType === 'signin') {
            viewSignUp.classList.add('hidden');
            viewSignIn.classList.remove('hidden');
        } else {
            viewSignIn.classList.add('hidden');
            viewSignUp.classList.remove('hidden');
        }
    }

    function closeAuthModal() {
        if (authModal) authModal.classList.add('hidden');
    }

    if (btnCreateWorkspaceHero) btnCreateWorkspaceHero.addEventListener('click', () => openAuthModal('signup'));
    if (btnSignInHero) btnSignInHero.addEventListener('click', () => openAuthModal('signin'));
    if (btnCloseAuthModal) btnCloseAuthModal.addEventListener('click', closeAuthModal);

    if (authModal) {
        authModal.addEventListener('click', (e) => {
            if (e.target === authModal) closeAuthModal();
        });
    }

    if (switchToSignIn) {
        switchToSignIn.addEventListener('click', () => {
            viewSignUp.classList.add('hidden');
            viewSignIn.classList.remove('hidden');
        });
    }

    if (switchToSignUp) {
        switchToSignUp.addEventListener('click', () => {
            viewSignIn.classList.add('hidden');
            viewSignUp.classList.remove('hidden');
        });
    }

    // =========================================
    // 2. AUTH FORMS VALIDATION & SUBMISSION
    // =========================================
    const formSignUp = document.getElementById('form-signup');
    const formSignIn = document.getElementById('form-signin');

    function checkInputs(inputs, button) {
        let allFilled = true;
        inputs.forEach(input => {
            if (input.value.trim() === '') allFilled = false;
        });

        if (allFilled) {
            button.classList.remove('disabled');
            button.removeAttribute('disabled');
        } else {
            button.classList.add('disabled');
            button.setAttribute('disabled', 'true');
        }
    }
    const API = 'http://localhost:3000/api';
    const signupError = document.getElementById('signup-error');
    const signinError = document.getElementById('signin-error');

    // Check if user is already logged in
    if (localStorage.getItem('token')) {
        window.location.href = 'workspaces.html';
        return;
    }

    if (formSignUp) {
        const inputsSignUp = formSignUp.querySelectorAll('input');
        const btnSubmitSignUp = formSignUp.querySelector('.btn-submit');
        const emailInput = formSignUp.querySelector('input[type="email"]');
        const passwordInput = formSignUp.querySelector('input[type="password"]');
        
        inputsSignUp.forEach(input => {
            input.addEventListener('input', () => checkInputs(inputsSignUp, btnSubmitSignUp));
        });

        formSignUp.addEventListener('submit', async (e) => {
            e.preventDefault(); 
            signupError?.classList.add('hidden');

            try {
                const res = await fetch(`${API}/auth/signup`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: emailInput.value.trim(),
                        password: passwordInput.value
                    })
                });
                
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.error?.message || 'Failed to sign up');
                }

                console.log('Sign Up successful');
                localStorage.setItem('token', data.token);
                localStorage.setItem('userEmail', data.user.email);
                closeAuthModal();
                formSignUp.reset();
                checkInputs(inputsSignUp, btnSubmitSignUp);
                window.location.href = 'workspaces.html';
            } catch (err) {
                console.error(err);
                if (signupError) {
                    signupError.textContent = err.message;
                    signupError.classList.remove('hidden');
                }
            }
        });
    }

    if (formSignIn) {
        const inputsSignIn = formSignIn.querySelectorAll('input');
        const btnSubmitSignIn = formSignIn.querySelector('.btn-submit');
        const emailInput = formSignIn.querySelector('input[type="email"]');
        const passwordInput = formSignIn.querySelector('input[type="password"]');
        
        inputsSignIn.forEach(input => {
            input.addEventListener('input', () => checkInputs(inputsSignIn, btnSubmitSignIn));
        });

        formSignIn.addEventListener('submit', async (e) => {
            e.preventDefault();
            signinError?.classList.add('hidden');

            try {
                const res = await fetch(`${API}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: emailInput.value.trim(),
                        password: passwordInput.value
                    })
                });

                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.error?.message || 'Failed to sign in');
                }

                console.log('Sign In successful');
                localStorage.setItem('token', data.token);
                localStorage.setItem('userEmail', data.user.email);
                closeAuthModal();
                formSignIn.reset();
                checkInputs(inputsSignIn, btnSubmitSignIn);
                window.location.href = 'workspaces.html';
            } catch (err) {
                console.error(err);
                if (signinError) {
                    signinError.textContent = err.message;
                    signinError.classList.remove('hidden');
                }
            }
        });
    }

    // =========================================
    // 3. WORKSPACE MODAL LOGIC (Create / Join)
    // =========================================
    const wsModal = document.getElementById('workspace-modal');
    const btnOpenWsModal = document.getElementById('btn-open-workspace-modal');
    const btnCloseWsModal = document.getElementById('btn-close-ws-modal');
    
    const viewWsChoose = document.getElementById('view-ws-choose');
    const viewWsCreate = document.getElementById('view-ws-create');
    const viewWsJoin = document.getElementById('view-ws-join');
    
    const btnGotoCreate = document.getElementById('btn-goto-create');
    const btnGotoJoin = document.getElementById('btn-goto-join');

    const formCreateWs = document.getElementById('form-create-ws');
    const formJoinWs = document.getElementById('form-join-ws');

    function closeWsModal() {
        if (wsModal) wsModal.classList.add('hidden');
    }

    if (btnOpenWsModal) {
        btnOpenWsModal.addEventListener('click', () => {
            wsModal.classList.remove('hidden');
            viewWsChoose.classList.remove('hidden');
            viewWsCreate.classList.add('hidden');
            viewWsJoin.classList.add('hidden');
        });
    }

    if (btnCloseWsModal) btnCloseWsModal.addEventListener('click', closeWsModal);

    if (wsModal) {
        wsModal.addEventListener('click', (e) => {
            if (e.target === wsModal) closeWsModal();
        });
    }

    if (btnGotoCreate) {
        btnGotoCreate.addEventListener('click', () => {
            viewWsChoose.classList.add('hidden');
            viewWsCreate.classList.remove('hidden');
        });
    }

    if (btnGotoJoin) {
        btnGotoJoin.addEventListener('click', () => {
            viewWsChoose.classList.add('hidden');
            viewWsJoin.classList.remove('hidden');
        });
    }

    // Workspace Inputs Validation (Show success icon)
    const validateWsInputs = document.querySelectorAll('.validate-input');
    validateWsInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            const icon = e.target.nextElementSibling; 
            if (icon && e.target.value.length > 2) {
                icon.classList.remove('hidden');
            } else if (icon) {
                icon.classList.add('hidden');
            }
        });
    });

    // Handle Workspace Creation/Join Form Submission
    const handleWorkspaceSubmit = (e) => {
        e.preventDefault();
        
        // TODO: Add backend API call to create or join workspace
        console.log('Workspace action submitted.');

        // Redirect to the new workspace dashboard page
        window.location.href = 'workspaces.html';
    };

    if (formCreateWs) formCreateWs.addEventListener('submit', handleWorkspaceSubmit);
    if (formJoinWs) formJoinWs.addEventListener('submit', handleWorkspaceSubmit);

});