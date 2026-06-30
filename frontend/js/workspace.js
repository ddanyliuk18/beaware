document.addEventListener('DOMContentLoaded', () => {
    // Get page elements
    const viewManager = document.getElementById('view-manager');
    const viewMember = document.getElementById('view-member');
    const btnCopyLink = document.getElementById('btn-copy-link');
    const inviteInput = document.getElementById('invite-link-input');

    // 1. Get the user's role from localStorage
    const userRole = localStorage.getItem('workspaceRole') || 'manager';

    // 2. Toggle the active view based on the user's role
    if (userRole === 'manager') {
        viewManager.classList.add('active');
        viewMember.classList.remove('active');
    } else if (userRole === 'member') {
        viewManager.classList.remove('active');
        viewMember.classList.add('active');
    }

    // 3. Copy the invite link to the clipboard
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