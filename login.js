const nav = document.getElementById('nav');
const hamburger = document.getElementById('hamburger');
const topbar = document.querySelector('.topbar');

function setNavOpen(isOpen) {
  nav?.classList.toggle('open', isOpen);
  hamburger?.classList.toggle('is-open', isOpen);
  hamburger?.setAttribute('aria-expanded', String(isOpen));
}

hamburger?.addEventListener('click', () => setNavOpen(!nav?.classList.contains('open')));
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setNavOpen(false)));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setNavOpen(false);
});

function updateTopbarState() {
  topbar?.classList.toggle('scrolled', window.scrollY > 14);
}

updateTopbarState();
window.addEventListener('scroll', updateTopbarState, { passive: true });

const authTabs = document.querySelectorAll('.auth__tab');
const roleTabs = document.querySelectorAll('.role-tab');
const authForm = document.getElementById('authForm');
const submitBtn = document.getElementById('submitBtn');
const formHint = document.getElementById('formHint');
const idFieldLabel = document.querySelector('#idField label');
const idFieldInput = document.getElementById('id');

let mode = 'login';
function updateAuthUI() {
  if (!submitBtn || !formHint) return;
  submitBtn.textContent = mode === 'login' ? 'Login' : 'Create Account';
  formHint.textContent = mode === 'login' ? 'New here? Switch to Sign Up.' : 'Already registered? Switch to Login.';
}

authTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    authTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    mode = tab.dataset.mode;
    updateAuthUI();
  });
});

const roleIdLabels = {
  student: 'Roll Number',
  teacher: 'Teacher ID',
  admin: 'Admin Key'
};

roleTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    roleTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const role = tab.dataset.role;
    if (idFieldLabel && idFieldInput) {
      idFieldLabel.textContent = roleIdLabels[role] || 'ID';
      idFieldInput.placeholder = `Enter your ${roleIdLabels[role] || 'ID'}`;
    }
  });
});

authForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const role = document.querySelector('.role-tab.active')?.dataset.role || 'student';
  alert(`${mode === 'login' ? 'Login' : 'Sign Up'} request for ${role} captured. Add backend to proceed.`);
});

updateAuthUI();
