
import { ReportData } from '../types';

const API_URL = 'http://localhost:3001/api';

export interface ReportMeta {
    id: number;
    course_code: string;
    session: string;
    created_at: string;
    updated_at: string;
}

export const api = {
    // List all reports
    getReports: async (): Promise<ReportMeta[]> => {
        const res = await fetch(`${API_URL}/reports`);
        const json = await res.json();
        return json.data;
    },

    // Get specific report
    getReport: async (id: number): Promise<ReportData> => {
        const res = await fetch(`${API_URL}/reports/${id}`);
        const json = await res.json();
        return JSON.parse(json.data.data);
    },

    // Save report (create or update)
    saveReport: async (data: ReportData, id?: number): Promise<{ id: number }> => {
        const payload = {
            course_code: data.courseInfo.code,
            session: data.courseInfo.session,
            data: data
        };

        if (id) {
            await fetch(`${API_URL}/reports/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            return { id };
        } else {
            const res = await fetch(`${API_URL}/reports`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const json = await res.json();
            return { id: json.id };
        }
    },

    // Delete report
    deleteReport: async (id: number) => {
        await fetch(`${API_URL}/reports/${id}`, {
            method: 'DELETE'
        });
    }
};
