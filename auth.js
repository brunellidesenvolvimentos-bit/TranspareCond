// --- SERVIÇOS DO FIREBASE (Inicializado em database.js) ---
const auth = firebase.auth(); // Serviço de Autenticação
const firestore = firebase.firestore(); // Banco de dados Firestore

// --- LÓGICA DE PERSISTÊNCIA DE DADOS (SIMULADA) ---
// Verifica se já existe um banco de dados no armazenamento local do navegador.
// Se não existir, usa o banco de dados padrão do arquivo e o salva localmente.
// Isso garante que as alterações (criar/editar/deletar) persistam entre as sessões.
if (!localStorage.getItem('appDatabase')) {
    localStorage.setItem('appDatabase', JSON.stringify(mockDatabase));
}
const db = JSON.parse(localStorage.getItem('appDatabase'));

document.addEventListener('DOMContentLoaded', () => {
    // Mapeamento de páginas para seus respectivos setores
    const pageToSectorMap = {
        'atendimento.html': 'Atendimento',
        'adm-so.html': 'Atendimento',
        'adm-assembleias.html': 'Atendimento',
        'adm-sup.html': 'Atendimento',
        'cadastro-condominios.html': 'Cadastro de Condomínios'
        // 'contas-a-pagar.html': 'Financeiro',
    };

    const user = JSON.parse(localStorage.getItem('loggedInUser')); // O usuário logado
    const currentPage = window.location.pathname.split('/').pop();

    // 1. GUARDA DE AUTENTICAÇÃO: Protege todas as páginas internas
    if (!user) {
        window.location.href = 'index.html';
        return;
    }

    // Redireciona se um usuário comum tentar acessar a página de admin
    if (user.role !== 'admin' && currentPage === 'admin.html') {
        window.location.href = 'setores.html';
        return;
    }

    // NOVA GUARDA DE SETOR: Protege as páginas internas de cada setor
    // --- PERMISSÕES TEMPORARIAMENTE DESABILITADAS ---
    // O código abaixo foi comentado para dar acesso total a todos os usuários.
    // Ele será reativado na fase final do projeto.

    // 2. RENDERIZAÇÃO DO CABEÇALHO
    const userNameEl = document.getElementById('userName');
    if (userNameEl) {
        userNameEl.textContent = user.name;
        if (user.role === 'admin') {
            userNameEl.classList.add('admin-nameplate');
        }
    }

    const logoutButton = document.getElementById('logoutButton');
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.removeItem('loggedInUser');
            window.location.href = 'index.html';
        });
    }

    // Ativa o link da sidebar correspondente à página atual
    const sidebarLinks = document.querySelectorAll('.sidebar-nav .nav-link');
    sidebarLinks.forEach(link => {
        const linkPage = link.getAttribute('href').split('/').pop();
        if (linkPage === currentPage) {
            link.classList.add('active');
        }
    });

    // 3. LÓGICA ESPECÍFICA DA PÁGINA
    // Executa o código correspondente à página atual

    // PÁGINA DE SETORES
    if (currentPage === 'setores.html') {
        const sectorGrid = document.getElementById('sectorGrid');
        if (sectorGrid) {
            SECTORS_DATA.forEach(sector => {
                const card = document.createElement('div');
                card.classList.add('sector-card');                
                
                if (sector.name === 'Atendimento' || sector.name === 'Contabilidade') {
                    card.classList.add('enabled'); // Habilita o card
                    card.innerHTML = `
                        <div class="sector-icon-wrapper">
                            <i class="fa-solid ${sector.icon}"></i>
                        </div>
                        <div class="card-content">
                            <h3>${sector.name}</h3>
                            <p>${sector.description}</p>
                        </div>
                        <div class="card-footer">
                            <span class="access-level edit">Acesso Total</span>
                            <span class="card-action-indicator"><i class="fa-solid fa-arrow-right"></i></span>
                        </div>
                    `;
                    card.onclick = () => {
                        if (sector.name === 'Atendimento') {
                            window.location.href = 'atendimento.html';
                        } else if (sector.name === 'Contabilidade') {
                            window.location.href = 'contabilidade.html';
                        }
                    };
                } else {
                    card.classList.add('disabled'); // Desabilita os outros cards
                    card.innerHTML = `
                        <div class="sector-icon-wrapper">
                            <i class="fa-solid fa-gears"></i>
                        </div>
                        <div class="card-content">
                            <h3>${sector.name}</h3>
                            <p>Esta funcionalidade está sendo preparada para você.</p>
                        </div>
                        <div class="card-footer">
                            <span class="access-level">Em Produção</span>
                        </div>
                    `;
                }
                sectorGrid.appendChild(card);
            });
        }
    }

    // PÁGINA DE ATENDIMENTO
    if (currentPage === 'atendimento.html') {
        const atendimentoGrid = document.getElementById('atendimentoGrid');
        if (atendimentoGrid) {
            // Temporariamente, todos têm acesso total
            const permissionLevel = 'edit';

            ATENDIMENTO_SUB_SECTORS.forEach(subSector => {
                const card = document.createElement('div');
                card.classList.add('sector-card', 'enabled'); // Sempre habilitado se o usuário está na página

                card.innerHTML = `
                    <div class="sector-icon-wrapper">
                        <i class="fa-solid ${subSector.icon}"></i>
                    </div>
                    <div class="card-content">
                        <h3>${subSector.name}</h3>
                        <p>${subSector.description}</p>
                    </div>
                    <div class="card-footer">
                        <span class="access-level ${permissionLevel}">
                            ${permissionLevel === 'edit' ? 'Acesso Total' : 'Visualização'}
                        </span>
                        <span class="card-action-indicator"><i class="fa-solid fa-arrow-right"></i></span>
                    </div>
                `;

                card.onclick = () => {
                    if (subSector.name === 'Serviços Ordinários') {
                        window.location.href = 'adm-so.html';
                    } else if (subSector.name === 'Gestão de Assembléias') { 
                        window.location.href = 'adm-assembleias.html';
                    } else if (subSector.name === 'Supervisão Condominial') {
                        window.location.href = 'adm-sup.html';
                    } else {
                        alert(`Acessando a funcionalidade: ${subSector.name}`);
                    }
                };
                atendimentoGrid.appendChild(card);
            });
        }
    }

    // PÁGINA DE CONTABILIDADE
    if (currentPage === 'contabilidade.html') {
        const contabilidadeGrid = document.getElementById('contabilidadeGrid');
        if (contabilidadeGrid) {
            const contabilidadeSubSectors = [
                {
                    name: 'Controle dos Balancetes',
                    icon: 'fa-file-invoice-dollar',
                    description: 'Acompanhe o status de confecção, envio e aprovação dos balancetes mensais de cada condomínio.',
                    href: 'cont-cb.html'
                },
                {
                    name: 'Previsão Orçamentária',
                    icon: 'fa-chart-line',
                    description: 'Elabore e acompanhe a previsão orçamentária anual para cada condomínio.',
                    href: 'cont.previ.html'
                }
            ];

            contabilidadeSubSectors.forEach(subSector => {
                const card = document.createElement('div');
                card.classList.add('sector-card', 'enabled');

                card.innerHTML = `
                    <div class="sector-icon-wrapper">
                        <i class="fa-solid ${subSector.icon}"></i>
                    </div>
                    <div class="card-content">
                        <h3>${subSector.name}</h3>
                        <p>${subSector.description}</p>
                    </div>
                    <div class="card-footer">
                        <span class="access-level edit">Acesso Total</span>
                        <span class="card-action-indicator"><i class="fa-solid fa-arrow-right"></i></span>
                    </div>
                `;
                card.onclick = () => { window.location.href = subSector.href; };
                contabilidadeGrid.appendChild(card);
            });
        }
    }

    // PÁGINA DE SERVIÇOS ORDINÁRIOS
    if (currentPage === 'adm-so.html') {
        const tableBody = document.getElementById('so-table-body');        
        let allCondos = db.condominios || [];
        let soData = allCondos; // Temporariamente, todos veem tudo
        let searchTerm = '';
        let activeFilter = null;

        const saveData = () => {
            db.condominios = soData;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const parseDate = (dateStr) => {
            if (!dateStr || !/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return null;
            const [day, month, year] = dateStr.split('/');
            return `${year}-${month}-${day}`;
        };
        
        const getServiceStatus = (item, service) => {
            if (item.notMonitored && item.notMonitored[service]) return 'not-monitored';
            const dateString = item[service];
            if (!dateString) return 'no-date';
            const today = new Date();
            const dueDate = new Date(dateString);
            today.setHours(0, 0, 0, 0);
            dueDate.setDate(dueDate.getDate() + 1);

            const diffTime = dueDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays < 0) return 'overdue';
            if (diffDays <= 30) return 'due-soon';
            return 'ok';
        };

        const renderTable = () => {
            soData = allCondos; // Garante que todos os dados sejam sempre exibidos
            if (!tableBody) return;
            tableBody.innerHTML = '';
            let counters = { overdue: 0, 'due-soon': 0, ok: 0, 'no-date': 0 };
            const notifications = [];

            const searchedData = soData.filter(item => 
                item.condominio.toLowerCase().includes(searchTerm.toLowerCase())
            );

            searchedData.forEach(item => {
                const row = document.createElement('tr');
                row.dataset.id = item.id;
                let rowHtml = `<td class="condo-name-cell">${item.condominio}</td>`;
                let rowHasStatus = { overdue: false, 'due-soon': false, 'no-date': false, ok: true };
                
                ['seguro', 'extintores', 'reservatorio', 'dedetizacao', 'succao', 'certificadoDigital'].forEach(service => {
                    const status = getServiceStatus(item, service);
                    const formattedDate = item[service] ? new Date(item[service]).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '';
                    rowHtml += `<td class="${status}"><input type="text" class="date-input" placeholder="DD/MM/AAAA" data-service="${service}" value="${formattedDate}"></td>`;
                    
                    if (status !== 'not-monitored') {
                        counters[status]++;
                    }

                    if (status === 'overdue' || status === 'due-soon') {
                        notifications.push({ condo: item.condominio, service, status: 'Vencido', date: formattedDate });
                        rowHasStatus[status] = true;
                        rowHasStatus.ok = false;
                    }
                    if (status === 'no-date') {
                        rowHasStatus['no-date'] = true;
                        rowHasStatus.ok = false;
                    }
                });

                rowHtml += `
                    <td class="actions">
                        <button class="whatsapp-btn" title="Notificar via WhatsApp"><i class="fa-brands fa-whatsapp"></i></button>
                        <button class="email-btn" title="Notificar via E-mail"><i class="fa-solid fa-envelope"></i></button>
                        <button class="manage-monitor-btn" title="Gerenciar Serviços"><i class="fa-solid fa-sliders"></i></button>
                        <button class="comment-btn" title="Comentários"><i class="fa-solid fa-comments"></i></button>
                    </td>`;
                
                row.innerHTML = rowHtml;

                // Aplica filtro
                if (activeFilter) {
                    if (activeFilter === 'ok' && !rowHasStatus.ok) {
                        row.classList.add('hidden');
                    } else if (activeFilter !== 'ok' && !rowHasStatus[activeFilter]) {
                        row.classList.add('hidden');
                    }
                }

                tableBody.appendChild(row);
            });

            // Atualiza o dashboard
            document.getElementById('all-count').textContent = Object.values(counters).reduce((a, b) => a + b, 0);
            document.getElementById('overdue-count').textContent = counters.overdue;
            document.getElementById('due-soon-count').textContent = counters['due-soon'];
            document.getElementById('ok-count').textContent = counters.ok;
            document.getElementById('no-date-count').textContent = counters['no-date'];

            // Atualiza notificações
            const notificationBadge = document.getElementById('notification-badge');
            const notificationList = document.getElementById('notification-list');
            notificationBadge.textContent = notifications.length;
            notificationList.innerHTML = notifications.length > 0
                ? notifications.map(n => `<div class="notification-item ${n.status === 'Vencido' ? 'overdue' : 'due-soon'}"><div class="item-main"><b>${n.condo}</b>: ${n.service} ${n.status.toLowerCase()}.</div><div class="item-sub">Vencimento: ${n.date}</div></div>`).join('')
                : '<div class="notification-item">Nenhuma notificação.</div>';
        };

        tableBody.addEventListener('change', (e) => {
            if (e.target.matches('input')) {
                const row = e.target.closest('tr');
                const id = row.dataset.id;
                const item = soData.find(d => d.id == id);

                if (item && e.target.matches('.date-input')) {
                    const service = e.target.dataset.service;
                    const parsed = parseDate(e.target.value);
                    item[service] = parsed;
                }
                saveData();
                renderTable();
            }
        });

        tableBody.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;

            const row = button.closest('tr');
            const id = row.dataset.id;
            const item = soData.find(d => d.id == id);
            if (!item) return;

            if (button.classList.contains('whatsapp-btn')) {
                let userPhone = item.whatsapp;

                if (!userPhone || userPhone.trim() === '') {
                    alert(`O condomínio "${item.condominio}" não possui um número de WhatsApp cadastrado. Por favor, adicione o número na tela de "Cadastro de Condomínios".`);
                    return;
                }

                let message = `*Assunto: Notificação de Vencimentos - Condomínio ${item.condominio}* 🏢\n\n`;
                message += `Prezados,\n\nEm conformidade com as nossas responsabilidades de gestão, segue um resumo atualizado sobre o status dos serviços ordinários do seu condomínio:\n\n`;

                let hasIssues = false;
                ['seguro', 'extintores', 'reservatorio', 'dedetizacao', 'succao', 'certificadoDigital'].forEach(service => {
                    const status = getServiceStatus(item, service);
                    const formattedDate = item[service] ? new Date(item[service]).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'N/D';
                    const serviceName = service.charAt(0).toUpperCase() + service.slice(1).replace('Digital', ' Digital');

                    if (status === 'overdue') {
                        message += `🔴 *${serviceName}:* Vencido em ${formattedDate}\n`;
                        hasIssues = true;
                    } else if (status === 'due-soon') {
                        message += `🟡 *${serviceName}:* Próximo do vencimento em ${formattedDate}\n`;
                        hasIssues = true;
                    }
                });

                if (!hasIssues) {
                    message += `✅ Ótima notícia! Todos os serviços monitorados estão em dia.\n\n`;
                }

                message += `\n*Nota Legal:* Lembramos que a manutenção preventiva e a regularidade destes serviços são de responsabilidade do síndico, conforme o Art. 1.348 do Código Civil, para garantir a segurança e o bem-estar de todos os condôminos.\n\n`;
                message += `Atenciosamente,\n\n*${user.name}*\n_Transpare Gestão Condominial_`;

                const whatsappUrl = `https://web.whatsapp.com/send?phone=${userPhone}&text=${encodeURIComponent(message)}`;
                window.open(whatsappUrl, '_blank');
            }

            if (button.classList.contains('comment-btn')) {
                openCommentModal(id);
            }

            if (button.classList.contains('manage-monitor-btn')) {
                openMonitorModal(id);
            }
        });

        document.getElementById('bell-icon').addEventListener('click', () => {
            document.getElementById('notification-dropdown').classList.toggle('show');
        });

        // Fecha o dropdown de notificações se clicar fora
        window.addEventListener('click', (e) => {
            const bell = document.querySelector('.notification-bell');
            if (bell && !bell.contains(e.target)) {
                document.getElementById('notification-dropdown').classList.remove('show');
            }
        });

        const commentModal = document.getElementById('comment-modal');
        const commentForm = document.getElementById('comment-form');
        let currentCondoId = null;

        const openCommentModal = (id) => {
            currentCondoId = id;
            const item = soData.find(d => d.id == id);
            document.getElementById('comment-condo-name').textContent = item.condominio;
            const commentList = document.getElementById('comment-list');
            commentList.innerHTML = item.comments.map(c => `
                <div class="comment-item">
                    <p>${c.text}</p>
                    <span>Por <b>${c.user}</b> em ${new Date(c.timestamp).toLocaleString('pt-BR')}</span>
                </div>
            `).join('');
            commentModal.classList.add('show');
        };
        document.getElementById('close-comment-modal').addEventListener('click', () => commentModal.classList.remove('show'));
        commentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = document.getElementById('comment-text').value;
            const item = soData.find(d => d.id == currentCondoId);
            item.comments.push({ user: user.name, text, timestamp: new Date().toISOString() });
            saveData();
            openCommentModal(currentCondoId);
            e.target.reset();
        });

        const monitorModal = document.getElementById('monitor-modal');
        let currentMonitorCondoId = null;

        const openMonitorModal = (id) => {
            currentMonitorCondoId = id;
            const item = soData.find(d => d.id == id);
            document.getElementById('monitor-condo-name').textContent = item.condominio;
            const monitorList = document.getElementById('monitor-list');
            monitorList.innerHTML = ['seguro', 'extintores', 'reservatorio', 'dedetizacao', 'succao', 'certificadoDigital'].map(service => `
                <label class="monitor-item">
                    <input type="checkbox" data-service="${service}" ${item.notMonitored[service] ? '' : 'checked'}>
                    <span>${service.charAt(0).toUpperCase() + service.slice(1).replace('Digital', ' Digital')}</span>
                </label>
            `).join('');
            monitorModal.classList.add('show');
        };

        document.getElementById('close-monitor-modal').addEventListener('click', () => monitorModal.classList.remove('show'));
        document.getElementById('save-monitor-btn').addEventListener('click', () => {
            const item = soData.find(d => d.id == currentMonitorCondoId);
            document.querySelectorAll('#monitor-list input[type="checkbox"]').forEach(checkbox => {
                const service = checkbox.dataset.service;
                if (!checkbox.checked) {
                    item.notMonitored[service] = true;
                } else {
                    delete item.notMonitored[service];
                }
            });
            saveData();
            renderTable();
            monitorModal.classList.remove('show');
        });

        document.querySelectorAll('.stat-card').forEach(card => {
            card.addEventListener('click', () => {
                const filter = card.dataset.filter;
                if (card.classList.contains('active')) {
                    card.classList.remove('active');
                    activeFilter = null;
                } else {
                    document.querySelectorAll('.stat-card').forEach(c => c.classList.remove('active'));
                    card.classList.add('active');
                    activeFilter = filter;
                }
                renderTable();
            });
        });

        document.getElementById('search-input').addEventListener('input', (e) => {
            searchTerm = e.target.value;
            renderTable();
        });
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                commentModal.classList.remove('show');
                monitorModal.classList.remove('show');
            }
        });

        // Função base para gerar cabeçalho e rodapé, para ser reutilizada
        const createPdfHeaderFooter = (doc, user, logoBase64) => {
            const addHeaderAndFooter = () => {
                const colors = { // Cores específicas para o header/footer
                    primary: '#00b894',
                    dark: '#2d3436',
                    lightText: '#ffffff',
                    headerBg: '#f8f9fa'
                };

                const pageCount = doc.internal.getNumberOfPages();
                const pageWidth = doc.internal.pageSize.width;
                const pageHeight = doc.internal.pageSize.height;

                    for (let i = 1; i <= pageCount; i++) {
                        doc.setPage(i);

                        // Fundo do cabeçalho
                        doc.setFillColor(colors.headerBg);
                        doc.rect(0, 0, pageWidth, 30, 'F');

                        // Logo
                        if (logoBase64 && !logoBase64.includes('...')) {
                            doc.addImage(logoBase64, 'PNG', 15, 8, 40, 15);
                        }

                        // Título
                        doc.setFont('helvetica', 'bold');
                        doc.setFontSize(18);
                        doc.setTextColor(colors.primary);
                        doc.text('TRANSPARE Gestão Condominial', pageWidth / 2, 15, { align: 'center' });

                        // Fundo do rodapé
                        doc.setFillColor(colors.dark);
                        doc.rect(0, pageHeight - 15, pageWidth, 15, 'F');

                        // Rodapé
                        doc.setFontSize(10);
                        doc.setTextColor(colors.lightText);
                        doc.text('Transpare Gestão Condominial', 15, pageHeight - 6);
                        doc.text(`Página ${i} de ${pageCount}`, pageWidth - 15, pageHeight - 6, { align: 'right' });
                    }
            };
            return addHeaderAndFooter;
        };

        // --- LÓGICA PARA GERAR RELATÓRIO DE VENCIDOS ---
        const generateOverdueReport = () => {
            try {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF({ orientation: 'portrait' }); // Retrato é melhor para esta lista
                const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...'; // Substitua '...' pelo seu código Base64
                const addHeaderAndFooter = createPdfHeaderFooter(doc, user, logoBase64);

                const colors = { primary: '#00b894', dark: '#2d3436', lightText: '#ffffff', overdue: '#e74c3c' };
                const pageWidth = doc.internal.pageSize.width;

                // Título específico do relatório
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(12);
                doc.setTextColor(colors.dark);
                doc.text('Relatório de Serviços Vencidos', pageWidth / 2, 22, { align: 'center' });

                // --- COLETA DE DADOS VENCIDOS ---
                const head = [['Serviço Vencido', 'Condomínio', 'Data de Vencimento']];
                const body = [];
                const serviceNameMap = {
                    'seguro': 'Seguro', 'extintores': 'Extintores', 'reservatorio': 'Reservatório',
                    'dedetizacao': 'Dedetização', 'succao': 'Sucção', 'certificadoDigital': 'Cert. Digital'
                };

                soData.forEach(item => {
                    Object.keys(serviceNameMap).forEach(serviceKey => {
                        const status = getServiceStatus(item, serviceKey);
                        if (status === 'overdue') {
                            body.push([
                                serviceNameMap[serviceKey],
                                item.condominio,
                                new Date(item[serviceKey]).toLocaleDateString('pt-BR', {timeZone: 'UTC'})
                            ]);
                        }
                    });
                });

                if (body.length === 0) {
                    doc.setFontSize(12);
                    doc.setTextColor(colors.dark);
                    doc.text('Ótima notícia! Nenhum serviço vencido encontrado.', pageWidth / 2, 45, { align: 'center' });
                } else {
                    doc.autoTable({
                        head: head,
                        body: body,
                        startY: 35,
                        theme: 'grid',
                        headStyles: { fillColor: colors.overdue, textColor: colors.lightText, fontStyle: 'bold' },
                        styles: { cellPadding: 3, fontSize: 10, valign: 'middle', halign: 'center' },
                        columnStyles: { 1: { halign: 'left' } }
                    });
                }

                addHeaderAndFooter();

                // Adiciona informações de emissão
                doc.setPage(1);
                doc.setFontSize(8);
                doc.setTextColor(colors.dark);
                doc.text(`Emitido por: ${user.name}`, doc.internal.pageSize.width - 15, 15, { align: 'right' });
                doc.text(`Data: ${new Date().toLocaleString('pt-BR')}`, doc.internal.pageSize.width - 15, 20, { align: 'right' });

                doc.save('relatorio_servicos_vencidos.pdf');

            } catch (error) {
                console.error("Erro ao gerar PDF de vencidos:", error);
                alert("Ocorreu um erro ao gerar o relatório de vencidos.");
            }
        };

        // --- LÓGICA PARA GERAR RELATÓRIO COMPLETO ---
        const generateFullReport = () => {
            try {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF({ orientation: 'landscape' });
                const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...'; // Substitua '...' pelo seu código Base64
                const addHeaderAndFooter = createPdfHeaderFooter(doc, user, logoBase64);

                const colors = { primary: '#00b894', dark: '#2d3436', lightText: '#ffffff' };
                const pageWidth = doc.internal.pageSize.width;

                // Título específico do relatório
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(12);
                doc.setTextColor(colors.dark);
                doc.text('Relatório de Monitoramento de Serviços', pageWidth / 2, 22, { align: 'center' });

                // --- SUMÁRIO COM INDICADORES ---
                // --- SUMÁRIO COM INDICADORES ---
                const stats = [
                    { label: 'Serviços Vencidos:', value: document.getElementById('overdue-count').textContent },
                    { label: 'Serviços a Vencer (30 dias):', value: document.getElementById('due-soon-count').textContent },
                    { label: 'Serviços em Dia:', value: document.getElementById('ok-count').textContent },
                    { label: 'Serviços Sem Data:', value: document.getElementById('no-date-count').textContent }
                ];

                let startX = 15;
                let startY = 40;

                doc.setTextColor(colors.dark);
                doc.setFontSize(12);
                doc.setFont('helvetica', 'bold');
                doc.text('Sumário Executivo', startX, startY - 5);
                
                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                stats.forEach((stat, index) => {
                    doc.text(`- ${stat.label}`, startX + 5, startY + (index * 7));
                    doc.setFont('helvetica', 'bold');
                    doc.text(stat.value, startX + 60, startY + (index * 7));
                    doc.setFont('helvetica', 'normal');
                });
                
                let finalY = startY + (stats.length * 7) + 5;

                // --- TABELA DE DADOS ---
                const head = [['Condomínio', 'Seguro', 'Extintores', 'Reservatório', 'Dedetização', 'Sucção', 'Cert. Digital']];
                const body = soData.map(item => {
                    let row = { condominio: item.condominio };
                    head[0].slice(1).forEach(serviceName => {
                        const serviceKey = serviceName.charAt(0).toLowerCase() + serviceName.slice(1).replace(' ', '').replace('Cert.D', 'certificadoD');
                        const serviceKeyFixed = serviceKey === 'certificadoDigital' ? serviceKey : serviceKey.replace('D', 'd');
                        
                        const text = item.notMonitored[serviceKeyFixed] ? 'N/M' : (item[serviceKeyFixed] ? new Date(item[serviceKeyFixed]).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '-');
                        row[serviceKeyFixed] = text;
                    });
                    return Object.values(row);
                });

                doc.autoTable({
                    head: head,
                    body: body,
                    startY: finalY,
                    theme: 'grid', // Usar 'grid' para ter um fundo branco uniforme e bordas
                    headStyles: { fillColor: colors.primary, textColor: colors.lightText, fontStyle: 'bold' },
                    styles: { cellPadding: 3, fontSize: 9, halign: 'center', valign: 'middle' },
                    columnStyles: { 0: { halign: 'left' } } // Alinha o nome do condomínio à esquerda
                });

                // Adiciona cabeçalho e rodapé a todas as páginas
                addHeaderAndFooter();

                // Adiciona informações de emissão no cabeçalho da primeira página
                doc.setPage(1);
                doc.setFontSize(8);
                doc.setTextColor(colors.dark);
                doc.text(`Emitido por: ${user.name}`, doc.internal.pageSize.width - 15, 15, { align: 'right' });
                doc.text(`Data: ${new Date().toLocaleString('pt-BR')}`, doc.internal.pageSize.width - 15, 20, { align: 'right' });
                
                doc.save('relatorio_servicos_ordinarios.pdf');
            } catch (error) {
                console.error("Erro ao gerar PDF:", error);
                alert("Ocorreu um erro ao gerar o relatório em PDF. Verifique o console para mais detalhes.");
            }
        };

        // --- CONTROLE DO DROPDOWN DE RELATÓRIOS ---
        const reportDropdownBtn = document.getElementById('report-dropdown-btn');
        const reportOptions = document.getElementById('report-options');
        const fullReportBtn = document.getElementById('generate-full-report-btn');
        const overdueReportBtn = document.getElementById('generate-overdue-report-btn');

        reportDropdownBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Impede que o clique feche o menu imediatamente
            reportOptions.classList.toggle('show');
        });

        fullReportBtn.addEventListener('click', generateFullReport);
        overdueReportBtn.addEventListener('click', generateOverdueReport);

        window.addEventListener('click', () => {
            if (reportOptions.classList.contains('show')) {
                reportOptions.classList.remove('show');
            }
        });

        renderTable();
    }

    // PÁGINA DE CADASTRO DE CONDOMÍNIOS
    if (currentPage === 'cadastro-condominios.html') {
        let condominiosData = db.condominios || CONDOMINIOS_DATA;
        const tableBody = document.getElementById('condo-table-body');
        const modal = document.getElementById('condo-modal');
        const form = document.getElementById('condo-form');
        const modalTitle = document.getElementById('condo-modal-title');
        const assignedUsersContainer = document.getElementById('assigned-users-container');
        // Temporariamente, todos podem editar
        const canEdit = true;

        const saveData = () => {
            db.condominios = condominiosData;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const renderTable = () => {
            tableBody.innerHTML = '';
            condominiosData.forEach(condo => {
                const row = document.createElement('tr');
                row.dataset.id = condo.id;
                row.innerHTML = `
                    <td class="condo-name-cell">${condo.condominio}</td>
                    <td>${condo.cnpj || '-'}</td>
                    <td>${condo.sindico || '-'}</td>
                    <td>${condo.whatsapp || '-'}</td>
                    <td>${condo.email || '-'}</td>
                    <td>${condo.inicioContrato ? new Date(condo.inicioContrato).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '-'}</td>
                    <td>${condo.fimContrato ? new Date(condo.fimContrato).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '-'}</td>
                    <td class="actions">
                        ${canEdit ? `
                            <button class="edit-btn" title="Editar"><i class="fa-solid fa-pencil"></i></button>
                            <button class="delete-btn" title="Deletar"><i class="fa-solid fa-trash-can"></i></button>
                        ` : '<span class="no-permission">Sem permissão</span>'}
                    </td>
                `;
                tableBody.appendChild(row);
            });
        };

        const openModal = (condo = null) => {
            form.reset();
            if (condo) {
                modalTitle.textContent = 'Editar Condomínio';
                document.getElementById('condo-id').value = condo.id;
                document.getElementById('condo-nome').value = condo.condominio;
                document.getElementById('condo-cnpj').value = condo.cnpj;
                document.getElementById('condo-sindico').value = condo.sindico;
                document.getElementById('condo-telefone').value = condo.whatsapp;
                document.getElementById('condo-email').value = condo.email;
                document.getElementById('condo-inicio-contrato').value = condo.inicioContrato;
                document.getElementById('condo-fim-contrato').value = condo.fimContrato;
            } else {
                modalTitle.textContent = 'Adicionar Novo Condomínio';
                document.getElementById('condo-id').value = '';
            }

            // Popula os usuários para designação
            assignedUsersContainer.innerHTML = '';
            db.users.forEach(u => {
                const isChecked = condo && condo.assignedUsers && condo.assignedUsers.includes(u.id);
                const sectorLabel = u.sector ? `(${u.sector})` : '';
                assignedUsersContainer.innerHTML += `
                    <label class="permission-item" style="flex-direction: row; align-items: center; gap: 10px;"><input type="checkbox" class="assigned-user-checkbox" value="${u.id}" ${isChecked ? 'checked' : ''}> ${u.name} <span class="user-sector-label">${sectorLabel}</span></label>
                `;
            });

            modal.classList.add('show');
        };

        const closeModal = () => modal.classList.remove('show');

        const addCondoBtn = document.getElementById('add-condo-btn');
        if (addCondoBtn && !canEdit) {
            addCondoBtn.disabled = true;
        }
        addCondoBtn.addEventListener('click', () => openModal());
        document.getElementById('close-condo-modal').addEventListener('click', closeModal);

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('condo-id').value;

            // Coleta os IDs dos usuários selecionados
            const assignedUserIds = [];
            document.querySelectorAll('.assigned-user-checkbox:checked').forEach(checkbox => {
                assignedUserIds.push(parseInt(checkbox.value));
            });

            // Validação da regra de negócio: não permitir dois usuários do mesmo setor
            const assignedSectors = assignedUserIds.map(id => db.users.find(u => u.id === id)?.sector).filter(Boolean);
            const uniqueSectors = new Set(assignedSectors);

            if (assignedSectors.length !== uniqueSectors.size) {
                // Encontra o setor duplicado para a mensagem de erro
                const duplicateSector = assignedSectors.find((sector, index) => assignedSectors.indexOf(sector) !== index);
                alert(`Erro: Não é permitido designar dois ou mais usuários do mesmo setor ("${duplicateSector}") para um único condomínio. Por favor, revise a seleção.`);
                return;
            }

            const condoData = {
                condominio: document.getElementById('condo-nome').value,
                cnpj: document.getElementById('condo-cnpj').value,
                sindico: document.getElementById('condo-sindico').value,
                whatsapp: document.getElementById('condo-telefone').value,
                email: document.getElementById('condo-email').value,
                inicioContrato: document.getElementById('condo-inicio-contrato').value,
                fimContrato: document.getElementById('condo-fim-contrato').value,
                assignedUsers: assignedUserIds
            };

            if (id) { // Editando
                const index = condominiosData.findIndex(c => c.id == id);
                condominiosData[index] = { ...condominiosData[index], ...condoData };
            } else { // Criando
                condoData.id = Date.now();
                // Adiciona a estrutura necessária para a página de Serviços Ordinários
                condoData.seguro = ''; condoData.extintores = ''; condoData.reservatorio = ''; condoData.dedetizacao = ''; condoData.succao = ''; condoData.certificadoDigital = '';
                condoData.comments = [];
                condoData.notMonitored = {};
                condominiosData.push(condoData);
            }
            saveData();
            renderTable();
            closeModal();
        });

        tableBody.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;

            const id = button.closest('tr').dataset.id;

            if (button.classList.contains('edit-btn')) {
                const condo = condominiosData.find(c => c.id == id);
                openModal(condo);
            }

            if (button.classList.contains('delete-btn')) {
                if (confirm('Tem certeza que deseja deletar este condomínio?')) {
                    condominiosData = condominiosData.filter(c => c.id != id);
                    saveData();
                    renderTable();
                }
            }
        });

        // Exportar para PDF
        document.getElementById('export-pdf-btn').addEventListener('click', () => {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({ orientation: 'landscape' });
            // 2. COLE O MESMO CÓDIGO DA LOGO AQUI
            const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...'; // Substitua '...' pelo seu código Base64

            doc.autoTable({
                html: '#condo-table',
                startY: 20,
                headStyles: { fillColor: [0, 184, 148] },
                didDrawPage: (data) => {
                    // Adiciona a logo
                    if (logoBase64 && !logoBase64.includes('...')) {
                        doc.addImage(logoBase64, 'PNG', data.settings.margin.left, 8, 40, 15);
                    }
                    // Título
                    doc.setFontSize(18);
                    doc.text('Relatório de Condomínios Cadastrados', data.settings.margin.left, 15);
                }
            });
            doc.save('relatorio_condominios.pdf');
        });

        // Exportar para Excel
        document.getElementById('export-excel-btn').addEventListener('click', () => {
            const ws = XLSX.utils.json_to_sheet(condominiosData.map(c => ({
                'Condomínio': c.condominio,
                'CNPJ': c.cnpj,
                'Síndico(a)': c.sindico,
                'Telefone': c.telefone,
                'E-mail': c.email,
                'Início Contrato': c.inicioContrato,
                'Fim Contrato': c.fimContrato
            })));
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Condomínios');
            XLSX.writeFile(wb, 'relatorio_condominios.xlsx');
        });

        renderTable();
    }

    // PÁGINA DE ADMIN
    if (currentPage === 'admin.html') {
        const userForm = document.getElementById('userForm');
        const userTableBody = document.getElementById('userTableBody');
        const permissionsContainer = document.getElementById('permissionsContainer');
        const userIdField = document.getElementById('userId');
        const userSectorSelect = document.getElementById('userSectorInput');
        const clearFormButton = document.getElementById('clearFormButton');
        const userFormContainer = document.getElementById('userFormContainer');
        const newUserButton = document.getElementById('newUserButton');

        // Preenche as checkboxes de permissão
        SECTORS.forEach(sector => {
            permissionsContainer.innerHTML += `
                <div class="permission-item">
                    <span>${sector}</span>
                    <div class="permission-options">
                        <label><input type="radio" name="perm_${sector}" value="none" checked> Nenhum</label>
                        <label><input type="radio" name="perm_${sector}" value="view"> Ver</label>
                        <label><input type="radio" name="perm_${sector}" value="edit"> Editar</label>
                    </div>
                </div>
            `;
        });

        // Preenche o select de setores do usuário
        userSectorSelect.innerHTML = '<option value="">Selecione um setor...</option>';
        SECTORS_DATA.forEach(sector => {
            // Não inclui 'Cadastro de Condomínios' como um setor de usuário
            if (sector.name !== 'Cadastro de Condomínios') {
                userSectorSelect.innerHTML += `<option value="${sector.name}">${sector.name}</option>`;
            }
        });

        const renderUserTable = () => {
            userTableBody.innerHTML = '';
            db.users.forEach(u => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${u.name}</td>
                    <td>${u.login}</td>
                    <td>${u.role === 'admin' ? 'Administrador' : 'Usuário'}</td>
                    <td>${u.sector || '-'}</td>
                    <td class="actions">
                        ${u.isDeletable ? `
                            <button class="edit-btn" data-id="${u.id}" title="Editar"><i class="fa-solid fa-pencil"></i></button>
                            <button class="delete-btn" data-id="${u.id}" title="Deletar"><i class="fa-solid fa-trash-can"></i></button>
                        ` : ''}
                    </td>
                `;
                userTableBody.appendChild(tr);
            });
        };
        
        const clearForm = () => {
            userForm.reset();
            userIdField.value = '';
            userFormContainer.classList.remove('expanded');
        };

        // Evento para salvar (criar ou editar) usuário
        userForm.addEventListener('submit', (e) => {
             e.preventDefault();
             const id = userIdField.value;
             const loginName = document.getElementById('userLoginInput').value; // O nome de usuário para o perfil
             const email = document.getElementById('userEmailInput').value; // O e-mail real para autenticação
             const password = document.getElementById('userPasswordInput').value; // A senha
 
             const selectedPermissions = {};
             SECTORS.forEach(sector => {
                 const level = document.querySelector(`input[name="perm_${sector}"]:checked`).value;
                 if (level !== 'none') {
                     selectedPermissions[sector] = level;
                 }
             });
 
             // Dados do perfil que serão salvos no Firestore
             const userProfileData = {
                 name: document.getElementById('userNameInput').value,
                 login: loginName, // O nome de usuário para login
                 role: document.getElementById('userRoleInput').value,
                 email: email, // O e-mail de contato/autenticação
                 sector: userSectorSelect.value,
                 whatsapp: document.getElementById('userWhatsappInput').value,
                 permissions: selectedPermissions,
                 isDeletable: true
             };
 
             if (id) { // Editando (Lógica de edição será ajustada no futuro)
                 // Por enquanto, a edição no Firebase é mais complexa. Vamos focar na criação.
                 alert('A função de editar usuário com Firebase será implementada em breve.');
                 // Exemplo de como seria a atualização no Firestore:
                 // firestore.collection('users').doc(id).update(userProfileData)
                 //     .then(() => {
                 //         alert('Usuário atualizado com sucesso no Firestore!');
                 //         // Atualizar localmente para renderizar
                 //     });
 
             } else { // Criando um novo usuário
                 auth.createUserWithEmailAndPassword(email, password)
                     .then(userCredential => {
                         const firebaseUser = userCredential.user;
                         // Agora, salva os dados do perfil no Firestore, usando o UID do usuário como ID do documento
                         return firestore.collection('users').doc(firebaseUser.uid).set(userProfileData);
                     })
                     .then(() => {
                         alert('Usuário criado com sucesso no Firebase!');
                         // Aqui, no futuro, vamos recarregar a tabela a partir do Firestore
                         clearForm();
                         // Temporariamente, adicionamos ao DB local para visualização imediata
                         userProfileData.id = Date.now();
                         db.users.push(userProfileData);
                         renderUserTable();
                     })
                     .catch(error => {
                         console.error("Erro ao criar usuário:", error);
                         alert(`Erro ao criar usuário: ${error.message}`);
                     });
             }
 
            /* LÓGICA ANTIGA (LOCALSTORAGE) - COMENTADA
            if (id) { 
                const userIndex = db.users.findIndex(u => u.id == id);
                db.users[userIndex] = { ...db.users[userIndex], ...userData };
                alert('Usuário atualizado com sucesso!');
            } else { // Criando
                userData.id = Date.now(); // ID único simples
                db.users.push(userData);
                alert('Usuário criado com sucesso!');
            }

            localStorage.setItem('appDatabase', JSON.stringify(db)); // Salva as alterações
            renderUserTable();
            clearForm();
            */
        });

        // Eventos para os botões da tabela (editar/deletar)
        userTableBody.addEventListener('click', (e) => {
            const target = e.target.closest('button');
            if (!target) return;

            const id = target.dataset.id;

            if (target.classList.contains('edit-btn')) {
                const userToEdit = db.users.find(u => u.id == id);
                if (userToEdit) {
                    userIdField.value = userToEdit.id;
                    document.getElementById('userNameInput').value = userToEdit.name;
                    document.getElementById('userLoginInput').value = userToEdit.login;
                    document.getElementById('userPasswordInput').value = userToEdit.password;
                    document.getElementById('userRoleInput').value = userToEdit.role;
                    document.getElementById('userEmailInput').value = userToEdit.email;
                    userSectorSelect.value = userToEdit.sector || '';
                    document.getElementById('userWhatsappInput').value = userToEdit.whatsapp;

                    // Marca as permissões do usuário
                    SECTORS.forEach(sector => {
                        let permissionLevel = 'none';
                        if (userToEdit.role === 'admin') {
                            permissionLevel = 'edit';
                        } else if (userToEdit.permissions && userToEdit.permissions[sector]) {
                            permissionLevel = userToEdit.permissions[sector];
                        }
                        const radioToCheck = document.querySelector(`input[name="perm_${sector}"][value="${permissionLevel}"]`);
                        if(radioToCheck) {
                            radioToCheck.checked = true;
                        }
                    });
                    userFormContainer.classList.add('expanded'); // Garante que o formulário esteja visível
                    window.scrollTo(0, 0); // Rola para o topo para ver o formulário preenchido
                }
            }

            if (target.classList.contains('delete-btn')) {
                if (confirm('Tem certeza que deseja deletar este usuário?')) {
                    db.users = db.users.filter(u => u.id != id);
                    localStorage.setItem('appDatabase', JSON.stringify(db)); // Salva as alterações
                    renderUserTable();
                    alert('Usuário deletado.');
                }
            }
        });

        clearFormButton.addEventListener('click', clearForm);
        newUserButton.addEventListener('click', () => {
            clearForm();
            userForm.reset(); // Garante que está limpo
            userFormContainer.classList.toggle('expanded');
        });

        // Renderiza a tabela inicial
        renderUserTable();
    }

    // PÁGINA DE GESTÃO DE ASSEMBLÉIAS (adm-assembleias.html)
    if (currentPage === 'adm-assembleias.html') {
        let assembleiasData = db.assembleias || [];
        const tableBody = document.getElementById('assembly-table-body');
        const assemblyModal = document.getElementById('assembly-modal');
        const ataModal = document.getElementById('ata-modal');
        const assemblyForm = document.getElementById('assembly-form');
        let displayedDate = new Date(); // Controla o mês/ano exibido
        const ataForm = document.getElementById('ata-form');

        const saveData = () => {
            db.assembleias = assembleiasData;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const getAtaStatus = (atas) => {
            if (!atas.confeccao) return { text: 'Aguardando Confecção', class: 'status-pending' };
            if (!atas.enviado) return { text: 'Aguardando Envio', class: 'status-pending' };
            if (!atas.retorno) return { text: 'Aguardando Assinatura', class: 'status-circulating' };
            if (!atas.registrado) return { text: 'Aguardando Registro', class: 'status-circulating' };
            if (!atas.publicado) return { text: 'Aguardando Publicação', class: 'status-circulating' };
            return { text: 'Finalizada', class: 'status-done' };
        };

        const renderTable = () => {
            // Atualiza o título com o mês e ano correntes
            const monthYearTitle = document.getElementById('current-month-year');
            monthYearTitle.textContent = displayedDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());

            // Atualiza o valor do seletor de mês
            const monthPicker = document.getElementById('month-picker');
            const year = displayedDate.getFullYear();
            const month = (displayedDate.getMonth() + 1).toString().padStart(2, '0');
            monthPicker.value = `${year}-${month}`;

            tableBody.innerHTML = '';
            let statusCounts = { 'Aguardando Confecção': 0, 'Em Circulação': 0, 'Finalizada': 0 };

            // Filtra as assembléias para mostrar apenas as do mês e ano exibidos
            const filteredData = assembleiasData.filter(item => {
                const assemblyDate = new Date(item.dataAssembleia);
                // Adiciona 1 dia para corrigir problemas de fuso horário na comparação
                assemblyDate.setDate(assemblyDate.getDate() + 1); 
                return assemblyDate.getMonth() === displayedDate.getMonth() &&
                       assemblyDate.getFullYear() === displayedDate.getFullYear();
            });


            filteredData.forEach(item => {
                const status = getAtaStatus(item.atas);
                if (status.text === 'Aguardando Confecção') statusCounts['Aguardando Confecção']++;
                else if (status.class === 'status-circulating') statusCounts['Em Circulação']++;
                else if (status.text === 'Finalizada') statusCounts['Finalizada']++;

                const row = document.createElement('tr');
                row.dataset.id = item.id;
                row.innerHTML = `
                    <td>${new Date(item.dataSolicitacao).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                    <td class="condo-name-cell">${item.condominio}</td>
                    <td>${new Date(item.dataAssembleia).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                    <td>${item.pautas}</td>
                    <td>${item.preposto}</td>
                    <td><span class="status-badge ${status.class}">${status.text}</span></td>
                    <td class="actions">
                        <button class="manage-ata-btn" title="Gerenciar Ata"><i class="fa-solid fa-file-signature"></i></button>
                        <button class="finalize-btn" title="Finalizar Processo"><i class="fa-solid fa-circle-check"></i></button>
                        <button class="delete-btn" title="Deletar"><i class="fa-solid fa-trash-can"></i></button>
                    </td>
                `;
                tableBody.appendChild(row);
            });

            // Renderiza o dashboard
            const dashboard = document.getElementById('assembly-dashboard');
            dashboard.innerHTML = `
                <div class="stat-card" style="border-color: #e74c3c;"><div class="stat-icon"><i class="fa-solid fa-hourglass-start"></i></div><div class="stat-info"><span>${statusCounts['Aguardando Confecção']}</span><p>Aguardando Confecção</p></div></div>
                <div class="stat-card" style="border-color: #f1c40f;"><div class="stat-icon"><i class="fa-solid fa-people-arrows"></i></div><div class="stat-info"><span>${statusCounts['Em Circulação']}</span><p>Em Circulação</p></div></div>
                <div class="stat-card" style="border-color: #00b894;"><div class="stat-icon"><i class="fa-solid fa-check-double"></i></div><div class="stat-info"><span>${statusCounts['Finalizada']}</span><p>Finalizadas</p></div></div>
            `;
        };

        // --- Lógica para Modal de Assembléia ---
        const openAssemblyModal = () => {
            assemblyForm.reset();
            document.getElementById('assembly-id').value = '';
            assemblyModal.classList.add('show');
        };
        const closeAssemblyModal = () => assemblyModal.classList.remove('show');
        document.getElementById('add-assembly-btn').addEventListener('click', openAssemblyModal);
        document.getElementById('close-assembly-modal').addEventListener('click', closeAssemblyModal);

        assemblyForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newAssembly = {
                id: Date.now(),
                dataSolicitacao: document.getElementById('assembly-solicitacao').value,
                condominio: document.getElementById('assembly-condominio').value,
                dataAssembleia: document.getElementById('assembly-data').value,
                pautas: document.getElementById('assembly-pautas').value,
                preposto: document.getElementById('assembly-preposto').value,
                atas: { confeccao: '', enviado: '', retorno: '', registrado: '', publicado: '' }
            };
            assembleiasData.push(newAssembly);
            saveData();
            renderTable();
            closeAssemblyModal();
        });

        // --- Lógica para Modal de Atas ---
        const openAtaModal = (id) => {
            const item = assembleiasData.find(a => a.id == id);
            if (!item) return;
            ataForm.reset();
            document.getElementById('ata-assembly-id').value = id;
            document.getElementById('ata-condo-name').textContent = item.condominio;
            document.getElementById('ata-confeccao').value = item.atas.confeccao;
            document.getElementById('ata-enviado').value = item.atas.enviado;
            document.getElementById('ata-retorno').value = item.atas.retorno;
            document.getElementById('ata-registrado').value = item.atas.registrado;
            document.getElementById('ata-publicado').value = item.atas.publicado;
            ataModal.classList.add('show');
        };
        const closeAtaModal = () => ataModal.classList.remove('show');
        document.getElementById('close-ata-modal').addEventListener('click', closeAtaModal);

        ataForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('ata-assembly-id').value;
            const item = assembleiasData.find(a => a.id == id);
            if (item) {
                item.atas.confeccao = document.getElementById('ata-confeccao').value;
                item.atas.enviado = document.getElementById('ata-enviado').value;
                item.atas.retorno = document.getElementById('ata-retorno').value;
                item.atas.registrado = document.getElementById('ata-registrado').value;
                item.atas.publicado = document.getElementById('ata-publicado').value;
                saveData();
                renderTable();
                closeAtaModal();
            }
        });

        // --- Eventos da Tabela ---
        tableBody.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;

            const id = button.closest('tr').dataset.id;

            if (button.classList.contains('manage-ata-btn')) {
                openAtaModal(id);
            }

            if (button.classList.contains('finalize-btn')) {
                if (confirm('Tem certeza que deseja finalizar este processo de assembléia? Todas as etapas restantes da ata serão marcadas como concluídas com a data de hoje.')) {
                    const item = assembleiasData.find(a => a.id == id);
                    if (item) {
                        const today = new Date().toISOString().split('T')[0]; // Formato YYYY-MM-DD
                        item.atas.confeccao = item.atas.confeccao || today;
                        item.atas.enviado = item.atas.enviado || today;
                        item.atas.retorno = item.atas.retorno || today;
                        item.atas.registrado = item.atas.registrado || today;
                        item.atas.publicado = item.atas.publicado || today;
                        saveData();
                        renderTable();
                    }
                }
            }

            if (button.classList.contains('delete-btn')) {
                if (confirm('Tem certeza que deseja deletar esta solicitação de assembléia?')) {
                    assembleiasData = assembleiasData.filter(a => a.id != id);
                    saveData();
                    renderTable();
                }
            }
        });

        // --- Eventos do Navegador de Mês ---
        document.getElementById('prev-month-btn').addEventListener('click', () => {
            displayedDate.setMonth(displayedDate.getMonth() - 1);
            renderTable();
        });
        document.getElementById('next-month-btn').addEventListener('click', () => {
            displayedDate.setMonth(displayedDate.getMonth() + 1);
            renderTable();
        });
        document.getElementById('today-btn').addEventListener('click', () => {
            displayedDate = new Date();
            renderTable();
        });

        document.getElementById('month-picker').addEventListener('change', (e) => {
            const [year, month] = e.target.value.split('-');
            // O construtor de Date usa mês 0-11, então subtraímos 1
            displayedDate = new Date(year, month - 1, 1);
            renderTable();
        });


        renderTable();
    }

    if (currentPage === 'cont-cb.html') {
        let balancetesData = db.balancetes || [];
        const tableBody = document.getElementById('balancete-table-body');
        const commentModal = document.getElementById('comment-modal');
        const commentForm = document.getElementById('comment-form');
        let displayedDate = new Date(); // Controla o mês/ano de competência exibido
        let currentBalanceteId = null;

        const saveData = () => {
            db.balancetes = balancetesData;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const getBalanceteStatus = (item) => {
            if (item.enviado) return { text: 'Entregue à Expedição', class: 'status-done' };
            if (item.balancetePronto) return { text: 'Pronto para Envio', class: 'status-done' };
            if (item.balanceteFechado) return { text: 'Fechado para Encadernação', class: 'status-circulating' };
            if (item.chegadaDocumentacao) return { text: 'Em Confecção', class: 'status-circulating' };
            return { text: 'Pendente', class: 'status-pending' };
        };

        const getStatusClass = (statusText) => {
            switch (statusText) {
                case 'Entregue à Expedição':
                case 'Pronto para Envio': return 'status-done';
                case 'Fechado para Encadernação':
                case 'Em Confecção': return 'status-circulating';
                case 'Pendente':
                default: return 'status-pending';
            }
        };

        const renderTable = () => {
            // Atualiza o título com o mês e ano correntes
            // O título agora reflete o MÊS DE TRABALHO.
            const monthYearTitle = document.getElementById('current-month-year');
            monthYearTitle.textContent = displayedDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());

            // Atualiza o valor do seletor de mês para o MÊS DE TRABALHO.
            const monthPicker = document.getElementById('month-picker');
            const year = displayedDate.getFullYear();
            const month = (displayedDate.getMonth() + 1).toString().padStart(2, '0');
            monthPicker.value = `${year}-${month}`;

            // --- AJUSTE DE COMPETÊNCIA ---
            // A competência é sempre o mês anterior ao mês de trabalho exibido.
            const competenceDate = new Date(displayedDate);
            competenceDate.setMonth(competenceDate.getMonth() - 1);
            const competenceYear = competenceDate.getFullYear();
            const competenceMonth = (competenceDate.getMonth() + 1).toString().padStart(2, '0');
            const competenceStr = `${competenceYear}-${competenceMonth}`;

            // Atualiza o indicador de competência
            const competenceTitle = document.getElementById('competence-month-year');
            competenceTitle.textContent = competenceDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());


            // Garante que todos os condomínios tenham uma entrada para a competência atual
            db.condominios.forEach(condo => {
                const exists = balancetesData.some(b => b.condominioId === condo.id && b.competencia === competenceStr);
                if (!exists) {
                    balancetesData.push({
                        id: Date.now() + Math.random(),
                        condominioId: condo.id,
                        competencia: competenceStr,
                        chegadaDocumentacao: '', balanceteFechado: '', balancetePronto: '', enviado: '',
                        comments: []
                    });
                }
            });
            saveData();

            tableBody.innerHTML = '';

            // Filtra os balancetes para mostrar apenas os da competência (mês/ano) exibida
            const filteredData = balancetesData.filter(item => {
                return item.competencia === competenceStr;
            });

            filteredData.forEach(item => {
                const condo = db.condominios.find(c => c.id === item.condominioId);
                const status = getBalanceteStatus(item);
                const row = document.createElement('tr');
                row.dataset.id = item.id;

                const createDateCell = (dateValue, service) => {
                    const formattedDate = dateValue ? new Date(dateValue).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '';
                    return `<td><input type="text" class="date-input" placeholder="DD/MM/AAAA" data-service="${service}" value="${formattedDate}"></td>`;
                };

                row.innerHTML = `
                    <td class="condo-name-cell">${condo ? condo.condominio : 'Condomínio não encontrado'}</td>
                    ${createDateCell(item.chegadaDocumentacao, 'chegadaDocumentacao')}
                    ${createDateCell(item.balanceteFechado, 'balanceteFechado')}
                    ${createDateCell(item.balancetePronto, 'balancetePronto')}
                    ${createDateCell(item.enviado, 'enviado')}
                    <td><span class="status-badge ${status.class}">${status.text}</span></td>
                    <td class="actions">
                        <button class="comment-btn" title="Notas Explicativas"><i class="fa-solid fa-comments"></i></button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        };

        // --- Lógica para Modal de Comentários ---
        const openCommentModal = (id) => {
            currentBalanceteId = id;
            const item = balancetesData.find(b => b.id == id);
            if (!item) return;
            const condo = db.condominios.find(c => c.id === item.condominioId);

            document.getElementById('comment-condo-name').textContent = `${condo.condominio} (${new Date(item.competencia + '-02').toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })})`;
            const commentList = document.getElementById('comment-list');
            commentList.innerHTML = item.comments.map(c => `
                <div class="comment-item">
                    <p>${c.text}</p>
                    <span>Por <b>${c.user}</b> em ${new Date(c.timestamp).toLocaleString('pt-BR')}</span>
                </div>
            `).join('') || '<p>Nenhuma nota adicionada.</p>';
            commentModal.classList.add('show');
        };
        const closeCommentModal = () => commentModal.classList.remove('show');
        document.getElementById('close-comment-modal').addEventListener('click', closeCommentModal);

        commentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = document.getElementById('comment-text').value;
            const item = balancetesData.find(b => b.id == currentBalanceteId);
            if (item) {
                item.comments.push({ user: user.name, text, timestamp: new Date().toISOString() });
                saveData();
                openCommentModal(currentBalanceteId); // Reabre para mostrar o novo comentário
                e.target.reset();
            }
        });

        // --- Eventos da Tabela e Navegador ---
        tableBody.addEventListener('click', (e) => {
            const button = e.target.closest('button.comment-btn');
            if (button) {
                const id = button.closest('tr').dataset.id;
                openCommentModal(id);
            }
        });

        tableBody.addEventListener('change', (e) => {
            if (e.target.matches('.date-input')) {
                const id = e.target.closest('tr').dataset.id;
                const service = e.target.dataset.service;
                const item = balancetesData.find(b => b.id == id);
                if (item) {
                    const [day, month, year] = e.target.value.split('/');
                    item[service] = e.target.value ? `${year}-${month}-${day}` : '';
                    saveData();
                    renderTable();
                }
            }
        });

        document.getElementById('prev-month-btn').addEventListener('click', () => {
            displayedDate.setMonth(displayedDate.getMonth() - 1);
            renderTable();
        });
        document.getElementById('next-month-btn').addEventListener('click', () => {
            displayedDate.setMonth(displayedDate.getMonth() + 1);
            renderTable();
        });
        document.getElementById('today-btn').addEventListener('click', () => {
            displayedDate = new Date();
            renderTable();
        });
        document.getElementById('month-picker').addEventListener('change', (e) => {
            const [year, month] = e.target.value.split('-');
            displayedDate = new Date(year, month - 1, 1);
            renderTable();
        });

        renderTable();
    }

    // PÁGINA DE SUPERVISÃO CONDOMINIAL
    if (currentPage === 'adm-sup.html') {
        const condoGrid = document.getElementById('condo-list-grid');
        const searchInput = document.getElementById('search-condo-input');
        const noResultsMessage = document.getElementById('no-results-message');
        const allCondos = db.condominios || [];

        const renderCondoGrid = (filter = '') => {
            condoGrid.innerHTML = '';
            const filteredCondos = allCondos.filter(condo => 
                condo.condominio.toLowerCase().includes(filter.toLowerCase())
            );

            if (filteredCondos.length === 0) {
                noResultsMessage.style.display = 'block';
            } else {
                noResultsMessage.style.display = 'none';
            }

            filteredCondos.forEach(condo => {
                const card = document.createElement('div');
                card.classList.add('sector-card', 'enabled'); // Usando o mesmo estilo dos cards de setor
                card.innerHTML = `
                    <div class="sector-icon-wrapper">
                        <i class="fa-solid fa-building-user"></i>
                    </div>
                    <div class="card-content">
                        <h3>${condo.condominio}</h3>
                        <p>Síndico(a): ${condo.sindico || 'Não informado'}</p>
                    </div>
                    <div class="card-footer">
                        <span class="access-level view">Ver Detalhes</span>
                        <span class="card-action-indicator"><i class="fa-solid fa-arrow-right"></i></span>
                    </div>
                `;
                // Adiciona o evento de clique para redirecionar para a página de relatório
                card.onclick = () => {
                    window.location.href = `adm-sup-report.html?condoId=${condo.id}`;
                };

                condoGrid.appendChild(card);
            });
        };

        searchInput.addEventListener('input', (e) => renderCondoGrid(e.target.value));
        renderCondoGrid(); // Renderização inicial
    }
});