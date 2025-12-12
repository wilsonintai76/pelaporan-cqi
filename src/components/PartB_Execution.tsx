import React from 'react';
import type { CQIPreviousActivity } from '../types';
import { Plus, Trash2 } from 'lucide-react';

interface Props {
    data: CQIPreviousActivity[];
    onChange: (data: CQIPreviousActivity[]) => void;
}

export const PartB_Execution: React.FC<Props> = ({ data, onChange }) => {
    const addItem = () => {
        onChange([...data, { id: Date.now().toString(), action: '', impact: '', evidence: '' }]);
    };

    const removeItem = (index: number) => {
        onChange(data.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: keyof CQIPreviousActivity, value: string) => {
        const newData = [...data];
        newData[index] = { ...newData[index], [field]: value };
        onChange(newData);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6 border border-gray-200">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h2 className="text-xl font-bold text-blue-900">B. Laporan Pelaksanaan CQI Semester Semasa</h2>
                <button onClick={addItem} className="flex items-center text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200">
                    <Plus size={16} className="mr-1" /> Add Item
                </button>
            </div>

            {data.map((item, index) => (
                <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4 p-4 border rounded bg-gray-50 relative group">
                    <div className="md:col-span-4">
                        <label className="block text-xs font-semibold text-gray-600">Tindakan / Aktiviti</label>
                        <textarea rows={3} value={item.action} onChange={(e) => updateItem(index, 'action', e.target.value)} className="w-full border p-2 rounded text-sm" />
                    </div>
                    <div className="md:col-span-4">
                        <label className="block text-xs font-semibold text-gray-600">Impak</label>
                        <textarea rows={3} value={item.impact} onChange={(e) => updateItem(index, 'impact', e.target.value)} className="w-full border p-2 rounded text-sm" />
                    </div>
                    <div className="md:col-span-3">
                        <label className="block text-xs font-semibold text-gray-600">Dokumen / Bukti</label>
                        <textarea rows={3} value={item.evidence} onChange={(e) => updateItem(index, 'evidence', e.target.value)} className="w-full border p-2 rounded text-sm" />
                    </div>
                    <div className="md:col-span-1 flex items-center justify-center">
                        <button onClick={() => removeItem(index)} className="text-red-500 hover:text-red-700 p-2"><Trash2 size={18} /></button>
                    </div>
                </div>
            ))}
        </div>
    );
};
