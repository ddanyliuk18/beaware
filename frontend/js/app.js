// DOM Elements
const authModal = document.getElementById('auth-modal');
const btnCloseModal = document.getElementById('btn-close-modal');

const btnCreateWorkspace = document.getElementById('btn-create-workspace');
const btnSignInHero = document.getElementById('btn-sign-in-hero');

const viewSignUp = document.getElementById('view-sign-up');
const viewSignIn = document.getElementById('view-sign-in');

const switchTosignIn = document.getElementById('switch-to-signin');
const switchToSignUp = document.getElementById('switch-to-signup');

// Modal Logic
function openModal(viewType) {
    authModal.classList.remove('hidden');
    
    if (viewType === 'signin') {
        viewSignUp.classList.add('hidden');
        viewSignIn.classList.remove('hidden');
    } else {
        viewSignIn.classList.add('hidden');
        viewSignUp.classList.remove('hidden');
    }
}

function closeModal() {
    authModal.classList.add('hidden');
}

// Event Listeners for Modal
btnCreateWorkspace.addEventListener('click', () => openModal('signup'));
btnSignInHero.addEventListener('click', () => openModal('signin'));
btnCloseModal.addEventListener('click', closeModal);

authModal.addEventListener('click', (e) => {
    if (e.target === authModal) {
        closeModal();
    }
});

switchTosignIn.addEventListener('click', () => {
    viewSignUp.classList.add('hidden');
    viewSignIn.classList.remove('hidden');
});

switchToSignUp.addEventListener('click', () => {
    viewSignIn.classList.add('hidden');
    viewSignUp.classList.remove('hidden');
});


// =========================================
// FORM VALIDATION
// =========================================
const formSignUp = document.getElementById('form-signup');
const inputsSignUp = formSignUp.querySelectorAll('input');
const btnSubmitSignUp = formSignUp.querySelector('.btn-submit');

const formSignIn = document.getElementById('form-signin');
const inputsSignIn = formSignIn.querySelectorAll('input');
const btnSubmitSignIn = formSignIn.querySelector('.btn-submit');

function checkInputs(inputs, button) {
    let allFilled = true;

    inputs.forEach(input => {
        if (input.value.trim() === '') {
            allFilled = false;
        }
    });

    if (allFilled) {
        button.classList.remove('disabled');
        button.removeAttribute('disabled');
    } else {
        button.classList.add('disabled');
        button.setAttribute('disabled', 'true');
    }
}

inputsSignUp.forEach(input => {
    input.addEventListener('input', () => checkInputs(inputsSignUp, btnSubmitSignUp));
});

inputsSignIn.forEach(input => {
    input.addEventListener('input', () => checkInputs(inputsSignIn, btnSubmitSignIn));
});


// =========================================
// FORM SUBMISSION
// =========================================
formSignUp.addEventListener('submit', (e) => {
    e.preventDefault(); 
    
    // TODO: Add backend API call here (fetch / axios)
    console.log('Sign Up data collected.');
    
    closeModal();
    formSignUp.reset();
    checkInputs(inputsSignUp, btnSubmitSignUp); 

    // window.location.href = 'workspace.html'; 
});

formSignIn.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // TODO: Add backend API call here
    console.log('Sign In data collected.');
    
    closeModal();
    formSignIn.reset();
    checkInputs(inputsSignIn, btnSubmitSignIn);

    // window.location.href = 'workspace.html'; 
});