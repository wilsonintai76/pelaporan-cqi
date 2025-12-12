import React from 'react';
import type { SessionStats, ComparisonAnalysis, CLOStats, ReportData } from '../types';

interface Props {
    session1: SessionStats;
    session2: SessionStats;
    comparison: ComparisonAnalysis;
    onUpdate: (data: Partial<ReportData>) => void;
}

export const PartA_Analysis: React.FC<Props> = ({ session1, session2, comparison, onUpdate }) => {

    // Auto-calculate comparison when sessions change
    React.useEffect(() => {
        const newCloComparison = [];

        // 1. Semua CLO
        const diffAll = session2.passedAllCLOPercent - session1.passedAllCLOPercent;
        newCloComparison.push({
            cloId: 'Semua CLO',
            status: diffAll > 0 ? 'MENINGKAT' : (diffAll < 0 ? 'MENURUN' : (session1.passedAllCLOPercent === 0 && session2.passedAllCLOPercent === 0 ? 'N/A' : 'KEKAL')),
            changePercent: Number(diffAll.toFixed(1))
        });

        // 2. Individual CLOs
        session2.clos.forEach((clo2, idx) => {
            const clo1 = session1.clos[idx] || { passPercent: 0 };
            const diff = clo2.passPercent - clo1.passPercent;
            newCloComparison.push({
                cloId: clo2.id,
                status: diff > 0 ? 'MENINGKAT' : (diff < 0 ? 'MENURUN' : (clo1.passPercent === 0 && clo2.passPercent === 0 ? 'N/A' : 'KEKAL')),
                changePercent: Number(diff.toFixed(1))
            });
        });

        // Only update if changed to avoid infinite loop
        // Simplify check: just JSON stringify comparison part
        const currentComp = comparison.cloComparison;
        const isDifferent = JSON.stringify(currentComp) !== JSON.stringify(newCloComparison);

        if (isDifferent) {
            onUpdate({
                comparison: {
                    ...comparison,
                    cloComparison: newCloComparison as any
                }
            });
        }
    }, [session1, session2, comparison.rootCauses, comparison.generalRootCause]); // Dependencies

    const handleSessionChange = (sessionKey: 'session1' | 'session2', field: keyof SessionStats, value: any) => {
        onUpdate({ [sessionKey]: { ... (sessionKey === 'session1' ? session1 : session2), [field]: value } });
    };

    const handleCLOChange = (sessionKey: 'session1' | 'session2', index: number, field: keyof CLOStats, value: any) => {
        const session = sessionKey === 'session1' ? session1 : session2;
        const newClos = [...session.clos];
        newClos[index] = { ...newClos[index], [field]: value };
        onUpdate({ [sessionKey]: { ...session, clos: newClos } });
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6 border border-gray-200">
            <h2 className="text-xl font-bold mb-4 text-blue-900 border-b pb-2">A. Laporan Analisis Pencapaian CORR</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Session 1 */}
                <div className="border p-4 rounded bg-gray-50">
                    <h3 className="font-bold mb-2">Sesi I (Previous)</h3>
                    <input
                        type="text"
                        value={session1.sessionName}
                        onChange={(e) => handleSessionChange('session1', 'sessionName', e.target.value)}
                        className="mb-2 w-full border p-1 rounded"
                        placeholder="Session Name"
                    />
                    <div className="space-y-2">
                        <div>
                            <label className="text-xs">Bil. Pelajar</label>
                            <input type="number" value={session1.totalStudents} onChange={(e) => handleSessionChange('session1', 'totalStudents', Number(e.target.value))} className="w-full border p-1" />
                        </div>
                        <div>
                            <label className="text-xs">Bil. Lulus Semua CLO</label>
                            <input type="number" value={session1.passedAllCLO} onChange={(e) => handleSessionChange('session1', 'passedAllCLO', Number(e.target.value))} className="w-full border p-1" />
                        </div>
                        <div>
                            <label className="text-xs">% Lulus Semua CLO</label>
                            <input type="number" value={session1.passedAllCLOPercent} onChange={(e) => handleSessionChange('session1', 'passedAllCLOPercent', Number(e.target.value))} className="w-full border p-1" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <h4 className="font-semibold text-sm mb-2">Achievement by CLO</h4>
                        <div className="grid grid-cols-4 gap-2 mb-1">
                            <div></div>
                            <div className="text-xs font-semibold text-gray-500 text-center">% &gt;50%</div>
                            <div className="text-xs font-semibold text-gray-500 text-center">Average</div>
                            <div className="text-xs font-semibold text-gray-500 text-center">Status</div>
                        </div>
                        {session1.clos.map((clo, idx) => (
                            <div key={clo.id} className="grid grid-cols-4 gap-2 mt-1 items-center">
                                <span className="text-sm font-medium">{clo.id}</span>
                                <input
                                    type="number"
                                    placeholder="0"
                                    value={clo.passPercent}
                                    onChange={(e) => handleCLOChange('session1', idx, 'passPercent', Number(e.target.value))}
                                    className="border p-1 text-sm w-full text-center rounded"
                                />
                                <input
                                    type="number"
                                    placeholder="0"
                                    value={clo.average}
                                    onChange={(e) => handleCLOChange('session1', idx, 'average', Number(e.target.value))}
                                    className="border p-1 text-sm w-full text-center rounded"
                                />
                                <select
                                    value={clo.reachStatus}
                                    onChange={(e) => handleCLOChange('session1', idx, 'reachStatus', e.target.value)}
                                    className="border p-1 text-xs w-full rounded"
                                >
                                    <option value="N/A">N/A</option>
                                    <option value="CAPAI">CAPAI</option>
                                    <option value="TIDAK CAPAI">TIDAK CAPAI</option>
                                </select>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 space-y-2 border-t pt-2">
                        <h4 className="font-semibold text-sm">CA-FE Stats</h4>
                        <div>
                            <label className="text-xs">Target (Sasaran)</label>
                            <input type="number" value={session1.caFeTarget} onChange={(e) => handleSessionChange('session1', 'caFeTarget', Number(e.target.value))} className="w-full border p-1" />
                        </div>
                        <div>
                            <label className="text-xs">% CA-FE {'<'} 30%</label>
                            <input type="number" value={session1.caFePassPercent} onChange={(e) => handleSessionChange('session1', 'caFePassPercent', Number(e.target.value))} className="w-full border p-1" />
                        </div>
                        <div>
                            <label className="text-xs">Bil. Pelajar Capai</label>
                            <input type="number" value={session1.caFePassCount} onChange={(e) => handleSessionChange('session1', 'caFePassCount', Number(e.target.value))} className="w-full border p-1" />
                        </div>
                    </div>
                </div>

                {/* Session 2 */}
                <div className="border p-4 rounded bg-gray-50">
                    <h3 className="font-bold mb-2">Sesi II (Current)</h3>
                    <input
                        type="text"
                        value={session2.sessionName}
                        onChange={(e) => handleSessionChange('session2', 'sessionName', e.target.value)}
                        className="mb-2 w-full border p-1 rounded"
                        placeholder="Session Name"
                    />
                    <div className="space-y-2">
                        <div>
                            <label className="text-xs">Bil. Pelajar</label>
                            <input type="number" value={session2.totalStudents} onChange={(e) => handleSessionChange('session2', 'totalStudents', Number(e.target.value))} className="w-full border p-1" />
                        </div>
                        <div>
                            <label className="text-xs">Bil. Lulus Semua CLO</label>
                            <input type="number" value={session2.passedAllCLO} onChange={(e) => handleSessionChange('session2', 'passedAllCLO', Number(e.target.value))} className="w-full border p-1" />
                        </div>
                        <div>
                            <label className="text-xs">% Lulus Semua CLO</label>
                            <input type="number" value={session2.passedAllCLOPercent} onChange={(e) => handleSessionChange('session2', 'passedAllCLOPercent', Number(e.target.value))} className="w-full border p-1" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <h4 className="font-semibold text-sm mb-2">Achievement by CLO</h4>
                        <div className="grid grid-cols-4 gap-2 mb-1">
                            <div></div>
                            <div className="text-xs font-semibold text-gray-500 text-center">% &gt;50%</div>
                            <div className="text-xs font-semibold text-gray-500 text-center">Average</div>
                            <div className="text-xs font-semibold text-gray-500 text-center">Status</div>
                        </div>
                        {session2.clos.map((clo, idx) => (
                            <div key={clo.id} className="grid grid-cols-4 gap-2 mt-1 items-center">
                                <span className="text-sm font-medium">{clo.id}</span>
                                <input
                                    type="number"
                                    placeholder="0"
                                    value={clo.passPercent}
                                    onChange={(e) => handleCLOChange('session2', idx, 'passPercent', Number(e.target.value))}
                                    className="border p-1 text-sm w-full text-center rounded"
                                />
                                <input
                                    type="number"
                                    placeholder="0"
                                    value={clo.average}
                                    onChange={(e) => handleCLOChange('session2', idx, 'average', Number(e.target.value))}
                                    className="border p-1 text-sm w-full text-center rounded"
                                />
                                <select
                                    value={clo.reachStatus}
                                    onChange={(e) => handleCLOChange('session2', idx, 'reachStatus', e.target.value)}
                                    className="border p-1 text-xs w-full rounded"
                                >
                                    <option value="N/A">N/A</option>
                                    <option value="CAPAI">CAPAI</option>
                                    <option value="TIDAK CAPAI">TIDAK CAPAI</option>
                                </select>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 space-y-2 border-t pt-2">
                        <h4 className="font-semibold text-sm">CA-FE Stats</h4>
                        <div>
                            <label className="text-xs">Target (Sasaran)</label>
                            <input type="number" value={session2.caFeTarget} onChange={(e) => handleSessionChange('session2', 'caFeTarget', Number(e.target.value))} className="w-full border p-1" />
                        </div>
                        <div>
                            <label className="text-xs">% CA-FE {'<'} 30%</label>
                            <input type="number" value={session2.caFePassPercent} onChange={(e) => handleSessionChange('session2', 'caFePassPercent', Number(e.target.value))} className="w-full border p-1" />
                        </div>
                        <div>
                            <label className="text-xs">Bil. Pelajar Capai</label>
                            <input type="number" value={session2.caFePassCount} onChange={(e) => handleSessionChange('session2', 'caFePassCount', Number(e.target.value))} className="w-full border p-1" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Comparison Analysis */}
            <div className="mt-6 border-t pt-4">
                <h3 className="font-bold mb-2">Analisis Perbandingan</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead>
                            <tr className="bg-gray-100">
                                <th className="p-2 text-left">CLO</th>
                                <th className="p-2 text-left">Status</th>
                                <th className="p-2 text-left">% Perubahan</th>
                            </tr>
                        </thead>
                        <tbody>
                            {comparison.cloComparison.map((item, idx) => (
                                <tr key={idx} className="border-b">
                                    <td className="p-2">{item.cloId}</td>
                                    <td className="p-2">
                                        <div className={`px-2 py-1 rounded text-center text-xs font-bold ${item.status === 'MENINGKAT' ? 'bg-green-100 text-green-800' :
                                            item.status === 'MENURUN' ? 'bg-red-100 text-red-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                            {item.status}
                                        </div>
                                    </td>
                                    <td className="p-2">
                                        <span className={`font-mono ${item.changePercent > 0 ? 'text-green-600' : item.changePercent < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                                            {item.changePercent > 0 ? '+' : ''}{item.changePercent}%
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Root Causes */}
            <div className="mt-6 border-t pt-4">
                <h3 className="font-bold mb-2">Analysis & Root Causes</h3>
                {comparison.rootCauses.map((rc, idx) => (
                    <div key={rc.id} className="mb-2">
                        <label className="block text-sm font-medium">{rc.id} Description / Root Cause</label>
                        <textarea
                            className="w-full border p-2 rounded"
                            rows={2}
                            value={rc.description}
                            onChange={(e) => {
                                const newRC = [...comparison.rootCauses];
                                newRC[idx].description = e.target.value;
                                onUpdate({ comparison: { ...comparison, rootCauses: newRC } });
                            }}
                        />
                    </div>
                ))}
            </div>

        </div>
    );
};
