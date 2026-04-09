/* NEXFIT — Shared Frontend Logic */

const NexFit = {
  getUser() {
    try { return JSON.parse(localStorage.getItem('nexfit_user')); } catch { return null; }
  },

  async fetchUser() {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (!res.ok) return null;
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('nexfit_user', JSON.stringify(data.user));
        return data.user;
      }
    } catch {}
    return null;
  },

  async logout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {}
    localStorage.removeItem('nexfit_user');
    window.location.href = '/login.html';
  },

  isPremium(user) {
    return user && user.subscription && user.subscription.active && user.subscription.plan !== 'free';
  },

  updateNav(user) {
    const loginLinks  = document.querySelectorAll('.nav-login-link');
    const signupLinks = document.querySelectorAll('.nav-signup-link');
    const userBlocks  = document.querySelectorAll('.nav-user-block');
    const logoutBtns  = document.querySelectorAll('.nav-logout-btn');
    const userNames   = document.querySelectorAll('.nav-user-name');

    if (user) {
      loginLinks.forEach(el => el.style.display = 'none');
      signupLinks.forEach(el => el.style.display = 'none');
      userBlocks.forEach(el => el.style.display = 'flex');
      userNames.forEach(el => el.textContent = user.firstName || 'User');
      logoutBtns.forEach(btn => btn.addEventListener('click', e => { e.preventDefault(); NexFit.logout(); }));
    } else {
      userBlocks.forEach(el => el.style.display = 'none');
    }
  },

  async init() {
    const user = await this.fetchUser();
    this.updateNav(user);
    return user;
  }
};

window.NexFit = NexFit;
