// Sistema de Autenticação e Gerenciamento de Dados - CORRIGIDO
const API_BASE = "http://localhost:3001";

class AuthManager {
  constructor() {
    this.data = null;
    this.currentUser = null;
    this.init();
  }

  async init() {
    await this.loadData();
    this.currentUser = this.loadFromLocalStorage('currentUser');
  }

  
  async loadData() {
  try {
    const resp = await fetch(`${API_BASE}/api/data`);
    if (!resp.ok) throw new Error("Erro ao ler dados");
    const db = await resp.json();
    this.data = db;
  } catch (err) {
    console.warn("Não foi possível carregar do servidor, fallback local:", err);
    // fallback: tentar localStorage ou o arquivo estático:
    // this.data = JSON.parse(localStorage.getItem('appData') || '{}');
  }
}


  saveToLocalStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  loadFromLocalStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  validateCPF(cpf) {
    const cleanCPF = cpf.replace(/\D/g, '');
    if (cleanCPF.length !== 11) return false;
    if (cleanCPF === '00000000000') return false;
    
    let sum = 0;
    for (let i = 1; i <= 9; i++) {
      sum += parseInt(cleanCPF.substring(i - 1, i)) * (11 - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCPF.substring(9, 10))) return false;
    
    sum = 0;
    for (let i = 1; i <= 10; i++) {
      sum += parseInt(cleanCPF.substring(i - 1, i)) * (12 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCPF.substring(10, 11))) return false;
    
    return true;
  }

  validateCNPJ(cnpj) {
    const cleanCNPJ = cnpj.replace(/\D/g, '');
    if (cleanCNPJ.length !== 14) return false;
    if (cleanCNPJ === '00000000000000') return false;
    
    let size = cleanCNPJ.length - 2;
    let numbers = cleanCNPJ.substring(0, size);
    let digits = cleanCNPJ.substring(size);
    let sum = 0;
    let pos = size - 7;
    
    for (let i = size; i >= 1; i--) {
      sum += numbers.charAt(size - i) * pos--;
      if (pos < 2) pos = 9;
    }
    
    let result = sum % 11 < 2 ? 0 : 11 - sum % 11;
    if (result !== parseInt(digits.charAt(0))) return false;
    
    size = size + 1;
    numbers = cleanCNPJ.substring(0, size);
    sum = 0;
    pos = size - 7;
    
    for (let i = size; i >= 1; i--) {
      sum += numbers.charAt(size - i) * pos--;
      if (pos < 2) pos = 9;
    }
    
    result = sum % 11 < 2 ? 0 : 11 - sum % 11;
    if (result !== parseInt(digits.charAt(1))) return false;
    
    return true;
  }

  registerDonorCPF(formData) {
    if (!this.validateCPF(formData.cpf)) {
      throw new Error('CPF inválido');
    }

    const existingDonor = this.data.donors.find(d => d.cpf === formData.cpf);
    if (existingDonor) {
      throw new Error('CPF já cadastrado no sistema');
    }

    const newDonor = {
      id: Math.max(...this.data.donors.map(d => d.id), 0) + 1,
      type: 'CPF',
      name: formData.name,
      cpf: formData.cpf,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      address: formData.address,
      totalDonated: 0,
      donations: [],
      createdAt: new Date().toISOString().split('T')[0]
    };

    this.data.donors.push(newDonor);
    this.updateAppData();
    return newDonor;
  }

  registerDonorCNPJ(formData) {
    if (!this.validateCNPJ(formData.cnpj)) {
      throw new Error('CNPJ inválido');
    }

    const existingDonor = this.data.donors.find(d => d.cnpj === formData.cnpj);
    if (existingDonor) {
      throw new Error('CNPJ já cadastrado no sistema');
    }

    const newDonor = {
      id: Math.max(...this.data.donors.map(d => d.id), 0) + 1,
      type: 'CNPJ',
      name: formData.companyName,
      cnpj: formData.cnpj,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      address: formData.address,
      totalDonated: 0,
      donations: [],
      createdAt: new Date().toISOString().split('T')[0]
    };

    this.data.donors.push(newDonor);
    this.updateAppData();
    return newDonor;
  }

