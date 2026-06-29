// DOM Elements
const API_BASE_URL = 'http://localhost:3000/api/auth';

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
// FORM SUBMISSION (підключення до бекенду)
// =========================================
const signupError = document.getElementById('signup-error');
const signinError = document.getElementById('signin-error');

function showError(element, message) {
    element.textContent = message;
    element.classList.remove('hidden');
}

function hideError(element) {
    element.classList.add('hidden');
}

formSignUp.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError(signupError);

    // Поля йдуть у порядку: Fullname, Email, Password
    const [fullNameInput, emailInput, passwordInput] = inputsSignUp;

    try {
        const response = await fetch(`${API_BASE_URL}/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fullName: fullNameInput.value.trim(),
                email: emailInput.value.trim(),
                password: passwordInput.value,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            // Бекенд повертає { error: { code, message } }
            showError(signupError, data.error.message);
            return;
        }

        console.log('Sign Up success:', data.user);
        // Токен поки просто логуємо в консоль — на наступних кроках
        // (наприклад, для доступу до /me чи workspace) знадобиться
        // зберігати його в пам'яті застосунку.
        console.log('Token:', data.token);

        closeModal();
        formSignUp.reset();
        checkInputs(inputsSignUp, btnSubmitSignUp);

        // window.location.href = 'workspace.html';
    } catch (err) {
        // Сюди потрапляємо, якщо бекенд взагалі не відповів (сервер не запущений,
        // CORS-блок, немає інтернету) — а не якщо бекенд повернув помилку валідації.
        console.error('Network error during sign up:', err);
        showError(signupError, 'Не вдалося зв\'язатися з сервером. Перевір, чи запущений бекенд.');
    }
});

formSignIn.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError(signinError);

    // Поля йдуть у порядку: Email, Password
    const [emailInput, passwordInput] = inputsSignIn;

    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: emailInput.value.trim(),
                password: passwordInput.value,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            showError(signinError, data.error.message);
            return;
        }

        console.log('Sign In success:', data.user);
        console.log('Token:', data.token);

        closeModal();
        formSignIn.reset();
        checkInputs(inputsSignIn, btnSubmitSignIn);

        // window.location.href = 'workspace.html';
    } catch (err) {
        console.error('Network error during sign in:', err);
        showError(signinError, 'Не вдалося зв\'язатися з сервером. Перевір, чи запущений бекенд.');
    }
});