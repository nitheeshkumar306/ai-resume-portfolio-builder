/* AI Resume & Portfolio Builder - Dashboard & App Controller */
const API_BASE_URL = "https://ai-resume-backend-1lisp.onrender.com";

// Global state variables
let currentProfile = null;
let activeResume = null;
let activeCoverLetter = null;
let activePortfolio = null;
let currentSkillsList = [];

document.addEventListener('DOMContentLoaded', () => {
  // 1. Sidebar Navigation
  setupNavigation();

  // 2. Dark/Light Theme Handler
  setupTheme();

  // 3. Dynamic Form Field Adders
  setupFormBuilders();

  // 4. Form Submission & API actions
  setupActionListeners();
});

/* ==========================================================================
   1. NAVIGATION & LAYOUT
   ========================================================================== */
function setupNavigation() {
  const menuItems = document.querySelectorAll('.sidebar-menu .menu-item');
  const sections = document.querySelectorAll('.main-content .dashboard-section');

  menuItems.forEach(item => {
    const link = item.querySelector('a');
    link.addEventListener('click', (e) => {
      e.preventDefault();
      
      const targetSectionId = link.getAttribute('href').substring(1);
      
      // Update active menu class
      menuItems.forEach(mi => mi.classList.remove('active'));
      item.classList.add('active');

      // Update section visibility
      sections.forEach(sec => {
        if (sec.id === targetSectionId) {
          sec.classList.add('active');
        } else {
          sec.classList.remove('active');
        }
      });

      // Special action on tab switch
      if (targetSectionId === 'history') {
        loadHistoryTab();
      } else if (targetSectionId === 'portfolio') {
        loadMyPortfolio();
      }
    });
  });
}

/* ==========================================================================
   2. THEME CONTROLLER
   ========================================================================== */
function setupTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  const themeText = document.getElementById('theme-text');
  
  // Check localStorage for preferred theme
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeUI(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      updateThemeUI(newTheme);
      showToast(`Switched to ${newTheme} theme`, 'info');
    });
  }
}

function updateThemeUI(theme) {
  const themeText = document.getElementById('theme-text');
  const themeToggle = document.getElementById('theme-toggle');
  if (themeText && themeToggle) {
    if (theme === 'dark') {
      themeText.textContent = 'Dark Mode';
      themeToggle.innerHTML = '☀️'; // Sun icon
    } else {
      themeText.textContent = 'Light Mode';
      themeToggle.innerHTML = '🌙'; // Moon icon
    }
  }
}

/* ==========================================================================
   3. DYNAMIC FORM BUILDERS (Profile Fields)
   ========================================================================== */
function setupFormBuilders() {
  // -- SKILLS PILLS --
  const skillInput = document.getElementById('skill-input');
  const addSkillBtn = document.getElementById('add-skill-btn');
  
  if (addSkillBtn && skillInput) {
    const handleAddSkill = () => {
      const val = skillInput.value.trim();
      if (val && !currentSkillsList.includes(val)) {
        currentSkillsList.push(val);
        renderSkillsPills();
        skillInput.value = '';
      }
    };

    addSkillBtn.addEventListener('click', handleAddSkill);
    skillInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAddSkill();
      }
    });
  }

  // -- EDUCATION LIST --
  const addEduBtn = document.getElementById('add-edu-btn');
  if (addEduBtn) {
    addEduBtn.addEventListener('click', () => addEducationRow());
  }

  // -- WORK EXPERIENCE LIST --
  const addExpBtn = document.getElementById('add-exp-btn');
  if (addExpBtn) {
    addExpBtn.addEventListener('click', () => addExperienceRow());
  }

  // -- PROJECTS LIST --
  const addProjBtn = document.getElementById('add-proj-btn');
  if (addProjBtn) {
    addProjBtn.addEventListener('click', () => addProjectRow());
  }

  // -- CERTIFICATIONS LIST --
  const addCertBtn = document.getElementById('add-cert-btn');
  if (addCertBtn) {
    addCertBtn.addEventListener('click', () => addCertificationRow());
  }
}

// Render dynamic Skill Pills
function renderSkillsPills() {
  const container = document.getElementById('skills-pills-container');
  if (!container) return;
  
  container.innerHTML = '';
  currentSkillsList.forEach((skill, idx) => {
    const badge = document.createElement('span');
    badge.className = 'tag-badge';
    badge.innerHTML = `${skill} <span class="tag-remove" onclick="removeSkill(${idx})">&times;</span>`;
    container.appendChild(badge);
  });
}

window.removeSkill = function(index) {
  currentSkillsList.splice(index, 1);
  renderSkillsPills();
};

