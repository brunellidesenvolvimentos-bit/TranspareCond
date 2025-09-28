// --- ETAPA DE CONFIGURAÇÃO E INICIALIZAÇÃO DO FIREBASE (CENTRAL) ---
const firebaseConfig = {
    apiKey: "AIzaSyDuX1kqVMqdFpYaiwW9nTPaipcxHEnXatw",
    authDomain: "transpare-a739c.firebaseapp.com",
    projectId: "transpare-a739c",
    storageBucket: "transpare-a739c.appspot.com",
    messagingSenderId: "851891133466",
    appId: "1:851891133466:web:2c5e0e359230288ddc45a3",
    measurementId: "G-VXCY8VB6ZE"
};

// Inicializa o Firebase (se ainda não foi inicializado)
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// --- BANCO DE DADOS DE SIMULAÇÃO (Substituir pelo Firebase depois) ---

// Objeto com dados detalhados dos setores
const SECTORS_DATA = [
    { name: 'Atendimento', icon: 'fa-headset', description: 'Suporte ao cliente, recepção e comunicação geral.' },
    { name: 'Cobrança', icon: 'fa-file-invoice-dollar', description: 'Controle de inadimplência e negociação de dívidas.' },
    { name: 'Comercial', icon: 'fa-handshake', description: 'Relacionamento com clientes e prospecção de novos negócios.' },
    { name: 'Contabilidade', icon: 'fa-calculator', description: 'Balanços, impostos e conformidade fiscal.' },
    { name: 'Expedição', icon: 'fa-truck-fast', description: 'Logística, envio e recebimento de materiais.' },
    { name: 'Financeiro', icon: 'fa-chart-pie', description: 'Contas a pagar/receber, fluxo de caixa e orçamentos.' },
    { name: 'RH', icon: 'fa-users', description: 'Recrutamento, gestão de pessoas e folha de pagamento.' }
];

// Lista de nomes de setores (para permissões)
const SECTORS = [...SECTORS_DATA.map(s => s.name), 'Cadastro de Condomínios'];

// Sub-setores para a página de Atendimento
const ATENDIMENTO_SUB_SECTORS = [
    { name: 'Serviços Ordinários', icon: 'fa-clipboard-check', description: 'Monitore serviços, acompanhe execuções e notifique clientes.' },
    { name: 'Gestão de Assembléias', icon: 'fa-gavel', description: 'Gerencie reuniões, edite atas e controle pautas e votações.' },
    { name: 'Supervisão Condominial', icon: 'fa-sync-alt', description: 'Faz supervisão de itens e sincroniza com a administradora.' }
];

// Dados para a página de Cadastro de Condomínios
const CONDOMINIOS_DATA = [
    {
        id: 1,
        condominio: 'Residencial Jardins',
        cnpj: '12.345.678/0001-99',
        sindico: 'Carlos Pereira',
        whatsapp: '5571999998888',
        email: 'jardins@condominio.com',
        inicioContrato: '2022-01-15',
        fimContrato: '2025-01-14',
        // Dados de Serviços Ordinários
        seguro: '2024-12-31', extintores: '2024-08-15', reservatorio: '2025-01-20', dedetizacao: '2024-07-30', succao: '2024-11-05', certificadoDigital: '2024-06-10',
        comments: [{ user: 'Admin', text: 'Certificado digital precisa de renovação urgente.', timestamp: '2024-06-11T10:00:00Z' }],
        notMonitored: {},
        assignedUsers: [1, 2] // Exemplo: Admin e Maria podem ver
    },
    {
        id: 2,
        condominio: 'Edifício Central Park',
        cnpj: '98.765.432/0001-11',
        sindico: 'Ana Souza',
        whatsapp: '5571988887777',
        email: 'centralpark@syndic.com',
        inicioContrato: '2023-03-01',
        fimContrato: '2026-02-28',
        // Dados de Serviços Ordinários
        seguro: '2025-03-01', extintores: '2024-10-22', reservatorio: '2025-04-10', dedetizacao: '2024-09-15', succao: '2025-02-28', certificadoDigital: '2025-05-20',
        comments: [],
        notMonitored: { succao: true },
        assignedUsers: [1, 3] // Exemplo: Admin e João podem ver
    }
];

