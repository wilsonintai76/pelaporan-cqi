export interface CourseInfo {
    code: string;
    name: string;
    session: string;
    coordinator: string;
    program: string;
    section: string; // e.g., DKM1A, DKM1B
    class: string;
}

export interface CLOStats {
    id: string; // CLO1, CLO2, etc.
    passPercent: number; // e.g., 91.2
    average: number; // e.g., 64.1
    reachStatus: 'CAPAI' | 'TIDAK CAPAI' | 'N/A'; // New field for h)
}

export interface SessionStats {
    sessionName: string; // e.g., "Sesi I : 2024/2025"
    totalStudents: number;
    passedAllCLO: number;
    passedAllCLOPercent: number;
    clos: CLOStats[];
    caFePassPercent: number; // i) % pelajar CA-FE < 30%
    caFePassCount: number;   // i) Bil. pelajar capai
    caFeTarget: number;      // i) Sasaran Petunjuk Prestasi
}

export interface ComparisonAnalysis {
    cloComparison: {
        cloId: string;
        status: 'MENINGKAT' | 'MENURUN' | 'N/A';
        changePercent: number; // e.g., -26.6
    }[];
    rootCauses: {
        id: string; // CLO1, CLO2, etc.
        description: string;
    }[];
    generalRootCause: string; // Tumpuan CQI
}

export interface CQIPreviousActivity {
    id: string;
    action: string;
    impact: string;
    evidence: string;
}

export interface CQIProposal {
    id: string;
    issue: string; // Punca
    proposal: string; // Cadangan
    targetSession: string; // e.g., I : 2025/2026
}

export interface Signatures {
    preparedBy: string;
    verifiedBy: string; // KK/KP/kJ
    comments: string;
}

export interface ReportData {
    courseInfo: CourseInfo;
    session1: SessionStats;
    session2: SessionStats;
    comparison: ComparisonAnalysis;
    previousActivities: CQIPreviousActivity[];
    futureProposals: CQIProposal[];
    partCAnalysis: string; // New: Pencapaian summary for Part C
    feedback: string;
    signatures: Signatures;
}

export const initialReportData: ReportData = {
    courseInfo: {
        code: '',
        name: '',
        session: 'II : 2024/2025',
        coordinator: '',
        program: '',
        section: '',
        class: ''
    },
    session1: {
        sessionName: 'Sesi I : 2024/2025',
        totalStudents: 0,
        passedAllCLO: 0,
        passedAllCLOPercent: 0,
        clos: [
            { id: 'CLO1', passPercent: 0, average: 0, reachStatus: 'N/A' },
            { id: 'CLO2', passPercent: 0, average: 0, reachStatus: 'N/A' },
            { id: 'CLO3', passPercent: 0, average: 0, reachStatus: 'N/A' },
        ],
        caFePassPercent: 0,
        caFePassCount: 0,
        caFeTarget: 25
    },
    session2: {
        sessionName: 'Sesi II : 2024/2025',
        totalStudents: 0,
        passedAllCLO: 0,
        passedAllCLOPercent: 0,
        clos: [
            { id: 'CLO1', passPercent: 0, average: 0, reachStatus: 'N/A' },
            { id: 'CLO2', passPercent: 0, average: 0, reachStatus: 'N/A' },
            { id: 'CLO3', passPercent: 0, average: 0, reachStatus: 'N/A' },
        ],
        caFePassPercent: 0,
        caFePassCount: 0,
        caFeTarget: 25
    },
    comparison: {
        cloComparison: [
            { cloId: 'Semua CLO', status: 'N/A', changePercent: 0 },
            { cloId: 'CLO1', status: 'N/A', changePercent: 0 },
            { cloId: 'CLO2', status: 'N/A', changePercent: 0 },
            { cloId: 'CLO3', status: 'N/A', changePercent: 0 },
        ],
        rootCauses: [
            { id: 'CLO1', description: '' },
            { id: 'CLO2', description: '' },
            { id: 'CLO3', description: '' },
        ],
        generalRootCause: ''
    },
    previousActivities: [
        { id: '1', action: '', impact: '', evidence: '' }
    ],
    futureProposals: [
        { id: '1', issue: '', proposal: '', targetSession: '' }
    ],
    partCAnalysis: '', // Default empty
    feedback: '',
    signatures: {
        preparedBy: '',
        verifiedBy: '',
        comments: ''
    }
};
