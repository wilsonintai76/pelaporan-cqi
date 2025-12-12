import React from 'react';
import type { CQIProposal } from '../types';
import { Plus, Trash2 } from 'lucide-react';

interface Props {
    data: CQIProposal[];
    analysis: string; // New prop
    onChangeAnalysis: (val: string) => void; // New handler
    onChange: (data: CQIProposal[]) => void;
}

export const PartC_Proposal: React.FC<Props> = ({ data, analysis, onChangeAnalysis, onChange }) => {
    const addItem = () => {
        onChange([...data, { id: Date.now().toString(), issue: '', proposal: '', targetSession: '' }]);
    };

    const removeItem = (index: number) => {
        onChange(data.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: keyof CQIProposal, value: string) => {
        const newData = [...data];
        newData[index] = { ...newData[index], [field]: value };
        onChange(newData);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6 border border-gray-200">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h2 className="text-xl font-bold text-blue-900">C. Cadangan CQI bagi Sesi Hadapan</h2>
                <button onClick={addItem} className="flex items-center text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200">
                    <Plus size={16} className="mr-1" /> Add Item
                </button>
            </div>

            <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">Pencapaian (Achievement Summary)</label>
                <textarea
                    rows={3}
                    value={analysis}
                    onChange={(e) => onChangeAnalysis(e.target.value)}
                    className="w-full border p-2 rounded text-sm bg-gray-50 focus:bg-white transition-colors"
                    placeholder="Contoh: Kesemua CLO1 dan CLO3 tidak mencapai objektif kualiti yang ditetapkan."
                />
            </div>

            {data.map((item, index) => (
                <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4 p-4 border rounded bg-gray-50 relative group">
                    <div className="md:col-span-12 mb-2">
                        <label className="block text-xs font-semibold text-gray-600">Target Session</label>
                        <input type="text" value={item.targetSession} onChange={(e) => updateItem(index, 'targetSession', e.target.value)} className="w-full md:w-1/3 border p-1 rounded text-sm" />
                    </div>
                    <div className="md:col-span-5">
                        <label className="block text-xs font-semibold text-gray-600">Punca (Issue)</label>
                        <textarea rows={3} value={item.issue} onChange={(e) => updateItem(index, 'issue', e.target.value)} className="w-full border p-2 rounded text-sm" />
                    </div>
                    <div className="md:col-span-6">
                        <label className="block text-xs font-semibold text-gray-600">Cadangan CQI</label>
                        <textarea rows={3} value={item.proposal} onChange={(e) => updateItem(index, 'proposal', e.target.value)} className="w-full border p-2 rounded text-sm" />
                    </div>
                    <div className="md:col-span-1 flex items-center justify-center">
                        <button onClick={() => removeItem(index)} className="text-red-500 hover:text-red-700 p-2"><Trash2 size={18} /></button>
                    </div>
                </div>
            ))}
        </div>
    );
};
