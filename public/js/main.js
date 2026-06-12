// Set footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile menu
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelector('.nav-links');
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// Scroll animations
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.1 });

document.querySelectorAll('section').forEach(el => {
  el.classList.add('fade-in');
  observer.observe(el);
});

// Counter animation
function animateCounter(el, target) {
  let current = 0;
  const step = Math.ceil(target / 40);
  const interval = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current + '+';
    if (current >= target) clearInterval(interval);
  }, 40);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(document.getElementById('stat-projects'), 10);
      animateCounter(document.getElementById('stat-skills'), 8);
      animateCounter(document.getElementById('stat-commits'), 200);
      statsObserver.disconnect();
    }
  });
}, { threshold: 0.5 });

statsObserver.observe(document.getElementById('about'));

// Load projects from API
let allProjects = [];

async function loadProjects() {
  try {
    const res = await fetch('/api/projects');
    allProjects = await res.json();
    renderProjects(allProjects);
  } catch (err) {
    console.error('Could not load projects:', err);
    document.getElementById('projects-grid').innerHTML = '<p style="color: var(--text-muted)">Could not load projects.</p>';
  }
}

function renderProjects(projects) {
  const grid = document.getElementById('projects-grid');
  if (projects.length === 0) {
    grid.innerHTML = '<p style="color: var(--text-muted)">No projects found.</p>';
    return;
  }
  grid.innerHTML = projects.map(p => `
    <div class="project-card" data-category="${p.category}">
      <div class="project-header" style="display:flex; justify-content:space-between; align-items:flex-start;">
        <div class="project-icon">${p.icon || '💻'}</div>
        <div class="project-links">
          ${p.github_url ? `<a href="${p.github_url}" target="_blank" class="project-link">GitHub ↗</a>` : ''}
          ${p.live_url ? `<a href="${p.live_url}" target="_blank" class="project-link">Live ↗</a>` : ''}
        </div>
      </div>
      <div>
        <div class="project-category">${p.category}</div>
        <div class="project-title">${p.title}</div>
      </div>
      <p class="project-desc">${p.description}</p>
      <div class="project-tags">
        ${(p.tags || []).map(t => `<span class="tag">${t}</span>`).join('')}
      </div>
    </div>
  `).join('');
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    renderProjects(filter === 'all' ? allProjects : allProjects.filter(p => p.category === filter));
  });
});

// Contact form
const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';
  status.className = 'form-status';
  status.textContent = '';

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        message: form.message.value.trim()
      })
    });
    const json = await res.json();
    if (res.ok) {
      status.textContent = '✓ Message sent! I will get back to you soon.';
      status.className = 'form-status success';
      form.reset();
    } else {
      throw new Error(json.error || 'Something went wrong');
    }
  } catch (err) {
    status.textContent = '✗ ' + err.message;
    status.className = 'form-status error';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Message';
  }
});

// Init
loadProjects();