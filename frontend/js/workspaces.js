document.addEventListener('DOMContentLoaded', () => {

    // --- ELEMENTS ---
    const modal = document.getElementById('ws-modal');
    const btnOpen = document.getElementById('btn-open-ws-modal');
    const btnClose = document.getElementById('btn-close-ws-modal');

    // Modal views
    const viewChoose = document.getElementById('ws-view-choose');
    const viewCreate = document.getElementById('ws-view-create');
    const viewJoin = document.getElementById('ws-view-join');

    // Navigation buttons
    const btnNavCreate = document.getElementById('btn-nav-create');
    const btnNavJoin = document.getElementById('btn-nav-join');

    // Forms
    const formCreate = document.getElementById('form-ws-create');
    const formJoin = document.getElementById('form-ws-join');

    // --- FUNCTIONS ---
    const openModal = () => {
        modal.classList.remove('hidden');

        // Always reset the modal to the initial selection view
        viewChoose.classList.remove('hidden');
        viewCreate.classList.add('hidden');
        viewJoin.classList.add('hidden');
    };

    const closeModal = () => {
        modal.classList.add('hidden');
    };

    // --- EVENT LISTENERS ---
    if (btnOpen) btnOpen.addEventListener('click', openModal);
    if (btnClose) btnClose.addEventListener('click', closeModal);

    // Close the modal when clicking on the overlay
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Navigate to the Create Workspace view
    btnNavCreate.addEventListener('click', () => {
        viewChoose.classList.add('hidden');
        viewCreate.classList.remove('hidden');
    });

    // Navigate to the Join Workspace view
    btnNavJoin.addEventListener('click', () => {
        viewChoose.classList.add('hidden');
        viewJoin.classList.remove('hidden');
    });

    // --- FORM VALIDATION (Enable the submit button when the input is not empty) ---
    const setupValidation = (form) => {
        const input = form.querySelector('.ws-input');
        const btn = form.querySelector('.btn-ws-submit');
        const icon = form.querySelector('.input-success-icon');

        input.addEventListener('input', () => {
            if (input.value.trim().length > 0) {
                btn.removeAttribute('disabled');
                icon.classList.remove('hidden');
            } else {
                btn.setAttribute('disabled', 'true');
                icon.classList.add('hidden');
            }
        });
    };

    setupValidation(formCreate);
    setupValidation(formJoin);

    // --- FORM SUBMISSION ---
    const handleAction = (e) => {
        e.preventDefault();

        // TODO (Backend):
        // Determine which form was submitted (Create or Join),
        // send the corresponding API request,
        // handle success/error responses,
        // and redirect to the workspace page only after a successful response.

        window.location.href = 'workspace.html';
    };

    formCreate.addEventListener('submit', handleAction);
    formJoin.addEventListener('submit', handleAction);
});