document.addEventListener('DOMContentLoaded', () => {
    const API = 'http://localhost:3000/api';
    const token = localStorage.getItem('token');
    
    if (!token) {
        window.location.href = 'index.html';
        return;
    }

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

    // --- WORKSPACES GRID POPULATION ---
    const grid = document.querySelector('.workspaces-grid');

    async function loadWorkspaces() {
        try {
            const res = await fetch(`${API}/workspaces`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to load workspaces');
            const list = await res.json();

            // Clear all items except the one containing the add button
            const items = Array.from(grid.querySelectorAll('.workspace-item'));
            items.forEach(item => {
                if (!item.querySelector('#btn-open-ws-modal')) {
                    item.remove();
                }
            });

            const addButtonContainer = grid.querySelector('.workspace-item:has(#btn-open-ws-modal)') || grid.lastElementChild;

            list.forEach(ws => {
                const wsItem = document.createElement('div');
                wsItem.className = 'workspace-item';

                const initials = ws.name ? ws.name.split(/\s+/).map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'WS';

                wsItem.innerHTML = `
                    <button class="workspace-card" data-id="${ws.id}" data-role="${ws.role}">
                        <span class="workspace-placeholder">${initials}</span>
                    </button>
                    <span class="workspace-name">${ws.name}</span>
                `;

                // Add click listener to card
                wsItem.querySelector('.workspace-card').addEventListener('click', () => {
                    localStorage.setItem('currentWorkspaceId', ws.id);
                    localStorage.setItem('workspaceRole', ws.role);
                    window.location.href = 'workspace.html';
                });

                grid.insertBefore(wsItem, addButtonContainer);
            });
        } catch (err) {
            console.error('Error loading workspaces:', err);
        }
    }

    // Load initial list
    loadWorkspaces();

    // --- FORM SUBMISSION ---
    formCreate.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = formCreate.querySelector('.ws-input');
        const name = input.value.trim();

        try {
            const res = await fetch(`${API}/workspaces`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name })
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error?.message || 'Failed to create workspace');
            }

            localStorage.setItem('currentWorkspaceId', data.id);
            localStorage.setItem('workspaceRole', 'owner');
            closeModal();
            window.location.href = 'workspace.html';
        } catch (err) {
            console.error(err);
            alert(err.message);
        }
    });

    formJoin.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = formJoin.querySelector('.ws-input');
        const inviteCode = input.value.trim();

        try {
            const res = await fetch(`${API}/workspaces/join`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ invite_code: inviteCode })
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error?.message || 'Failed to join workspace');
            }

            localStorage.setItem('currentWorkspaceId', data.id);
            localStorage.setItem('workspaceRole', 'member');
            closeModal();
            window.location.href = 'workspace.html';
        } catch (err) {
            console.error(err);
            alert(err.message);
        }
    });
});