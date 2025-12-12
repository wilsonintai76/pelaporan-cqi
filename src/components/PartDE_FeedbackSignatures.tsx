import React from 'react';
import type { ReportData } from '../types';

interface Props {
    data: ReportData;
    onChange: (data: Partial<ReportData>) => void;
}

export const PartDE_FeedbackSignatures: React.FC<Props> = ({ data, onChange }) => {

    const handleSignatureChange = (field: keyof typeof data.signatures, value: string) => {
        onChange({ signatures: { ...data.signatures, [field]: value } });
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6 border border-gray-200">
            <h2 className="text-xl font-bold mb-4 text-blue-900 border-b pb-2">D. Maklumbalas Kurikulum</h2>
            <div className="mb-6">
                <textarea
                    className="w-full border p-3 rounded"
                    rows={4}
                    placeholder="Masukkan maklumbalas..."
                    value={data.feedback}
                    onChange={(e) => onChange({ feedback: e.target.value })}
                />
            </div>

            <h2 className="text-xl font-bold mb-4 text-blue-900 border-b pb-2">E. Pengesahan</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Disediakan oleh</label>
                    <input type="text" value={data.signatures.preparedBy} onChange={(e) => handleSignatureChange('preparedBy', e.target.value)} className="w-full border p-2 rounded mt-1" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Disahkan oleh KK/KP/kJ</label>
                    <input type="text" value={data.signatures.verifiedBy} onChange={(e) => handleSignatureChange('verifiedBy', e.target.value)} className="w-full border p-2 rounded mt-1" />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Ulasan KK/KP/kJ</label>
                    <textarea
                        rows={3}
                        value={data.signatures.comments}
                        onChange={(e) => handleSignatureChange('comments', e.target.value)}
                        className="w-full border p-2 rounded mt-1"
                    />
                </div>
            </div>
        </div>
    );
};