// Dados para a página de Gestão de Assembléias
const ASSEMBLEIAS_DATA = [
    {
        id: 1,
        dataSolicitacao: '2024-07-01',
        condominio: 'Residencial Jardins',
        dataAssembleia: '2024-07-20',
        pautas: 'Eleição de síndico, Aprovação de contas',
        preposto: 'João dos Santos',
        atas: { confeccao: '2024-07-21', enviado: '2024-07-22', retorno: '2024-07-25', registrado: '2024-07-28', publicado: '2024-07-29' } // Finalizado
    },
    {
        id: 2,
        dataSolicitacao: '2024-07-10',
        condominio: 'Edifício Central Park',
        dataAssembleia: '2024-08-05',
        pautas: 'Obras na fachada',
        preposto: 'Maria da Silva',
        atas: { confeccao: '2024-08-06', enviado: '', retorno: '', registrado: '', publicado: '' } // Aguardando envio
    }
];

// Dados para a página de Controle de Balancetes
const BALANCETES_DATA = [
    {
        id: 1,
        condominioId: 1, // Residencial Jardins
        competencia: '2024-06', // Mês/Ano de referência
        chegadaDocumentacao: '2024-07-05',
        balanceteFechado: '2024-07-10',
        balancetePronto: '2024-07-12',
        enviado: '2024-07-15',
        comments: [{ user: 'Contador', text: 'Balancete finalizado e entregue à expedição.', timestamp: '2024-07-15T14:00:00Z' }]
    },
    {
        id: 2,
        condominioId: 2, // Edifício Central Park
        competencia: '2024-06',
        chegadaDocumentacao: '2024-07-08',
        balanceteFechado: '2024-07-15',
        balancetePronto: '',
        enviado: '',
        comments: [{ user: 'Contador', text: 'Aguardando finalização da encadernação.', timestamp: '2024-07-15T11:00:00Z' }]
    },
    {
        id: 3,
        condominioId: 1, // Residencial Jardins
        competencia: '2024-07',
        chegadaDocumentacao: '',
        balanceteFechado: '',
        balancetePronto: '',
        enviado: '',
        comments: []
    }
];

const mockDatabase = {
    users: [
        {
            id: 1,
            login: 'Admin',
            name: 'Administrador Master',
            password: 'Va6851451214403030Ag0st0!!',
            role: 'admin',
            sector: 'Administração',
            email: 'admin@transpare.com',
            whatsapp: '71999999999',
            isDeletable: false, // Admin principal não pode ser deletado
            permissions: SECTORS // Admin tem acesso a todos os setores
        },
        {
            id: 2,
            login: 'maria',
            name: 'Maria da Silva',
            password: '123',
            role: 'user',
            sector: 'Financeiro',
            email: 'maria@email.com',
            whatsapp: '71988888888',
            isDeletable: true,
            permissions: {
                'Financeiro': 'edit', // Acesso Total
                'Comercial': 'view'   // Apenas Visualização
            }
        },
        {
            id: 3,
            login: 'joao',
            name: 'João dos Santos',
            password: '456',
            role: 'user',
            sector: 'Atendimento',
            email: '',
            whatsapp: '',
            isDeletable: true,
            permissions: {
                'Atendimento': 'view',
                'Cobrança': 'view',
                'RH': 'edit'
            }
        }
    ],
    condominios: CONDOMINIOS_DATA, // Adiciona os condomínios ao banco de dados principal
    assembleias: ASSEMBLEIAS_DATA, // Adiciona os dados de assembléias
    balancetes: BALANCETES_DATA, // Adiciona os dados de balancetes
    previsoes: [] // Estrutura para as novas previsões orçamentárias
};

// --- LÓGICA DE PERSISTÊNCIA DE DADOS (SIMULADA) ---
if (!localStorage.getItem('appDatabase')) {
    localStorage.setItem('appDatabase', JSON.stringify(mockDatabase));
}