// Add Education Row
function addEducationRow(data = {}) {
  const container = document.getElementById('education-list');
  if (!container) return;

  const item = document.createElement('div');
  item.className = 'dynamic-item';
  item.innerHTML = `
    <button type="button" class="dynamic-item-remove" onclick="removeDynamicItem(this)">&times;</button>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px;">
      <div class="form-group" style="margin-bottom:0;">
        <label>Institution / School</label>
        <input type="text" class="form-control edu-school" value="${data.school || ''}" required placeholder="e.g. Stanford University">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Degree</label>
        <input type="text" class="form-control edu-degree" value="${data.degree || ''}" required placeholder="e.g. Bachelor of Science">
      </div>
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px;">
      <div class="form-group" style="margin-bottom:0;">
        <label>Field of Study</label>
        <input type="text" class="form-control edu-field" value="${data.field || ''}" placeholder="e.g. Computer Science">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Timeline (Years)</label>
        <input type="text" class="form-control edu-timeline" value="${data.timeline || ''}" placeholder="e.g. 2021 - 2025">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>GPA / Grade (Optional)</label>
        <input type="text" class="form-control edu-grade" value="${data.grade || ''}" placeholder="e.g. 3.8/4.0">
      </div>
    </div>
  `;
  container.appendChild(item);
}

// Add Work Experience Row
function addExperienceRow(data = {}) {
  const container = document.getElementById('experience-list');
  if (!container) return;

  const item = document.createElement('div');
  item.className = 'dynamic-item';
  item.innerHTML = `
    <button type="button" class="dynamic-item-remove" onclick="removeDynamicItem(this)">&times;</button>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px;">
      <div class="form-group" style="margin-bottom:0;">
        <label>Company Name</label>
        <input type="text" class="form-control exp-company" value="${data.company || ''}" required placeholder="e.g. Google">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Job Title / Role</label>
        <input type="text" class="form-control exp-role" value="${data.role || ''}" required placeholder="e.g. Software Engineer Intern">
      </div>
    </div>
    <div class="form-group" style="margin-bottom:12px;">
      <label>Timeline (e.g. Jun 2025 - Present)</label>
      <input type="text" class="form-control exp-timeline" value="${data.timeline || ''}" placeholder="e.g. Jun 2025 - Present">
    </div>
    <div class="form-group" style="margin-bottom:0;">
      <label>Description / Core Achievements</label>
      <textarea class="form-control exp-desc" rows="3" placeholder="Describe your responsibilities or achievements...">${data.description || ''}</textarea>
    </div>
  `;
  container.appendChild(item);
}

// Add Project Row
function addProjectRow(data = {}) {
  const container = document.getElementById('projects-list');
  if (!container) return;

  const item = document.createElement('div');
  item.className = 'dynamic-item';
  item.innerHTML = `
    <button type="button" class="dynamic-item-remove" onclick="removeDynamicItem(this)">&times;</button>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px;">
      <div class="form-group" style="margin-bottom:0;">
        <label>Project Title</label>
        <input type="text" class="form-control proj-title" value="${data.title || ''}" required placeholder="e.g. E-Commerce Platform">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Technologies Used</label>
        <input type="text" class="form-control proj-tech" value="${data.tech_stack || ''}" placeholder="e.g. React, Flask, SQLite">
      </div>
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px;">
      <div class="form-group" style="margin-bottom:0;">
        <label>Role in Project (Optional)</label>
        <input type="text" class="form-control proj-role" value="${data.role || ''}" placeholder="e.g. Full-Stack Developer">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Project Link / URL (Optional)</label>
        <input type="text" class="form-control proj-link" value="${data.link || ''}" placeholder="e.g. https://github.com/my-project">
      </div>
    </div>
    <div class="form-group" style="margin-bottom:0;">
      <label>Description</label>
      <textarea class="form-control proj-desc" rows="2" placeholder="Brief explanation of the project features...">${data.description || ''}</textarea>
    </div>
  `;
  container.appendChild(item);
}

// Add Certification Row
function addCertificationRow(data = {}) {
  const container = document.getElementById('certifications-list');
  if (!container) return;

  const item = document.createElement('div');
  item.className = 'dynamic-item';
  item.innerHTML = `
    <button type="button" class="dynamic-item-remove" onclick="removeDynamicItem(this)">&times;</button>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px;">
      <div class="form-group" style="margin-bottom:0;">
        <label>Certification Name</label>
        <input type="text" class="form-control cert-name" value="${data.name || ''}" required placeholder="e.g. AWS Certified Solutions Architect">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Issuing Organization</label>
        <input type="text" class="form-control cert-issuer" value="${data.issuer || ''}" required placeholder="e.g. Amazon Web Services">
      </div>
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
      <div class="form-group" style="margin-bottom:0;">
        <label>Date Earned</label>
        <input type="text" class="form-control cert-date" value="${data.date || ''}" placeholder="e.g. Dec 2025">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Credential Link (Optional)</label>
        <input type="text" class="form-control cert-link" value="${data.link || ''}" placeholder="e.g. https://aws.amazon.com/... ">
      </div>
    </div>
  `;
  container.appendChild(item);
}

