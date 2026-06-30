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

    // Get page elements
    const viewManager = document.getElementById('view-manager');
    const viewMember = document.getElementById('view-member');
    const btnCopyLink = document.getElementById('btn-copy-link');
    const inviteInput = document.getElementById('invite-link-input');

    // Load workspace details from API
    async function loadWorkspaceDetails() {
        try {
            const res = await fetch(`${API}/workspaces/${workspaceId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) {
                throw new Error('Failed to load workspace details');
            }
            const ws = await res.json();

            // Toggle the active view based on user role from API
            const role = ws.role; // 'owner', 'admin', 'member'

            if (role === 'owner' || role === 'admin') {
                viewManager.classList.add('active');
                viewMember.classList.remove('active');
                if (inviteInput) {
                    inviteInput.value = ws.invite_code;
                }
            } else {
                viewManager.classList.remove('active');
                viewMember.classList.add('active');
                const memberHeading = viewMember.querySelector('.ws-heading');
                if (memberHeading) {
                    memberHeading.innerHTML = `You've joined <br>${ws.name}`;
                }
            }
        } catch (err) {
            console.error('Error loading workspace:', err);
            alert(err.message);
            window.location.href = 'workspaces.html';
        }
    }

    loadWorkspaceDetails();

    // Copy the invite link/code to the clipboard
    if (btnCopyLink && inviteInput) {
        btnCopyLink.addEventListener('click', () => {
            // Select the input text
            inviteInput.select();
            inviteInput.setSelectionRange(0, 99999);

            // Copy the text to the clipboard
            navigator.clipboard.writeText(inviteInput.value).then(() => {
                // Temporarily change the button color to indicate success
                const originalBg = btnCopyLink.style.backgroundColor;
                btnCopyLink.style.backgroundColor = '#6FBEB2';

                setTimeout(() => {
                    // Restore the original button color
                    btnCopyLink.style.backgroundColor = originalBg;

                    // Clear the text selection
                    window.getSelection().removeAllRanges();
                }, 1500);
            }).catch(err => {
                console.error('Failed to copy:', err);
                alert('Failed to copy the invite link.');
            });
        });
    }
});