  // CORRIGIDO: Registrar ONG (CNPJ)
  registerONG(formData) {
  if (!this.validateCNPJ(formData.cnpj)) {
    throw new Error('CNPJ inválido');
  }

  const existingONG = this.data.ongs.find(o => o.cnpj === formData.cnpj);
  if (existingONG) {
    throw new Error('CNPJ já cadastrado no sistema');
  }

  const newONG = {
    id: Math.max(...this.data.ongs.map(o => o.id), 0) + 1,
    name: formData.name,
    cnpj: formData.cnpj,
    email: formData.email,
    password: formData.password,
    phone: formData.phone,
    description: formData.description,
    mission: formData.mission,
    founded: parseInt(formData.founded),
    website: formData.website,
    address: formData.address,
    entityType: 'ONG',
    category: formData.category || 'Geral',
    image: 'ong-default.svg',
    beneficiaries: 0,
    totalDonations: 0,
    campaigns: [],
    socialLinks: {
      facebook: formData.facebook || '',
      instagram: formData.instagram || '',
      twitter: formData.twitter || ''
    }
  };

  // ✔ ADICIONA AO BANCO LOCAL EM MEMÓRIA
  this.data.ongs.push(newONG);

  // ✔ SALVA TUDO NO BACKEND PARA ATUALIZAR O data.json
  this.updateAppData();

  return newONG;
}


