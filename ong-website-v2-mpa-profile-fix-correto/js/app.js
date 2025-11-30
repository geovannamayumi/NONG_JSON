// Aplicação Principal - NONG - CORRIGIDO

function viewONGProfile(ongId, entityType = 'ONG') {
  window.location.href = `ong-profile.html?id=${ongId}&type=${entityType}`;
}

class NONGApp {
  constructor() {
    this.init();
  }

  async init() {
    await new Promise(resolve => {
      const checkInterval = setInterval(() => {
        if (authManager.data) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 100);
    });

    this.updateUI();
    this.setupEventListeners();

    const pathname = window.location.pathname;
    if (pathname.endsWith('index.html') || pathname === '/') {
      this.renderHome();
    } else if (pathname.endsWith('ongs.html')) {
      this.renderONGs();
    } else if (pathname.endsWith('transparency.html')) {
      this.renderTransparency();
    } else if (pathname.endsWith('about.html')) {
      this.renderAbout();
    } else if (pathname.endsWith('profile.html')) {
      this.renderProfile();
    } else if (pathname.endsWith('ong-profile.html')) {
      this.renderONGProfile();
    } else if (pathname.endsWith('register.html')) {
      this.renderRegister();
    }
  }

  setupEventListeners() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }

    const donorCPFForm = document.getElementById('donorCPFForm');
    if (donorCPFForm) {
      donorCPFForm.addEventListener('submit', (e) => this.handleRegisterDonorCPF(e));
    }

    const donorCNPJForm = document.getElementById('donorCNPJForm');
    if (donorCNPJForm) {
      donorCNPJForm.addEventListener('submit', (e) => this.handleRegisterDonorCNPJ(e));
    }

    const ongForm = document.getElementById('ongForm');
    if (ongForm) {
      ongForm.addEventListener('submit', (e) => this.handleRegisterONG(e));
    }

    // CORRIGIDO: Agora é Projeto Social independente
    const projectForm = document.getElementById('projectForm');
    if (projectForm) {
      projectForm.addEventListener('submit', (e) => this.handleRegisterSocialProject(e));
    }

