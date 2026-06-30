document.addEventListener('DOMContentLoaded', () => {
    const API = 'http://localhost:3000/api';
    const token = localStorage.getItem('token');
    const workspaceId = localStorage.getItem('currentWorkspaceId');

    if (!token) {
        window.location.href = 'index.html';
        return;
    }
    if (!workspaceId) {
        window.location.href = 'workspaces.html';
        return;
    }

    // --- FUNCTION TO NAVIGATE BETWEEN FUNNEL STEPS ---
    const goToStep = (stepNumber) => {
        // Hide all funnel steps
        document.querySelectorAll('.funnel-step').forEach(step => {
            step.classList.add('hidden');
        });

        // Show the requested step
        document.getElementById(`step-${stepNumber}`).classList.remove('hidden');

        // Show or hide the funnel title depending on the current step
        const funnelTitle = document.getElementById('funnel-title');

        // Hide the title on the success screen (Step 5)
        if (stepNumber === 5 || stepNumber === '5') {
            funnelTitle.classList.add('hidden');
        } else {
            funnelTitle.classList.remove('hidden');
        }

        // Scroll to the top of the page
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // --- BIND BACK BUTTONS ---
    document.querySelectorAll('.btn-back').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetStep = e.currentTarget.getAttribute('data-target');
            if (targetStep) {
                goToStep(parseInt(targetStep, 10));
            }
        });
    });

    // --- STEP VALIDATION & NAVIGATION ---

    // Step 1 (Mood selection - Radio buttons)
    const form1 = document.getElementById('form-step-1');
    const btnNext1 = document.getElementById('btn-next-1');

    form1.addEventListener('change', () => {
        // Enable the Next button once a mood is selected
        if (form1.querySelector('input[name="mood"]:checked')) {
            btnNext1.removeAttribute('disabled');
            btnNext1.classList.remove('disabled');
        }
    });

    btnNext1.addEventListener('click', () => goToStep(2));

    // Step 2 (Word selection - Checkboxes)
    const form2 = document.getElementById('form-step-2');
    const btnNext2 = document.getElementById('btn-next-2');

    form2.addEventListener('change', () => {
        // Enable the Next button if at least one checkbox is selected
        if (form2.querySelectorAll('input[name="words"]:checked').length > 0) {
            btnNext2.removeAttribute('disabled');
            btnNext2.classList.remove('disabled');
        } else {
            // Disable the button if all selections are removed
            btnNext2.setAttribute('disabled', 'true');
            btnNext2.classList.add('disabled');
        }
    });

    btnNext2.addEventListener('click', () => goToStep(3));

    // Step 3 (Impact factors - Radio buttons)
    const form3 = document.getElementById('form-step-3');
    const btnNext3 = document.getElementById('btn-next-3');

    form3.addEventListener('change', () => {
        // Enable the Next button once an option is selected
        if (form3.querySelector('input[name="impact"]:checked')) {
            btnNext3.removeAttribute('disabled');
            btnNext3.classList.remove('disabled');
        }
    });

    btnNext3.addEventListener('click', () => goToStep(4));

    // Step 4 (Final submission)
    const btnSubmitFinal = document.getElementById('btn-submit-final');

    btnSubmitFinal.addEventListener('click', async () => {
        const moodVal = form1.querySelector('input[name="mood"]:checked')?.value;
        const wordsVal = Array.from(form2.querySelectorAll('input[name="words"]:checked')).map(cb => cb.value);
        const impactVal = form3.querySelector('input[name="impact"]:checked')?.value;

        if (!moodVal || !wordsVal.length || !impactVal) {
            alert('Please make sure you have selected all required fields in the previous steps.');
            return;
        }

        console.log('Data saved, sending to the server...');

        try {
            const res = await fetch(`${API}/moods`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    workspace_id: workspaceId,
                    mood: moodVal,
                    words: wordsVal,
                    impact: impactVal
                })
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error?.message || 'Failed to save mood log');
            }

            // Display the success screen
            goToStep(5);
        } catch (err) {
            console.error(err);
            alert(err.message);
        }
    });

});