    async addOng(newONG) {
  // adicionar localmente para UI responsiva
  this.data.ongs = this.data.ongs || [];
  newONG.id = novaOng.id || (this.data.ongs.length ? Math.max(...this.data.ongs.map(o => o.id||0))+1 : 1);
  this.data.ongs.push(newONG);

  // salvar no backend (rota dedicada)
  try {
    const resp = await fetch(`${API_BASE}/api/ongs`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(newONG)
});

    if (!resp.ok) throw new Error("Erro do servidor ao cadastrar ONG");
    const j = await resp.json();
    return j;
  } catch (err) {
    console.error("Erro ao salvar ONG no servidor:", err);
    // opcional: remover a ONG local ou sinalizar erro na UI
    throw err;
  }


  }

  // NOVO: Registrar Projeto Social (CPF - independente)
  registerSocialProject(formData) {
    if (!this.validateCPF(formData.cpf)) {
      throw new Error('CPF inválido');
    }

    const existingProject = this.data.socialProjects?.find(p => p.cpf === formData.cpf);
    if (existingProject) {
      throw new Error('CPF já cadastrado no sistema');
    }

    if (!this.data.socialProjects) {
      this.data.socialProjects = [];
    }

    const newProject = {
      id: Math.max(...this.data.socialProjects.map(p => p.id), 0) + 1,
      name: formData.name,
      cpf: formData.cpf,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      description: formData.description,
      mission: formData.mission,
      founded: parseInt(formData.founded),
      website: formData.website,
      address: formData.address,
      entityType: 'Projeto Social',
      category: formData.category || 'Geral',
      image: 'project-default.svg',
      beneficiaries: 0,
      totalDonations: 0,
      campaigns: [],
      socialLinks: {
        facebook: formData.facebook || '',
        instagram: formData.instagram || '',
        twitter: formData.twitter || ''
      }
    };

    this.data.socialProjects.push(newProject);
    this.updateAppData();
    return newProject;
  }

  // NOVO: Registrar Campanha (vinculada a ONG ou Projeto Social)
  registerCampaign(formData) {
    if (!this.data.campaigns) {
      this.data.campaigns = [];
    }

    const newCampaign = {
      id: Math.max(...this.data.campaigns.map(c => c.id), 0) + 1,
      name: formData.name,
      entityId: parseInt(formData.entityId),
      entityType: formData.entityType, // 'ONG' ou 'Projeto Social'
      description: formData.description,
      status: 'Ativo',
      budget: parseFloat(formData.budget),
      spent: 0,
      beneficiaries: parseInt(formData.beneficiaries),
      startDate: formData.startDate,
      endDate: formData.endDate
    };

    this.data.campaigns.push(newCampaign);
    
    // Adicionar campanha à entidade
    if (formData.entityType === 'ONG') {
      const ong = this.data.ongs.find(o => o.id === parseInt(formData.entityId));
      if (ong) {
        if (!ong.campaigns) ong.campaigns = [];
        ong.campaigns.push(newCampaign.id);
      }
    } else if (formData.entityType === 'Projeto Social') {
      const project = this.data.socialProjects?.find(p => p.id === parseInt(formData.entityId));
      if (project) {
        if (!project.campaigns) project.campaigns = [];
        project.campaigns.push(newCampaign.id);
      }
    }

    this.updateAppData();
    return newCampaign;
  }

  // NOVO: Editar Campanha
  updateCampaign(campaignId, updatedData) {
    const index = this.data.campaigns.findIndex(c => c.id === campaignId);
    if (index === -1) throw new Error('Campanha não encontrada');
    
    this.data.campaigns[index] = { ...this.data.campaigns[index], ...updatedData };
    this.updateAppData();
    return this.data.campaigns[index];
  }

  // NOVO: Excluir Campanha
  deleteCampaign(campaignId) {
    const campaign = this.data.campaigns.find(c => c.id === campaignId);
    if (!campaign) throw new Error('Campanha não encontrada');

    // Remover da entidade
    if (campaign.entityType === 'ONG') {
      const ong = this.data.ongs.find(o => o.id === campaign.entityId);
      if (ong && ong.campaigns) {
        ong.campaigns = ong.campaigns.filter(id => id !== campaignId);
      }
    } else if (campaign.entityType === 'Projeto Social') {
      const project = this.data.socialProjects?.find(p => p.id === campaign.entityId);
      if (project && project.campaigns) {
        project.campaigns = project.campaigns.filter(id => id !== campaignId);
      }
    }

    this.data.campaigns = this.data.campaigns.filter(c => c.id !== campaignId);
    this.updateAppData();
  }

  login(email, password) {
    // Procurar em doadores
    let user = this.data.donors.find(d => d.email === email && d.password === password);
    if (user) {
      this.currentUser = { ...user, userType: 'donor' };
      this.saveToLocalStorage('currentUser', this.currentUser);
      return this.currentUser;
    }

    // Procurar em ONGs
    user = this.data.ongs.find(o => o.email === email && o.password === password);
    if (user) {
      this.currentUser = { ...user, userType: 'ong' };
      this.saveToLocalStorage('currentUser', this.currentUser);
      return this.currentUser;
    }

    // NOVO: Procurar em Projetos Sociais
    user = this.data.socialProjects?.find(p => p.email === email && p.password === password);
    if (user) {
      this.currentUser = { ...user, userType: 'socialProject' };
      this.saveToLocalStorage('currentUser', this.currentUser);
      return this.currentUser;
    }

    throw new Error('Email ou senha inválidos');
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
  }

  isLoggedIn() {
    return this.currentUser !== null;
  }

  getCurrentUser() {
    return this.currentUser;
  }

  // CORRIGIDO: Verificar se usuário logado pode doar para entidade
  canDonate(entityId, entityType) {
    if (!this.isLoggedIn()) return true;
    
    const user = this.getCurrentUser();
    
    // Doadores sempre podem doar
    if (user.userType === 'donor') return true;
    
    // ONGs e Projetos Sociais NÃO podem doar para si mesmos
    if (user.userType === 'ong' && entityType === 'ONG' && user.id === entityId) {
      return false;
    }
    
    if (user.userType === 'socialProject' && entityType === 'Projeto Social' && user.id === entityId) {
      return false;
    }
    
    return true;
  }

  makeDonation(donorId, entityId, entityType, amount, message = '') {
    const donation = {
      id: Math.max(...this.data.donations.map(d => d.id), 0) + 1,
      donorId: donorId,
      entityId: entityId,
      entityType: entityType, // 'ONG' ou 'Projeto Social'
      amount: parseFloat(amount),
      date: new Date().toISOString().split('T')[0],
      message: message
    };

    this.data.donations.push(donation);

    // Atualizar totais do doador
    const donor = this.data.donors.find(d => d.id === donorId);
    if (donor) {
      donor.totalDonated += parseFloat(amount);
      donor.donations.push(donation.id);
    }

    // Atualizar totais da entidade
    if (entityType === 'ONG') {
      const ong = this.data.ongs.find(o => o.id === entityId);
      if (ong) {
        ong.totalDonations = (ong.totalDonations || 0) + parseFloat(amount);
      }
    } else if (entityType === 'Projeto Social') {
      const project = this.data.socialProjects?.find(p => p.id === entityId);
      if (project) {
        project.totalDonations = (project.totalDonations || 0) + parseFloat(amount);
      }
    }

    this.updateAppData();
    return donation;
  }

  async updateAppData() {
  // this.data contém o objeto completo que você quer salvar
  try {
    const resp = await fetch(`${API_BASE}/api/data`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(this.data)
});

    if (!resp.ok) {
      const error = await resp.json();
      throw new Error(error.error || "Erro ao salvar dados");
    }
    const j = await resp.json();
    return j;
  } catch (err) {
    console.error("Falha ao salvar no servidor:", err);
    // fallback opcional: salvar no localStorage caso queira resiliência:
    // localStorage.setItem('appData', JSON.stringify(this.data));
    throw err;
  }
}


  // CORRIGIDO: Obter todas as entidades (ONGs + Projetos Sociais)
  getAllEntities() {
    const entities = [...this.data.ongs];
    if (this.data.socialProjects) {
      entities.push(...this.data.socialProjects);
    }
    return entities;
  }

  getAllONGs() {
    return this.data.ongs || [];
  }

  getAllSocialProjects() {
    return this.data.socialProjects || [];
  }

  getONGById(id) {
    return this.data.ongs.find(o => o.id === parseInt(id));
  }

  getSocialProjectById(id) {
    return this.data.socialProjects?.find(p => p.id === parseInt(id));
  }

  getEntityById(id, type) {
    if (type === 'ONG') {
      return this.getONGById(id);
    } else if (type === 'Projeto Social') {
      return this.getSocialProjectById(id);
    }
    return null;
  }

  // CORRIGIDO: Campanhas ao invés de projetos
  getCampaignsByEntity(entityId, entityType) {
    if (!this.data.campaigns) return [];
    return this.data.campaigns.filter(c => 
      c.entityId === parseInt(entityId) && c.entityType === entityType
    );
  }

  getCampaignById(id) {
    return this.data.campaigns?.find(c => c.id === parseInt(id));
  }

  getDonationsByDonor(donorId) {
    return this.data.donations.filter(d => d.donorId === parseInt(donorId));
  }

  getDonationsByEntity(entityId, entityType) {
    return this.data.donations.filter(d => 
      d.entityId === parseInt(entityId) && d.entityType === entityType
    );
  }

  getDonorById(id) {
    return this.data.donors.find(d => d.id === parseInt(id));
  }

  getUserById(id) {
    return this.data.donors.find(d => d.id === parseInt(id));
  }

  addPasswordToONG(ongId, password) {
    const ong = this.data.ongs.find(o => o.id === parseInt(ongId));
    if (ong) {
      ong.password = password;
      this.updateAppData();
      return ong;
    }
    throw new Error('ONG não encontrada');
  }
}

// Instância global
const authManager = new AuthManager();