    const donationForm = document.getElementById('donationForm');
    if (donationForm) {
      donationForm.addEventListener('submit', (e) => this.handleDonation(e));
    }

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => this.handleContact(e));
    }

    const searchONG = document.getElementById('searchONG');
    if (searchONG) {
      searchONG.addEventListener('input', () => this.filterONGs());
    }

    const filterCategory = document.getElementById('filterCategory');
    if (filterCategory) {
      filterCategory.addEventListener('change', () => this.filterONGs());
    }

    const filterType = document.getElementById('filterType');
    if (filterType) {
      filterType.addEventListener('change', () => this.filterONGs());
    }
  }

  navigate(page) {
    if (page === 'home') window.location.href = 'index.html';
    else if (page === 'about') window.location.href = 'about.html';
    else if (page === 'ongs') window.location.href = 'ongs.html';
    else if (page === 'transparency') window.location.href = 'transparency.html';
    else if (page === 'contact') window.location.href = 'contact.html';
    else if (page === 'login') window.location.href = 'login.html';
    else if (page === 'register') window.location.href = 'register.html';
    else if (page === 'profile') window.location.href = 'profile.html';
    else if (page === 'ong-profile') window.location.href = 'ong-profile.html';
    else console.error('Página não encontrada:', page);
  }

  updateUI() {
    const userMenuLogged = document.getElementById('userMenuLogged');
    const userMenuNotLogged = document.getElementById('userMenuNotLogged');

    if (userMenuLogged && userMenuNotLogged) {
      if (authManager.isLoggedIn()) {
        userMenuLogged.classList.remove('d-none');
        userMenuNotLogged.classList.add('d-none');

        const currentUser = authManager.getCurrentUser();
        const userName = currentUser.name || currentUser.companyName || 'Usuário';
        document.getElementById('userNameMenu').textContent = userName;
      } else {
        userMenuLogged.classList.add('d-none');
        userMenuNotLogged.classList.remove('d-none');
      }
    }
  }

  // CORRIGIDO: Home com dados corretos
  renderHome() {
    const totalONGsEl = document.getElementById('totalONGs');
    const totalDonationsEl = document.getElementById('totalDonations');
    const totalBeneficiariesEl = document.getElementById('totalBeneficiaries');
    const featuredONGsContainer = document.getElementById('featuredONGs');

    if (totalONGsEl && totalDonationsEl && totalBeneficiariesEl && featuredONGsContainer) {
      const entities = authManager.getAllEntities();
      const donations = authManager.data.donations || [];
      const beneficiaries = entities.reduce((sum, e) => sum + (e.beneficiaries || 0), 0);

      totalONGsEl.textContent = entities.length;
      totalDonationsEl.textContent = 'R$ ' + donations.reduce((sum, d) => sum + d.amount, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
      totalBeneficiariesEl.textContent = beneficiaries.toLocaleString('pt-BR');

      // Ordenar por valor arrecadado
      const entitiesWithDonations = entities.map(entity => {
        const totalDonations = authManager.getDonationsByEntity(entity.id, entity.entityType)
          .reduce((sum, d) => sum + d.amount, 0);
        return { ...entity, calculatedTotalDonations: totalDonations };
      });
      const sortedEntities = entitiesWithDonations.sort((a, b) =>
        b.calculatedTotalDonations - a.calculatedTotalDonations
      );

      const featuredEntities = sortedEntities.slice(0, 3);
      featuredONGsContainer.innerHTML = '';

      featuredEntities.forEach(entity => {
        featuredONGsContainer.appendChild(this.createEntityCard(entity));
      });
    }
  }

  // CORRIGIDO: Página ONGs com todas as entidades
  renderONGs() {
    const container = document.getElementById('ongsContainer');
    if (container) {
      const entities = authManager.getAllEntities();
      container.innerHTML = '';

      entities.forEach(entity => {
        container.appendChild(this.createEntityCard(entity));
      });

      this.filterONGs();
    }
  }

  // CORRIGIDO: Card que funciona para ONG e Projeto Social
  createEntityCard(entity) {
    const card = document.createElement('div');
    card.className = 'ong-card';

    const totalDonations = authManager.getDonationsByEntity(entity.id, entity.entityType)
      .reduce((sum, d) => sum + d.amount, 0);

    const campaigns = authManager.getCampaignsByEntity(entity.id, entity.entityType);

    // CORREÇÃO: Verificar se usuário logado pode doar
    const currentUser = authManager.getCurrentUser();
    const canDonate = authManager.canDonate(entity.id, entity.entityType);

    card.innerHTML = `
      <div class="ong-card-image">
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="grad${entity.id}_${entity.entityType}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#4A90E2;stop-opacity:1" />
              <stop offset="100%" style="stop-color:#357abd;stop-opacity:1" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill="url(#grad${entity.id}_${entity.entityType})"/>
          <circle cx="100" cy="100" r="60" fill="rgba(255,255,255,0.2)"/>
          <text x="100" y="110" font-size="48" fill="white" text-anchor="middle" font-weight="bold">
            ${entity.name.charAt(0).toUpperCase()}
          </text>
        </svg>
      </div>
      <div class="ong-card-content">
        <div class="ong-card-title">${entity.name}</div>
        <div class="badge ${entity.entityType === 'ONG' ? 'badge-primary' : 'badge-success'} mb-2">
          ${entity.entityType}
        </div>
        <div class="ong-card-description">${entity.description.substring(0, 80)}...</div>
        <div class="ong-card-stats">
          <div class="ong-card-stat">
            <div class="ong-card-stat-value">R$ ${totalDonations.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
            <div class="ong-card-stat-label">Arrecadado</div>
          </div>
          <div class="ong-card-stat">
            <div class="ong-card-stat-value">${campaigns.length}</div>
            <div class="ong-card-stat-label">Campanhas</div>
          </div>
          <div class="ong-card-stat">
            <div class="ong-card-stat-value">${entity.beneficiaries}</div>
            <div class="ong-card-stat-label">Beneficiários</div>
          </div>
        </div>
        <div class="ong-card-buttons">
          <button class="btn btn-primary btn-sm" onclick="viewONGProfile(${entity.id}, '${entity.entityType}')">
            <i class="fas fa-eye"></i> Ver
          </button>
          ${canDonate ? `
            <button class="btn btn-success btn-sm" onclick="app.openDonationModal(${entity.id}, '${entity.name}', '${entity.entityType}')">
              <i class="fas fa-heart"></i> Doar
            </button>
          ` : `
          <button class="btn btn-secondary btn-sm" onclick="app.navigate('profile')">
            <i class="fas fa-user"></i> Meu Perfil
          </button>
          `}
        </div>
      </div>
    `;

    return card;
  }

  filterONGs() {
    const searchONG = document.getElementById('searchONG');
    const filterCategory = document.getElementById('filterCategory');
    const filterType = document.getElementById('filterType');
    const container = document.getElementById('ongsContainer');

    if (searchONG && filterCategory && filterType && container) {
      const searchTerm = searchONG.value.toLowerCase();
      const category = filterCategory.value;
      const type = filterType.value;

      const entities = authManager.getAllEntities().filter(entity => {
        const matchesSearch = entity.name.toLowerCase().includes(searchTerm) ||
          entity.description.toLowerCase().includes(searchTerm);
        const matchesCategory = category === '' || entity.category === category;
        const matchesType = type === '' || entity.entityType === type;
        return matchesSearch && matchesCategory && matchesType;
      });

      container.innerHTML = '';

      entities.forEach(entity => {
        container.appendChild(this.createEntityCard(entity));
      });
    }
  }

  // CORRIGIDO: Página Sobre com dados corretos
  renderAbout() {
    const statsONGsEl = document.getElementById('statsONGs');
    const statsDonorsEl = document.getElementById('statsDonors');
    const statsTotalEl = document.getElementById('statsTotal');

    if (statsONGsEl && statsDonorsEl && statsTotalEl) {
      const entities = authManager.getAllEntities();
      const donors = authManager.data.donors || [];
      const totalDonations = (authManager.data.donations || []).reduce((sum, d) => sum + d.amount, 0);

      statsONGsEl.textContent = entities.length;
      statsDonorsEl.textContent = donors.length;
      statsTotalEl.textContent = 'R$ ' + totalDonations.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
    }
  }

  // CORRIGIDO: Página Transparência com dados corretos
  renderTransparency() {
    const transONGsEl = document.getElementById('transONGs');
    const transDonorsEl = document.getElementById('transDonors');
    const transDonationsEl = document.getElementById('transDonations');
    const transTotalEl = document.getElementById('transTotal');
    const donationsTableBody = document.getElementById('donationsTable');
    const donationsByONGDiv = document.getElementById('donationsByONG');

    if (transONGsEl && transDonorsEl && transDonationsEl && transTotalEl && donationsTableBody && donationsByONGDiv) {
      const entities = authManager.getAllEntities();
      const donors = authManager.data.donors || [];
      const donations = authManager.data.donations || [];
      const totalDonations = donations.reduce((sum, d) => sum + d.amount, 0);

      transONGsEl.textContent = entities.length;
      transDonorsEl.textContent = donors.length;
      transDonationsEl.textContent = donations.length;
      transTotalEl.textContent = 'R$ ' + totalDonations.toLocaleString('pt-BR', { minimumFractionDigits: 2 });

      // Últimas doações
      donationsTableBody.innerHTML = '';
      donations.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10).forEach(donation => {
        const entity = authManager.getEntityById(donation.entityId, donation.entityType);
        const donor = authManager.getUserById(donation.donorId);
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${new Date(donation.date).toLocaleDateString('pt-BR')}</td>
          <td>${donor ? (donor.name || donor.companyName) : 'Anônimo'}</td>
          <td>${entity ? entity.name : 'Entidade Removida'}</td>
          <td>R$ ${donation.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
          <td>${donation.message || '-'}</td>
        `;
        donationsTableBody.appendChild(row);
      });

      // Distribuição por entidade
      const entityDonations = entities.map(entity => {
        const total = authManager.getDonationsByEntity(entity.id, entity.entityType)
          .reduce((sum, d) => sum + d.amount, 0);
        return { name: entity.name, total: total };
      }).sort((a, b) => b.total - a.total);

      donationsByONGDiv.innerHTML = entityDonations.map(item => `
        <div class="progress-bar-container mb-3">
          <div class="progress-bar-label">${item.name}</div>
          <div class="progress" style="height: 25px;">
            <div class="progress-bar" role="progressbar" style="width: ${totalDonations > 0 ? (item.total / totalDonations * 100) : 0}%">
              R$ ${item.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      `).join('');
    }
  }

  handleContact(e) {
    e.preventDefault();
    const form = e.target;
    alert('Mensagem enviada com sucesso! Em breve entraremos em contato.');
    form.reset();
  }

  handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const alertDiv = document.getElementById('loginAlert');
    alertDiv.innerHTML = '';

    try {
      authManager.login(email, password);
      this.showAlert(alertDiv, 'Login realizado com sucesso!', 'success');

      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1500);
    } catch (error) {
      this.showAlert(alertDiv, error.message, 'danger');
    }
  }

  logout() {
    authManager.logout();
    window.location.href = 'index.html';
  }

  renderRegister() {
    this.showRegisterForm('');
  }

  showRegisterForm(formType) {
    const registerPage = document.getElementById('register-page');
    if (registerPage) {
      document.querySelectorAll('.register-form').forEach(form => {
        form.classList.add('hidden');
      });

      const buttonsRow = registerPage.querySelector('.row.mb-4');
      if (buttonsRow) {
        if (formType) {
          buttonsRow.classList.add('hidden');
          const formElement = document.getElementById(`${formType}-form`);
          if (formElement) {
            formElement.classList.remove('hidden');
          }
        } else {
          buttonsRow.classList.remove('hidden');
        }
      }
    }
  }

  handleRegisterDonorCPF(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    const alertDiv = document.getElementById('registerAlert');

    try {
      if (data.password !== data.confirmPassword) {
        throw new Error('As senhas não coincidem');
      }

      delete data.confirmPassword;
      authManager.registerDonorCPF(data);
      this.showAlert(alertDiv, 'Cadastro realizado com sucesso! Faça login para continuar.', 'success');

      setTimeout(() => {
        this.navigate('login');
      }, 2000);
    } catch (error) {
      this.showAlert(alertDiv, error.message, 'danger');
    }
  }

  handleRegisterDonorCNPJ(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    const alertDiv = document.getElementById('registerAlert');

    try {
      if (data.password !== data.confirmPassword) {
        throw new Error('As senhas não coincidem');
      }

      delete data.confirmPassword;
      authManager.registerDonorCNPJ(data);
      this.showAlert(alertDiv, 'Cadastro realizado com sucesso! Faça login para continuar.', 'success');

      setTimeout(() => {
        this.navigate('login');
      }, 2000);
    } catch (error) {
      this.showAlert(alertDiv, error.message, 'danger');
    }
  }

  handleRegisterONG(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    const alertDiv = document.getElementById('registerAlert');

    try {
      if (data.password !== data.confirmPassword) {
        throw new Error('As senhas não coincidem');
      }

      delete data.confirmPassword;
      authManager.registerONG(data);
      this.showAlert(alertDiv, 'ONG cadastrada com sucesso! Faça login para continuar.', 'success');

      setTimeout(() => {
        this.navigate('login');
      }, 2000);
    } catch (error) {
      this.showAlert(alertDiv, error.message, 'danger');
    }
  }

  // CORRIGIDO: Agora registra Projeto Social independente
  handleRegisterSocialProject(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    const alertDiv = document.getElementById('registerAlert');

    try {
      if (data.password !== data.confirmPassword) {
        throw new Error('As senhas não coincidem');
      }

      delete data.confirmPassword;
      authManager.registerSocialProject(data);
      this.showAlert(alertDiv, 'Projeto Social cadastrado com sucesso! Faça login para continuar.', 'success');

      setTimeout(() => {
        this.navigate('login');
      }, 2000);
    } catch (error) {
      this.showAlert(alertDiv, error.message, 'danger');
    }
  }

  // CORRIGIDO: Modal de doação com tipo de entidade
  openDonationModal(entityId, entityName, entityType) {
    if (!authManager.isLoggedIn()) {
      alert('Você precisa estar logado para fazer uma doação!');
      window.location.href = 'login.html';
      return;
    }

    document.getElementById('donationONGId').value = entityId;
    document.getElementById('donationONGName').value = entityName;
    document.getElementById('donationONGId').setAttribute('data-entity-type', entityType);
    document.getElementById('donationAmount').value = '';
    document.getElementById('donationMessage').value = '';
    document.getElementById('donationAlert').innerHTML = '';

    const modal = new bootstrap.Modal(document.getElementById('donationModal'));
    modal.show();
  }

  handleDonation(e) {
    e.preventDefault();

    const entityId = parseInt(document.getElementById('donationONGId').value);
    const entityType = document.getElementById('donationONGId').getAttribute('data-entity-type');
    const amount = parseFloat(document.getElementById('donationAmount').value);
    const message = document.getElementById('donationMessage').value;
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    const alertDiv = document.getElementById('donationAlert');

    try {
      const currentUser = authManager.getCurrentUser();
      if (!currentUser) {
        throw new Error('Usuário não encontrado');
      }

      authManager.makeDonation(currentUser.id, entityId, entityType, amount, message);
      const formattedAmount = amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
      this.showAlert(alertDiv, `Doação de R$ ${formattedAmount} realizada com sucesso via ${paymentMethod}! Obrigado!`, 'success');

      setTimeout(() => {
        bootstrap.Modal.getInstance(document.getElementById('donationModal')).hide();
        window.location.reload();
      }, 2000);
    } catch (error) {
      this.showAlert(alertDiv, error.message, 'danger');
    }
  }

  showAlert(element, message, type) {
    element.innerHTML = `<div class="alert alert-${type}" role="alert">${message}</div>`;
  }
}

const app = new NONGApp();


NONGApp.prototype.renderProfile = function () {
  const profileContent = document.getElementById('profileContent');
  if (!profileContent) return;

  if (!authManager.isLoggedIn()) {
    profileContent.innerHTML = '<div class="alert alert-warning">Você precisa estar logado para acessar seu perfil. <a href="login.html">Faça login aqui</a>.</div>';
    return;
  }

  const currentUser = authManager.getCurrentUser();

  if (currentUser.userType === 'donor') {
    this.renderDonorProfile(currentUser);
  } else if (currentUser.userType === 'ong' || currentUser.userType === 'socialProject') {
    this.renderEntityProfilePage(currentUser);
  }
};

NONGApp.prototype.renderDonorProfile = function (donor) {
  const donations = authManager.getDonationsByDonor(donor.id);
  let html = `
    <h1 class="mb-4"><i class="fas fa-user"></i> Meu Perfil</h1>
    <div class="profile-header">
      <div class="profile-info">
        <div class="profile-avatar">
          <i class="fas fa-user-circle"></i>
        </div>
        <div class="profile-details">
          <h2>${donor.name || donor.companyName}</h2>
          <p><i class="fas fa-envelope"></i> ${donor.email}</p>
          <p><i class="fas fa-phone"></i> ${donor.phone}</p>
          <p><i class="fas fa-map-marker-alt"></i> ${donor.address}</p>
        </div>
      </div>
      <div class="mt-3">
        <button class="btn btn-primary" onclick="app.editProfile()">
          <i class="fas fa-edit"></i> Editar Perfil
        </button>
      </div>
    </div>

    <div class="row">
      <div class="col-lg-8">
        <div class="profile-section">
          <h3>Informações Pessoais</h3>
          <div class="profile-field">
            <div class="profile-field-label">Nome</div>
            <div class="profile-field-value">${donor.name || donor.companyName}</div>
          </div>
          <div class="profile-field">
            <div class="profile-field-label">${donor.type === 'CPF' ? 'CPF' : 'CNPJ'}</div>
            <div class="profile-field-value">${donor.cpf || donor.cnpj}</div>
          </div>
          <div class="profile-field">
            <div class="profile-field-label">Email</div>
            <div class="profile-field-value">${donor.email}</div>
          </div>
          <div class="profile-field">
            <div class="profile-field-label">Telefone</div>
            <div class="profile-field-value">${donor.phone}</div>
          </div>
          <div class="profile-field">
            <div class="profile-field-label">Endereço</div>
            <div class="profile-field-value">${donor.address}</div>
          </div>
          <div class="profile-field">
            <div class="profile-field-label">Membro desde</div>
            <div class="profile-field-value">${donor.createdAt}</div>
          </div>
        </div>

        <div class="profile-section">
          <h3><i class="fas fa-history"></i> Minhas Doações (${donations.length})</h3>
          ${donations.length > 0 ? `
            <div class="table-responsive">
              <table class="table">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Entidade</th>
                    <th>Valor</th>
                    <th>Mensagem</th>
                  </tr>
                </thead>
                <tbody>
                  ${donations.map(donation => {
    const entity = authManager.getEntityById(donation.entityId, donation.entityType);
    return `
                      <tr>
                        <td>${new Date(donation.date).toLocaleDateString('pt-BR')}</td>
                        <td><a href="ong-profile.html?id=${donation.entityId}&type=${donation.entityType}">${entity ? entity.name : 'Entidade Removida'}</a></td>
                        <td>R$ ${donation.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                        <td>${donation.message || '-'}</td>
                      </tr>
                    `;
  }).join('')}
                </tbody>
              </table>
            </div>
          ` : '<p>Você ainda não realizou nenhuma doação.</p>'}
        </div>
      </div>
    </div>
  `;
  document.getElementById('profileContent').innerHTML = html;
};

// CORRIGIDO: Perfil de Entidade (ONG ou Projeto Social) com CRUD de Campanhas
NONGApp.prototype.renderEntityProfilePage = function (entity) {
  const donations = authManager.getDonationsByEntity(entity.id, entity.entityType);
  const campaigns = authManager.getCampaignsByEntity(entity.id, entity.entityType);
  const totalDonations = donations.reduce((sum, d) => sum + d.amount, 0);

  let html = `
    <h1 class="mb-4"><i class="fas fa-${entity.entityType === 'ONG' ? 'building' : 'hands-helping'}"></i> Meu Perfil - ${entity.entityType}</h1>
    <div class="profile-header">
      <div class="profile-info">
        <div class="profile-avatar">
          <i class="fas fa-${entity.entityType === 'ONG' ? 'building' : 'hands-helping'}"></i>
        </div>
        <div class="profile-details">
          <h2>${entity.name}</h2>
          <p><i class="fas fa-map-marker-alt"></i> ${entity.address}</p>
          <p><i class="fas fa-phone"></i> ${entity.phone}</p>
          <p><i class="fas fa-envelope"></i> ${entity.email}</p>
        </div>
      </div>
      <div class="mt-3">
        <button class="btn btn-primary" onclick="app.editProfile()">
          <i class="fas fa-edit"></i> Editar Perfil
        </button>
      </div>
    </div>

    <div class="profile-section">
      <h3>Sobre</h3>
      <p>${entity.description}</p>
      <p><strong>Missão:</strong> ${entity.mission}</p>
      <p><strong>Fundação:</strong> ${entity.founded}</p>
      <p><strong>Website:</strong> <a href="${entity.website}" target="_blank">${entity.website}</a></p>
      <p><strong>Categoria:</strong> ${entity.category}</p>
    </div>

    <div class="row">
      <div class="col-md-4 mb-4">
        <div class="stat-card">
          <div class="stat-value">R$ ${totalDonations.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
          <div class="stat-label">Total Arrecadado</div>
        </div>
      </div>
      <div class="col-md-4 mb-4">
        <div class="stat-card">
          <div class="stat-value">${campaigns.length}</div>
          <div class="stat-label">Campanhas Ativas</div>
        </div>
      </div>
      <div class="col-md-4 mb-4">
        <div class="stat-card">
          <div class="stat-value">${entity.beneficiaries}</div>
          <div class="stat-label">Pessoas Beneficiadas</div>
        </div>
      </div>
    </div>

    <div class="profile-section">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h3><i class="fas fa-bullhorn"></i> Campanhas (${campaigns.length})</h3>
        <button class="btn btn-success" onclick="app.openCreateCampaignModal()">
          <i class="fas fa-plus"></i> Nova Campanha
        </button>
      </div>
      ${campaigns.length > 0 ? `
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Orçamento</th>
                <th>Gasto</th>
                <th>Beneficiários</th>
                <th>Período</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              ${campaigns.map(campaign => `
                <tr>
                  <td>${campaign.name}</td>
                  <td>R$ ${parseFloat(campaign.budget).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                  <td>R$ ${parseFloat(campaign.spent || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                  <td>${campaign.beneficiaries}</td>
                  <td>${campaign.startDate} a ${campaign.endDate}</td>
                  <td><span class="badge badge-success">${campaign.status}</span></td>
                  <td>
                    <button class="btn btn-sm btn-primary me-1" onclick="app.editCampaign(${campaign.id})">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="app.deleteCampaign(${campaign.id})">
                      <i class="fas fa-trash"></i>
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : '<p>Você ainda não possui campanhas cadastradas.</p>'}
    </div>

    <div class="profile-section">
      <h3><i class="fas fa-history"></i> Histórico de Doações (${donations.length})</h3>
      ${donations.length > 0 ? `
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Doador</th>
                <th>Valor</th>
                <th>Mensagem</th>
              </tr>
            </thead>
            <tbody>
              ${donations.map(donation => {
    const donor = authManager.getUserById(donation.donorId);
    return `
                  <tr>
                    <td>${new Date(donation.date).toLocaleDateString('pt-BR')}</td>
                    <td>${donor ? (donor.name || donor.companyName) : 'Anônimo'}</td>
                    <td>R$ ${donation.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    <td>${donation.message || '-'}</td>
                  </tr>
                `;
  }).join('')}
            </tbody>
          </table>
        </div>
      ` : '<p>Nenhuma doação recebida ainda.</p>'}
    </div>
  `;
  document.getElementById('profileContent').innerHTML = html;
};

// CRUD DE CAMPANHAS

NONGApp.prototype.openCreateCampaignModal = function () {
  const currentUser = authManager.getCurrentUser();
  if (!currentUser) return;

  let modalEl = document.getElementById('campaignModal');
  if (!modalEl) {
    const modalHtml = `
    <div class="modal fade" id="campaignModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="campaignModalTitle"><i class="fas fa-bullhorn"></i> Nova Campanha</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div id="campaignAlert"></div>
            <form id="campaignForm" class="row g-3">
              <input type="hidden" id="campaignId" name="campaignId">
              <div class="col-12">
                <label class="form-label">Nome da Campanha</label>
                <input type="text" class="form-control" name="name" required>
              </div>
              <div class="col-12">
                <label class="form-label">Descrição</label>
                <textarea class="form-control" name="description" rows="3" required></textarea>
              </div>
              <div class="col-md-6">
                <label class="form-label">Orçamento (R$)</label>
                <input type="number" class="form-control" name="budget" min="0" step="0.01" required>
              </div>
              <div class="col-md-6">
                <label class="form-label">Beneficiários Estimados</label>
                <input type="number" class="form-control" name="beneficiaries" min="0" required>
              </div>
              <div class="col-md-6">
                <label class="form-label">Data de Início</label>
                <input type="date" class="form-control" name="startDate" required>
              </div>
              <div class="col-md-6">
                <label class="form-label">Data de Término</label>
                <input type="date" class="form-control" name="endDate" required>
              </div>
              <div class="col-md-6">
                <label class="form-label">Status</label>
                <select class="form-select" name="status">
                  <option value="Ativo">Ativo</option>
                  <option value="Em Progresso">Em Progresso</option>
                  <option value="Concluído">Concluído</option>
                  <option value="Pausado">Pausado</option>
                </select>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
            <button type="button" class="btn btn-primary" id="saveCampaignBtn">
              <i class="fas fa-save"></i> Salvar Campanha
            </button>
          </div>
        </div>
      </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    modalEl = document.getElementById('campaignModal');
  }

  // Limpar formulário
  document.getElementById('campaignForm').reset();
  document.getElementById('campaignId').value = '';
  document.getElementById('campaignModalTitle').innerHTML = '<i class="fas fa-bullhorn"></i> Nova Campanha';
  document.getElementById('campaignAlert').innerHTML = '';

  // Bind save button
  const saveBtn = document.getElementById('saveCampaignBtn');
  saveBtn.onclick = () => this.saveCampaign();

  // Show modal
  const modal = new bootstrap.Modal(modalEl);
  modal.show();
};

NONGApp.prototype.editCampaign = function (campaignId) {
  const campaign = authManager.getCampaignById(campaignId);
  if (!campaign) return;

  this.openCreateCampaignModal();

  // Preencher formulário
  document.getElementById('campaignId').value = campaign.id;
  document.getElementById('campaignModalTitle').innerHTML = '<i class="fas fa-edit"></i> Editar Campanha';

  const form = document.getElementById('campaignForm');
  form.elements['name'].value = campaign.name;
  form.elements['description'].value = campaign.description;
  form.elements['budget'].value = campaign.budget;
  form.elements['beneficiaries'].value = campaign.beneficiaries;
  form.elements['startDate'].value = campaign.startDate;
  form.elements['endDate'].value = campaign.endDate;
  form.elements['status'].value = campaign.status;
};

NONGApp.prototype.saveCampaign = function () {
  const alertDiv = document.getElementById('campaignAlert');
  const form = document.getElementById('campaignForm');
  const formData = new FormData(form);
  const campaignId = document.getElementById('campaignId').value;
  const currentUser = authManager.getCurrentUser();

  if (!currentUser) return;

  try {
    const data = Object.fromEntries(formData);

    if (campaignId) {
      // Editar campanha existente
      authManager.updateCampaign(parseInt(campaignId), data);
      alertDiv.innerHTML = '<div class="alert alert-success">Campanha atualizada com sucesso!</div>';
    } else {
      // Criar nova campanha
      data.entityId = currentUser.id;
      data.entityType = currentUser.entityType;
      authManager.registerCampaign(data);
      alertDiv.innerHTML = '<div class="alert alert-success">Campanha criada com sucesso!</div>';
    }

    setTimeout(() => {
      bootstrap.Modal.getInstance(document.getElementById('campaignModal')).hide();
      window.location.reload();
    }, 1500);
  } catch (err) {
    alertDiv.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
  }
};

NONGApp.prototype.deleteCampaign = function (campaignId) {
  if (!confirm('Tem certeza que deseja excluir esta campanha?')) return;

  try {
    authManager.deleteCampaign(campaignId);
    alert('Campanha excluída com sucesso!');
    window.location.reload();
  } catch (err) {
    alert('Erro ao excluir campanha: ' + err.message);
  }
};

// EDITAR PERFIL

NONGApp.prototype.editProfile = function () {
  let modalEl = document.getElementById('editProfileModal');
  if (!modalEl) {
    const modalHtml = `
    <div class="modal fade" id="editProfileModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title"><i class="fas fa-user-pen"></i> Editar perfil</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div id="editProfileAlert"></div>
            <form id="editProfileForm" class="row g-3">
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
            <button type="button" class="btn btn-primary" id="saveProfileBtn">
              <i class="fas fa-save"></i> Salvar alterações
            </button>
          </div>
        </div>
      </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    modalEl = document.getElementById('editProfileModal');
  }

  const user = authManager.getCurrentUser();
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  const form = document.getElementById('editProfileForm');

  if (user.userType === 'donor') {
    form.innerHTML = `
      <div class="col-md-6">
        <label class="form-label">Nome</label>
        <input type="text" class="form-control" name="name" value="${user.name || ''}" required>
      </div>
      <div class="col-md-6">
        <label class="form-label">${user.type === 'CPF' ? 'CPF' : 'CNPJ'}</label>
        <input type="text" class="form-control" value="${user.cpf || user.cnpj || ''}" disabled>
      </div>
      <div class="col-md-6">
        <label class="form-label">Email</label>
        <input type="email" class="form-control" name="email" value="${user.email || ''}" required>
      </div>
      <div class="col-md-6">
        <label class="form-label">Telefone</label>
        <input type="text" class="form-control" name="phone" value="${user.phone || ''}">
      </div>
      <div class="col-12">
        <label class="form-label">Endereço</label>
        <input type="text" class="form-control" name="address" value="${user.address || ''}">
      </div>
      <div class="col-md-6">
        <label class="form-label">Senha</label>
        <input type="password" class="form-control" name="password" placeholder="••••••••">
        <small class="text-muted">Deixe em branco para não alterar</small>
      </div>
    `;
  } else if (user.userType === 'ong' || user.userType === 'socialProject') {
    form.innerHTML = `
      <div class="col-md-6">
        <label class="form-label">Nome</label>
        <input type="text" class="form-control" name="name" value="${user.name || ''}" required>
      </div>
      <div class="col-md-6">
        <label class="form-label">${user.entityType === 'ONG' ? 'CNPJ' : 'CPF'}</label>
        <input type="text" class="form-control" value="${user.cnpj || user.cpf || ''}" disabled>
      </div>
      <div class="col-md-6">
        <label class="form-label">Email</label>
        <input type="email" class="form-control" name="email" value="${user.email || ''}" required>
      </div>
      <div class="col-md-6">
        <label class="form-label">Telefone</label>
        <input type="text" class="form-control" name="phone" value="${user.phone || ''}">
      </div>
      <div class="col-12">
        <label class="form-label">Endereço</label>
        <input type="text" class="form-control" name="address" value="${user.address || ''}">
      </div>
      <div class="col-12">
        <label class="form-label">Descrição</label>
        <textarea class="form-control" name="description" rows="2">${user.description || ''}</textarea>
      </div>
      <div class="col-12">
        <label class="form-label">Missão</label>
        <textarea class="form-control" name="mission" rows="2">${user.mission || ''}</textarea>
      </div>
      <div class="col-md-6">
        <label class="form-label">Website</label>
        <input type="text" class="form-control" name="website" value="${user.website || ''}">
      </div>
      <div class="col-md-6">
        <label class="form-label">Categoria</label>
        <select class="form-select" name="category">
          <option value="Educação" ${user.category === 'Educação' ? 'selected' : ''}>Educação</option>
          <option value="Saúde" ${user.category === 'Saúde' ? 'selected' : ''}>Saúde</option>
          <option value="Meio Ambiente" ${user.category === 'Meio Ambiente' ? 'selected' : ''}>Meio Ambiente</option>
          <option value="Assistência Social" ${user.category === 'Assistência Social' ? 'selected' : ''}>Assistência Social</option>
          <option value="Cultura e Arte" ${user.category === 'Cultura e Arte' ? 'selected' : ''}>Cultura e Arte</option>
          <option value="Direitos Humanos" ${user.category === 'Direitos Humanos' ? 'selected' : ''}>Direitos Humanos</option>
          <option value="Geral" ${user.category === 'Geral' ? 'selected' : ''}>Geral</option>
        </select>
      </div>
      <div class="col-md-4">
        <label class="form-label">Facebook</label>
        <input type="text" class="form-control" name="facebook" value="${(user.socialLinks && user.socialLinks.facebook) || ''}">
      </div>
      <div class="col-md-4">
        <label class="form-label">Instagram</label>
        <input type="text" class="form-control" name="instagram" value="${(user.socialLinks && user.socialLinks.instagram) || ''}">
      </div>
      <div class="col-md-4">
        <label class="form-label">Twitter</label>
        <input type="text" class="form-control" name="twitter" value="${(user.socialLinks && user.socialLinks.twitter) || ''}">
      </div>
    `;
  }

  const saveBtn = document.getElementById('saveProfileBtn');
  saveBtn.onclick = () => this.saveProfileChanges();

  const modal = new bootstrap.Modal(modalEl);
  modal.show();
};

NONGApp.prototype.saveProfileChanges = function () {
  const alertDiv = document.getElementById('editProfileAlert');
  const form = document.getElementById('editProfileForm');
  const formData = new FormData(form);
  const user = authManager.getCurrentUser();
  if (!user) return;

  try {
    if (user.userType === 'donor') {
      const donors = authManager.data.donors;
      const idx = donors.findIndex(d => d.id === user.id);
      if (idx === -1) throw new Error('Usuário não encontrado');

      const updated = { ...donors[idx] };
      updated.name = formData.get('name') || updated.name;
      updated.email = formData.get('email') || updated.email;
      updated.phone = formData.get('phone') || updated.phone;
      updated.address = formData.get('address') || updated.address;

      const pwd = formData.get('password');
      if (pwd) updated.password = pwd;

      donors[idx] = updated;
      authManager.data.donors = donors;
      authManager.saveToLocalStorage('currentUser', { ...updated, userType: 'donor' });
    } else if (user.userType === 'ong') {
      const ongs = authManager.data.ongs;
      const idx = ongs.findIndex(o => o.id === user.id);
      if (idx === -1) throw new Error('ONG não encontrada');

      const updated = { ...ongs[idx] };
      updated.name = formData.get('name') || updated.name;
      updated.email = formData.get('email') || updated.email;
      updated.phone = formData.get('phone') || updated.phone;
      updated.address = formData.get('address') || updated.address;
      updated.description = formData.get('description') || updated.description;
      updated.mission = formData.get('mission') || updated.mission;
      updated.website = formData.get('website') || updated.website;
      updated.category = formData.get('category') || updated.category;
      updated.socialLinks = {
        ...(updated.socialLinks || {}),
        facebook: formData.get('facebook') || '',
        instagram: formData.get('instagram') || '',
        twitter: formData.get('twitter') || ''
      };

      ongs[idx] = updated;
      authManager.data.ongs = ongs;
      authManager.saveToLocalStorage('currentUser', { ...updated, userType: 'ong' });
    } else if (user.userType === 'socialProject') {
      const projects = authManager.data.socialProjects;
      const idx = projects.findIndex(p => p.id === user.id);
      if (idx === -1) throw new Error('Projeto Social não encontrado');

      const updated = { ...projects[idx] };
      updated.name = formData.get('name') || updated.name;
      updated.email = formData.get('email') || updated.email;
      updated.phone = formData.get('phone') || updated.phone;
      updated.address = formData.get('address') || updated.address;
      updated.description = formData.get('description') || updated.description;
      updated.mission = formData.get('mission') || updated.mission;
      updated.website = formData.get('website') || updated.website;
      updated.category = formData.get('category') || updated.category;
      updated.socialLinks = {
        ...(updated.socialLinks || {}),
        facebook: formData.get('facebook') || '',
        instagram: formData.get('instagram') || '',
        twitter: formData.get('twitter') || ''
      };

      projects[idx] = updated;
      authManager.data.socialProjects = projects;
      authManager.saveToLocalStorage('currentUser', { ...updated, userType: 'socialProject' });
    }

    authManager.updateAppData();
    alertDiv.innerHTML = '<div class="alert alert-success">Perfil atualizado com sucesso!</div>';

    setTimeout(() => {
      bootstrap.Modal.getInstance(document.getElementById('editProfileModal')).hide();
      window.location.reload();
    }, 1000);
  } catch (err) {
    alertDiv.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
  }
};

// PERFIL PÚBLICO DA ENTIDADE
NONGApp.prototype.renderONGProfile = function () {
  const urlParams = new URLSearchParams(window.location.search);
  const entityId = parseInt(urlParams.get("id"));
  const entityType = urlParams.get("type") || "ONG";
  const ongProfileContent = document.getElementById("ongProfileContent");

  if (!ongProfileContent) return;

  if (isNaN(entityId)) {
    ongProfileContent.innerHTML =
      '<div class="alert alert-danger">ID da entidade não fornecido ou inválido.</div>';
    return;
  }

  const entity = authManager.getEntityById(entityId, entityType);

  if (!entity) {
    ongProfileContent.innerHTML =
      '<div class="alert alert-danger">Entidade não encontrada.</div>';
    return;
  }

  const donations = authManager.getDonationsByEntity(entity.id, entity.entityType);
  const totalDonations = donations.reduce((sum, d) => sum + d.amount, 0);
  const campaigns = authManager.getCampaignsByEntity(entity.id, entity.entityType);

  ongProfileContent.innerHTML = `
    <h1 class="mb-4"><i class="fas fa-hand-holding-heart"></i> ${entity.name}</h1>

    <div class="profile-section">
      <p><strong>Categoria:</strong> ${entity.category}</p>
      <p><strong>Descrição:</strong> ${entity.description}</p>
      <p><strong>Missão:</strong> ${entity.mission || "-"}</p>
      <p><strong>Fundação:</strong> ${entity.founded || "-"}</p>
      <p><strong>Website:</strong> <a href="${entity.website}" target="_blank">${entity.website}</a></p>
    </div>

    <div class="row">
      <div class="col-md-4 mb-4">
        <div class="stat-card">
          <div class="stat-value">R$ ${totalDonations.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</div>
          <div class="stat-label">Total Arrecadado</div>
        </div>
      </div>
      <div class="col-md-4 mb-4">
        <div class="stat-card">
          <div class="stat-value">${campaigns.length}</div>
          <div class="stat-label">Campanhas Ativas</div>
        </div>
      </div>
      <div class="col-md-4 mb-4">
        <div class="stat-card">
          <div class="stat-value">${entity.beneficiaries}</div>
          <div class="stat-label">Pessoas Beneficiadas</div>
        </div>
      </div>
    </div>

    <h3><i class="fas fa-history"></i> Histórico de Doações</h3>
    ${donations.length > 0 ? `
      <ul>
        ${donations
        .map(
          (d) =>
            `<li>${new Date(d.date).toLocaleDateString("pt-BR")} — R$ ${d.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} — ${d.message || "-"}</li>`
        )
        .join("")}
      </ul>
    ` : "<p>Nenhuma doação ainda.</p>"}

    <button class="btn btn-success mt-4" onclick="app.openDonationModal(${entity.id}, '${entity.name}', '${entity.entityType}')">
      <i class="fas fa-heart"></i> Fazer Doação
    </button>
  `;
};