window.removeDynamicItem = function(button) {
  const item = button.closest('.dynamic-item');
  if (item) {
    item.style.transform = 'translateY(12px)';
    item.style.opacity = '0';
    item.style.transition = 'all 0.3s ease';
    setTimeout(() => item.remove(), 300);
  }
};

/* ==========================================================================
   4. ACTIONS & SERVICE CALLS (Profile CRUD, Gemini Generators)
   ========================================================================== */
function setupActionListeners() {
  
  // -- SAVE PROFILE --
  const profileForm = document.getElementById('profile-form');
  if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const saveBtn = profileForm.querySelector('button[type="submit"]');
      const originalText = saveBtn.innerHTML;
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<div class="spinner"></div> Saving...';
      
      try {
        const profileData = compileProfileData();
        const res = await API.updateProfile(profileData);
        currentProfile = res.profile;
        showToast('Profile saved successfully!', 'success');
      } catch (err) {
        showToast(err.message || 'Failed to save profile.', 'error');
      } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = originalText;
      }
    });
  }

  // -- GENERATE RESUME --
  const generateResumeBtn = document.getElementById('generate-resume-btn');
  if (generateResumeBtn) {
    generateResumeBtn.addEventListener('click', async () => {
      const templateSelect = document.getElementById('resume-template-select');
      const selectedTemplate = templateSelect ? templateSelect.value : 'modern';
      
      const originalText = generateResumeBtn.innerHTML;
      generateResumeBtn.disabled = true;
      generateResumeBtn.innerHTML = '<div class="spinner"></div> AI Generating...';
      
      try {
        // Compile current form data for the prompt (to support unsaved details)
        const currentFormData = compileProfileData();
        const res = await API.generateResume(selectedTemplate, currentFormData);
        
        activeResume = res.resume;
        renderResumePreview();
        showToast('ATS Resume generated with Gemini!', 'success');
      } catch (err) {
        showToast(err.message || 'Generation failed.', 'error');
      } finally {
        generateResumeBtn.disabled = false;
        generateResumeBtn.innerHTML = originalText;
      }
    });
  }

  // -- RERENDER RESUME ON TEMPLATE SWITCH --
  const templateSelect = document.getElementById('resume-template-select');
  if (templateSelect) {
    templateSelect.addEventListener('change', () => {
      if (activeResume) {
        activeResume.template_style = templateSelect.value;
        renderResumePreview();
      }
    });
  }

  // -- EXPORT PDF / PRINT --
  const printResumeBtn = document.getElementById('print-resume-btn');
  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => {
      if (!activeResume) {
        showToast('Please generate a resume first.', 'warning');
        return;
      }
      printResume();
    });
  }

  // -- GENERATE COVER LETTER --
  const clForm = document.getElementById('cl-form');
  if (clForm) {
    clForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const company = document.getElementById('cl-company').value.trim();
      const role = document.getElementById('cl-role').value.trim();
      const recipient = document.getElementById('cl-recipient').value.trim();
      const desc = document.getElementById('cl-desc').value.trim();
      
      const submitBtn = clForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<div class="spinner"></div> AI Generating...';
      
      try {
        const currentFormData = compileProfileData();
        const res = await API.generateCoverLetter(company, role, recipient, desc, currentFormData);
        
        activeCoverLetter = res.cover_letter;
        renderCoverLetterPreview();
        showToast('Cover letter generated!', 'success');
      } catch (err) {
        showToast(err.message || 'Generation failed.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  // -- COPY COVER LETTER --
  const copyClBtn = document.getElementById('copy-cl-btn');
  if (copyClBtn) {
    copyClBtn.addEventListener('click', () => {
      const text = document.getElementById('cl-preview-text').textContent;
      if (!text || text.includes('Preview of your generated cover letter')) {
        showToast('No content to copy.', 'warning');
        return;
      }
      navigator.clipboard.writeText(text)
        .then(() => showToast('Copied to clipboard!', 'success'))
        .catch(() => showToast('Failed to copy.', 'error'));
    });
  }

  // -- GENERATE PORTFOLIO WEBSITE --
  const generatePortfolioBtn = document.getElementById('generate-portfolio-btn');
  if (generatePortfolioBtn) {
    generatePortfolioBtn.addEventListener('click', async () => {
      const themeSelect = document.getElementById('portfolio-theme-select');
      const selectedTheme = themeSelect ? themeSelect.value : 'dark_cyber';
      
      const originalText = generatePortfolioBtn.innerHTML;
      generatePortfolioBtn.disabled = true;
      generatePortfolioBtn.innerHTML = '<div class="spinner"></div> AI Copywriting...';
      
      try {
        const currentFormData = compileProfileData();
        const res = await API.generatePortfolio(selectedTheme, currentFormData);
        
        activePortfolio = res.portfolio;
        renderPortfolioPreview();
        showToast('Portfolio content generated!', 'success');
      } catch (err) {
        showToast(err.message || 'Generation failed.', 'error');
      } finally {
        generatePortfolioBtn.disabled = false;
        generatePortfolioBtn.innerHTML = originalText;
      }
    });
  }
}

/* ==========================================================================
   DATA & PROFILE SERVICES
   ========================================================================== */

// Check status of Gemini key & Load Profile data
async function loadUserProfile() {
  // Check backend service configuration status
  try {
    const status = await API.getStatus();
    const indicator = document.getElementById('gemini-status');
    if (indicator) {
      if (status.gemini_configured) {
        indicator.className = 'status-indicator status-active';
        indicator.innerHTML = '● Gemini Active';
      } else {
        indicator.className = 'status-indicator status-inactive';
        indicator.innerHTML = '● Local Mock Mode';
      }
    }
  } catch (e) {
    console.error('Failed to fetch Gemini status.');
  }

  // Fetch and Load profile
  try {
    const profile = await API.getProfile();
    currentProfile = profile;
    
    // Fill basic details
    document.getElementById('profile-name').value = profile.full_name || '';
    document.getElementById('profile-email').value = profile.email || '';
    document.getElementById('profile-phone').value = profile.phone_number || '';
    document.getElementById('profile-objective').value = profile.career_objective || '';
    
    // Load skills
    currentSkillsList = profile.skills || [];
    renderSkillsPills();
    
    // Clear list grids
    document.getElementById('education-list').innerHTML = '';
    document.getElementById('experience-list').innerHTML = '';
    document.getElementById('projects-list').innerHTML = '';
    document.getElementById('certifications-list').innerHTML = '';
    
    // Populate list grids
    if (profile.education) profile.education.forEach(edu => addEducationRow(edu));
    if (profile.work_experience) profile.work_experience.forEach(exp => addExperienceRow(exp));
    if (profile.projects) profile.projects.forEach(proj => addProjectRow(proj));
    if (profile.certifications) profile.certifications.forEach(cert => addCertificationRow(cert));
    
  } catch (err) {
    showToast('Failed to load user profile.', 'error');
  }
}
window.loadUserProfile = loadUserProfile; // Export to auth callback

// Compile Form inputs into JSON Profile Object
function compileProfileData() {
  const profileData = {
    full_name: document.getElementById('profile-name').value.trim(),
    email: document.getElementById('profile-email').value.trim(),
    phone_number: document.getElementById('profile-phone').value.trim(),
    career_objective: document.getElementById('profile-objective').value.trim(),
    skills: currentSkillsList,
    education: [],
    work_experience: [],
    projects: [],
    certifications: []
  };

  // Compile Education
  const eduItems = document.querySelectorAll('#education-list .dynamic-item');
  eduItems.forEach(item => {
    profileData.education.push({
      school: item.querySelector('.edu-school').value.trim(),
      degree: item.querySelector('.edu-degree').value.trim(),
      field: item.querySelector('.edu-field').value.trim(),
      timeline: item.querySelector('.edu-timeline').value.trim(),
      grade: item.querySelector('.edu-grade').value.trim()
    });
  });

  // Compile Work Exp
  const expItems = document.querySelectorAll('#experience-list .dynamic-item');
  expItems.forEach(item => {
    profileData.work_experience.push({
      company: item.querySelector('.exp-company').value.trim(),
      role: item.querySelector('.exp-role').value.trim(),
      timeline: item.querySelector('.exp-timeline').value.trim(),
      description: item.querySelector('.exp-desc').value.trim()
    });
  });

  // Compile Projects
  const projItems = document.querySelectorAll('#projects-list .dynamic-item');
  projItems.forEach(item => {
    profileData.projects.push({
      title: item.querySelector('.proj-title').value.trim(),
      tech_stack: item.querySelector('.proj-tech').value.trim(),
      role: item.querySelector('.proj-role').value.trim(),
      link: item.querySelector('.proj-link').value.trim(),
      description: item.querySelector('.proj-desc').value.trim()
    });
  });

  // Compile Certifications
  const certItems = document.querySelectorAll('#certifications-list .dynamic-item');
  certItems.forEach(item => {
    profileData.certifications.push({
      name: item.querySelector('.cert-name').value.trim(),
      issuer: item.querySelector('.cert-issuer').value.trim(),
      date: item.querySelector('.cert-date').value.trim(),
      link: item.querySelector('.cert-link').value.trim()
    });
  });

  return profileData;
}

/* ==========================================================================
   5. TEMPLATE RENDERING (HTML builders for Previews)
   ========================================================================= */

// Render Resume Preview
function renderResumePreview() {
  const previewBox = document.getElementById('resume-preview-box');
  if (!previewBox || !activeResume) return;

  const style = activeResume.template_style || 'modern';
  const c = activeResume.generated_content;
  const p = currentProfile || compileProfileData();

  let html = '';

  if (style === 'classic') {
    // MINIMALIST CLASSIC TEMPLATE
    html = `
      <div class="resume-classic">
        <div class="header">
          <div class="name">${p.full_name}</div>
          <div class="contact-info">
            ${p.email ? `<span>Email: ${p.email}</span>` : ''}
            ${p.phone_number ? `<span>Phone: ${p.phone_number}</span>` : ''}
          </div>
        </div>
        
        ${c.summary ? `
        <div class="section">
          <div class="section-title">Professional Summary</div>
          <div class="summary-text">${c.summary}</div>
        </div>` : ''}
        
        ${c.work_experience && c.work_experience.length ? `
        <div class="section">
          <div class="section-title">Work Experience</div>
          ${c.work_experience.map(exp => `
            <div class="experience-item" style="margin-bottom:12px;">
              <div class="item-header">
                <span>${exp.company}</span>
                <span>${exp.start_date || exp.timeline || ''} ${exp.end_date ? `- ${exp.end_date}` : ''}</span>
              </div>
              <div class="item-subheader">
                <span>${exp.role}</span>
              </div>
              <ul class="item-bullets">
                ${(exp.bullet_points || []).map(bp => `<li>${bp}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>` : ''}
        
        ${c.projects && c.projects.length ? `
        <div class="section">
          <div class="section-title">Projects</div>
          ${c.projects.map(proj => `
            <div class="experience-item" style="margin-bottom:12px;">
              <div class="item-header">
                <span>${proj.title} ${proj.link ? `<small>(${proj.link})</small>` : ''}</span>
                <span>${proj.tech_stack || ''}</span>
              </div>
              <div class="item-subheader">
                <span>${proj.role || 'Developer'}</span>
              </div>
              <ul class="item-bullets">
                ${(proj.bullet_points || []).map(bp => `<li>${bp}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>` : ''}
        
        ${c.education && c.education.length ? `
        <div class="section">
          <div class="section-title">Education</div>
          ${c.education.map(edu => `
            <div class="experience-item" style="margin-bottom:8px;">
              <div class="item-header">
                <span>${edu.school}</span>
                <span>${edu.timeline || ''}</span>
              </div>
              <div class="item-subheader">
                <span>${edu.degree} ${edu.field ? `in ${edu.field}` : ''}</span>
                ${edu.grade ? `<span>GPA: ${edu.grade}</span>` : ''}
              </div>
            </div>
          `).join('')}
        </div>` : ''}
        
        ${c.skills && c.skills.length ? `
        <div class="section">
          <div class="section-title">Skills</div>
          <div class="skills-list">${c.skills.join(', ')}</div>
        </div>` : ''}

        ${c.certifications && c.certifications.length ? `
        <div class="section">
          <div class="section-title">Certifications</div>
          ${c.certifications.map(cert => `
            <div class="experience-item" style="margin-bottom:6px; font-size:0.9rem;">
              <strong>${cert.name}</strong> - <em>${cert.issuer}</em> (${cert.date || ''})
            </div>
          `).join('')}
        </div>` : ''}
      </div>
    `;
  } else if (style === 'innovator') {
    // TECH INNOVATOR TEMPLATE
    html = `
      <div class="resume-innovator">
        <div class="header">
          <div>
            <div class="name">${p.full_name}</div>
            <div style="font-size:1rem; color:#6b7280; font-weight:500;">Software Engineering Profile</div>
          </div>
          <div class="contact-grid">
            ${p.email ? `<div>${p.email}</div>` : ''}
            ${p.phone_number ? `<div>${p.phone_number}</div>` : ''}
          </div>
        </div>

        <div class="section-grid">
          ${c.summary ? `
          <div>
            <div class="section-title">Overview</div>
            <div class="summary-box">${c.summary}</div>
          </div>` : ''}
          
          ${c.skills && c.skills.length ? `
          <div>
            <div class="section-title">Tech Stack</div>
            <div class="skills-tags">
              ${c.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}
            </div>
          </div>` : ''}
          
          ${c.work_experience && c.work_experience.length ? `
          <div>
            <div class="section-title">Professional Experience</div>
            ${c.work_experience.map(exp => `
              <div class="tech-item">
                <div class="item-header">
                  <span>${exp.role} @ ${exp.company}</span>
                  <span>${exp.start_date || exp.timeline || ''} ${exp.end_date ? `- ${exp.end_date}` : ''}</span>
                </div>
                <ul class="item-bullets">
                  ${(exp.bullet_points || []).map(bp => `<li>${bp}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>` : ''}
          
          ${c.projects && c.projects.length ? `
          <div>
            <div class="section-title">Key Engineering Projects</div>
            ${c.projects.map(proj => `
              <div class="tech-item">
                <div class="item-header">
                  <span>${proj.title}</span>
                  <span style="font-size:0.8rem; color:#8b5cf6;">${proj.tech_stack || ''}</span>
                </div>
                <div class="item-meta">${proj.role || 'Developer'} ${proj.link ? `| <a href="${proj.link}" target="_blank" style="color:#8b5cf6;">Repo</a>` : ''}</div>
                <ul class="item-bullets">
                  ${(proj.bullet_points || []).map(bp => `<li>${bp}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>` : ''}
          
          ${c.education && c.education.length ? `
          <div>
            <div class="section-title">Education</div>
            ${c.education.map(edu => `
              <div style="font-size:0.85rem; margin-bottom:8px;">
                <div style="font-weight:700;">${edu.school}</div>
                <div style="display:flex; justify-content:space-between; color:#4b5563;">
                  <span>${edu.degree} ${edu.field ? `in ${edu.field}` : ''}</span>
                  <span>${edu.timeline || ''} ${edu.grade ? `(GPA: ${edu.grade})` : ''}</span>
                </div>
              </div>
            `).join('')}
          </div>` : ''}

          ${c.certifications && c.certifications.length ? `
          <div>
            <div class="section-title">Certifications</div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:0.8rem;">
              ${c.certifications.map(cert => `
                <div>• <strong>${cert.name}</strong> (${cert.issuer})</div>
              `).join('')}
            </div>
          </div>` : ''}
        </div>
      </div>
    `;
  } else {
    // MODERN SLATE TEMPLATE (Default)
    html = `
      <div class="resume-modern">
        <div class="sidebar-pane">
          <div class="name" style="font-size:1.4rem; border:none; padding:0; margin:0;">${p.full_name}</div>
          <div style="font-size:0.75rem; color:#3498db; text-transform:uppercase; font-weight:700; margin-bottom:20px; letter-spacing:1px;">Developer Profile</div>
          
          <div class="sidebar-section">
            <div class="sidebar-title">Contact</div>
            <div class="sidebar-contact">
              ${p.email ? `<div>✉ ${p.email}</div>` : ''}
              ${p.phone_number ? `<div>📞 ${p.phone_number}</div>` : ''}
            </div>
          </div>
          
          ${c.skills && c.skills.length ? `
          <div class="sidebar-section">
            <div class="sidebar-title">Skills</div>
            <div class="sidebar-skills">
              ${c.skills.map(s => `<span class="sidebar-skill-badge">${s}</span>`).join('')}
            </div>
          </div>` : ''}
          
          ${c.education && c.education.length ? `
          <div class="sidebar-section">
            <div class="sidebar-title">Education</div>
            ${c.education.map(edu => `
              <div style="font-size:0.8rem; margin-bottom:10px;">
                <div style="font-weight:700;">${edu.school}</div>
                <div style="color:#ecf0f1; font-size:0.75rem;">${edu.degree}</div>
                <div style="color:#bdc3c7; font-size:0.7rem;">${edu.timeline || ''}</div>
              </div>
            `).join('')}
          </div>` : ''}
        </div>
        
        <div class="main-pane">
          ${c.summary ? `
          <div class="section">
            <div class="section-title">Summary</div>
            <div class="summary-text">${c.summary}</div>
          </div>` : ''}
          
          ${c.work_experience && c.work_experience.length ? `
          <div class="section">
            <div class="section-title">Experience</div>
            ${c.work_experience.map(exp => `
              <div class="experience-item">
                <div class="item-title-row">
                  <span>${exp.role}</span>
                  <span>${exp.start_date || exp.timeline || ''} ${exp.end_date ? `- ${exp.end_date}` : ''}</span>
                </div>
                <div class="item-subtitle-row">
                  <span>${exp.company}</span>
                </div>
                <ul class="item-bullets">
                  ${(exp.bullet_points || []).map(bp => `<li>${bp}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>` : ''}
          
          ${c.projects && c.projects.length ? `
          <div class="section">
            <div class="section-title">Projects</div>
            ${c.projects.map(proj => `
              <div class="experience-item">
                <div class="item-title-row">
                  <span>${proj.title}</span>
                  <span style="font-size:0.75rem; font-weight:normal; color:#3498db;">${proj.tech_stack || ''}</span>
                </div>
                <div class="item-subtitle-row">
                  <span>${proj.role || 'Developer'} ${proj.link ? `| ${proj.link}` : ''}</span>
                </div>
                <ul class="item-bullets">
                  ${(proj.bullet_points || []).map(bp => `<li>${bp}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>` : ''}

          ${c.certifications && c.certifications.length ? `
          <div class="section">
            <div class="section-title">Certifications</div>
            <ul style="font-size:0.82rem; margin-left:16px;">
              ${c.certifications.map(cert => `
                <li style="margin-bottom:4px;"><strong>${cert.name}</strong> - ${cert.issuer}</li>
              `).join('')}
            </ul>
          </div>` : ''}
        </div>
      </div>
    `;
  }

  previewBox.innerHTML = html;
}

// Render Cover Letter Preview
function renderCoverLetterPreview() {
  const previewBox = document.getElementById('cl-preview-text');
  if (!previewBox) return;
  
  if (activeCoverLetter) {
    previewBox.textContent = activeCoverLetter.body_text;
    previewBox.style.whiteSpace = 'pre-line';
  } else {
    previewBox.textContent = 'Preview of your generated cover letter will appear here...';
  }
}

// Render Portfolio Web Copy Preview
function renderPortfolioPreview() {
  const previewBox = document.getElementById('portfolio-preview-box');
  if (!previewBox || !activePortfolio) return;

  const theme = activePortfolio.theme;
  const p = activePortfolio;
  
  let themeClass = 'portfolio-dark-cyber';
  if (theme === 'glass_light') themeClass = 'portfolio-glass-light';
  if (theme === 'corporate') themeClass = 'portfolio-corporate';

  const html = `
    <div class="${themeClass}" style="padding: 24px; border-radius: 8px; text-align: left;">
      <div class="navbar" style="padding:12px; display:flex; justify-content:space-between; margin-bottom:20px;">
        <span class="nav-logo">${activePortfolio.contact.full_name}</span>
        <span style="font-size:0.8rem;">Live hosted at: <a href="/portfolio/${p.slug}" target="_blank" style="color:var(--accent-color); font-weight:bold;">/portfolio/${p.slug}</a></span>
      </div>
      
      <div class="hero">
        <h1>${p.about_text.split('.')[0]}.</h1>
        <p>${p.about_text}</p>
        <div style="margin-top:20px;">
          <a href="#contact" class="btn btn-primary" style="font-size:0.8rem; padding:8px 16px;">Get In Touch</a>
        </div>
      </div>
      
      <div class="section">
        <h2 class="section-title">Core Skills</h2>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          ${p.skills.map(s => `<span class="tech-pill">${s.name || s}</span>`).join('')}
        </div>
      </div>
      
      <div class="section">
        <h2 class="section-title">Projects Showcase</h2>
        <div style="display:grid; grid-template-columns:1fr; gap:16px;">
          ${p.projects.map(proj => `
            <div class="card" style="padding:16px; margin:0;">
              <h3 style="margin-bottom:8px;">${proj.title}</h3>
              <p style="font-size:0.85rem; opacity:0.8; margin-bottom:12px;">${proj.description}</p>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="tech-pill">${proj.tech_stack || ''}</span>
                ${proj.link ? `<a href="${proj.link}" target="_blank" style="font-size:0.8rem; color:var(--accent-color);">View Repo &rarr;</a>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
      
      <div class="section" id="contact">
        <h2 class="section-title">Contact</h2>
        <p>${p.contact.cta || "Let's collaborate!"}</p>
        <div style="margin-top:12px; font-size:0.9rem;">
          <div>✉ Email: ${p.contact.email}</div>
          ${p.contact.phone ? `<div>📞 Phone: ${p.contact.phone}</div>` : ''}
        </div>
      </div>
    </div>
  `;
  
  previewBox.innerHTML = html;
}

// Custom Print Action for Resume
function printResume() {
  const previewContent = document.getElementById('resume-preview-box').innerHTML;
  const printWindow = window.open('', '_blank', 'width=850,height=1000');
  
  printWindow.document.write(`
    <html>
      <head>
        <title>Resume - ${currentProfile ? currentProfile.full_name : 'Print'}</title>
        <link rel="stylesheet" href="/static/css/templates.css">
        <style>
          body { background: white; margin: 0; padding: 0; }
          @media print {
            body { padding: 0; margin: 0; }
            html, body { width: 210mm; height: 297mm; }
          }
        </style>
      </head>
      <body>
        <div class="print-container">${previewContent}</div>
        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

/* ==========================================================================
   6. PORTFOLIO PAGE HOSTING VIEW
   ========================================================================== */
async function loadMyPortfolio() {
  const container = document.getElementById('portfolio-preview-box');
  if (!container) return;
  
  try {
    const portfolio = await API.getMyPortfolio();
    activePortfolio = portfolio;
    renderPortfolioPreview();
  } catch (e) {
    container.innerHTML = `
      <div style="text-align:center; padding:40px; color:var(--text-secondary);">
        <p style="margin-bottom:12px;">You haven't generated a portfolio website yet.</p>
        <p style="font-size:0.85rem; color:var(--text-muted);">Fill out your profile and click "Generate Portfolio with AI" above to launch your live site.</p>
      </div>
    `;
  }
}

/* ==========================================================================
   7. HISTORY TAB LOADERS & ACTIONS
   ========================================================================== */
async function loadHistoryTab() {
  const resumeGrid = document.getElementById('history-resumes-grid');
  const clGrid = document.getElementById('history-cl-grid');
  
  if (resumeGrid) {
    resumeGrid.innerHTML = '<div style="grid-column: 1/-1; text-align:center;"><div class="spinner spinner-dark"></div> Loading resumes...</div>';
    try {
      const resumes = await API.getResumeHistory();
      resumeGrid.innerHTML = '';
      if (resumes.length === 0) {
        resumeGrid.innerHTML = '<div style="grid-column: 1/-1; text-align:center; color:var(--text-muted);">No generated resumes in history.</div>';
      } else {
        resumes.forEach(r => {
          const card = document.createElement('div');
          card.className = 'history-card';
          const date = new Date(r.created_at).toLocaleDateString(undefined, {
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
          });
          card.innerHTML = `
            <div class="history-card-header">
              <div class="history-card-title">Resume (${r.template_style})</div>
              <div class="history-card-date">${date}</div>
            </div>
            <p style="font-size:0.85rem; color:var(--text-secondary); line-height:1.4; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
              ${r.generated_content.summary || ''}
            </p>
            <div class="history-card-actions">
              <button class="btn btn-secondary btn-block" style="padding:6px; font-size:0.8rem;" onclick="viewSavedResume(${r.id})">Load Preview</button>
              <button class="btn btn-danger" style="padding:6px 12px; font-size:0.8rem;" onclick="deleteSavedResume(${r.id}, this)">🗑</button>
            </div>
          `;
          resumeGrid.appendChild(card);
        });
      }
    } catch (e) {
      resumeGrid.innerHTML = '<div style="grid-column: 1/-1; text-align:center; color:var(--danger);">Failed to load resume history.</div>';
    }
  }

  if (clGrid) {
    clGrid.innerHTML = '<div style="grid-column: 1/-1; text-align:center;"><div class="spinner spinner-dark"></div> Loading letters...</div>';
    try {
      const letters = await API.getCoverLetterHistory();
      clGrid.innerHTML = '';
      if (letters.length === 0) {
        clGrid.innerHTML = '<div style="grid-column: 1/-1; text-align:center; color:var(--text-muted);">No generated cover letters in history.</div>';
      } else {
        letters.forEach(l => {
          const card = document.createElement('div');
          card.className = 'history-card';
          const date = new Date(l.created_at).toLocaleDateString(undefined, {
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
          });
          card.innerHTML = `
            <div class="history-card-header">
              <div class="history-card-title">${l.job_title} @ ${l.company_name}</div>
              <div class="history-card-date">${date}</div>
            </div>
            <p style="font-size:0.85rem; color:var(--text-secondary); line-height:1.4; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
              To: ${l.recipient_name || 'Hiring Manager'}
            </p>
            <div class="history-card-actions">
              <button class="btn btn-secondary btn-block" style="padding:6px; font-size:0.8rem;" onclick="viewSavedCL(${l.id})">Load Preview</button>
              <button class="btn btn-danger" style="padding:6px 12px; font-size:0.8rem;" onclick="deleteSavedCL(${l.id}, this)">🗑</button>
            </div>
          `;
          clGrid.appendChild(card);
        });
      }
    } catch (e) {
      clGrid.innerHTML = '<div style="grid-column: 1/-1; text-align:center; color:var(--danger);">Failed to load cover letter history.</div>';
    }
  }
}

// Action triggers to Load saved entries from history
window.viewSavedResume = async function(id) {
  try {
    const resume = await API.getResume(id);
    activeResume = resume;
    
    // Switch to Resume tab
    document.querySelector('a[href="#resume"]').click();
    
    // Update select element in UI
    const select = document.getElementById('resume-template-select');
    if (select) select.value = resume.template_style;
    
    renderResumePreview();
    showToast('Loaded resume from history!', 'success');
  } catch (e) {
    showToast('Failed to load resume details.', 'error');
  }
};

window.deleteSavedResume = async function(id, button) {
  if (!confirm('Are you sure you want to delete this resume entry?')) return;
  try {
    await API.deleteResume(id);
    showToast('Resume entry deleted.', 'success');
    const card = button.closest('.history-card');
    if (card) card.remove();
  } catch (e) {
    showToast('Delete failed.', 'error');
  }
};

window.viewSavedCL = async function(id) {
  try {
    const letter = await API.getCoverLetter(id);
    activeCoverLetter = letter;
    
    // Switch to Cover Letter tab
    document.querySelector('a[href="#cover-letter"]').click();
    
    // Fill in forms
    document.getElementById('cl-company').value = letter.company_name;
    document.getElementById('cl-role').value = letter.job_title;
    document.getElementById('cl-recipient').value = letter.recipient_name;
    
    renderCoverLetterPreview();
    showToast('Loaded cover letter from history!', 'success');
  } catch (e) {
    showToast('Failed to load cover letter details.', 'error');
  }
};

window.deleteSavedCL = async function(id, button) {
  if (!confirm('Are you sure you want to delete this cover letter?')) return;
  try {
    await API.deleteCoverLetter(id);
    showToast('Cover letter deleted.', 'success');
    const card = button.closest('.history-card');
    if (card) card.remove();
  } catch (e) {
    showToast('Delete failed.', 'error');
  }
};
