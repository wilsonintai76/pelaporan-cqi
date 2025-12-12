import { useState, useEffect } from 'react';
import { initialReportData } from './types';
import type { ReportData } from './types';
import { HeaderForm } from './components/HeaderForm';
import { PartA_Analysis } from './components/PartA_Analysis';
import { PartB_Execution } from './components/PartB_Execution';
import { PartC_Proposal } from './components/PartC_Proposal';
import { PartDE_FeedbackSignatures } from './components/PartDE_FeedbackSignatures';
import { generatePDF } from './utils/pdfGenerator';
import { FileText, Save, FolderOpen, Trash2 } from 'lucide-react';
import { api, ReportMeta } from './services/api';

function App() {
  const [data, setData] = useState<ReportData>(initialReportData);
  const [reportId, setReportId] = useState<number | undefined>(undefined);
  const [savedReports, setSavedReports] = useState<ReportMeta[]>([]);
  const [activeTab, setActiveTab] = useState('header');

  const updateData = (updates: Partial<ReportData>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const handleSave = async () => {
    try {
      const res = await api.saveReport(data, reportId);
      setReportId(res.id);
      alert('Report saved successfully!');
      loadReportsList(); // Refresh list
    } catch (err) {
      console.error(err);
      alert('Failed to save report');
    }
  };

  const loadReportsList = async () => {
    try {
      const list = await api.getReports();
      setSavedReports(list);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLoad = async (id: number) => {
    try {
      const report = await api.getReport(id);
      setData(report);
      setReportId(id);
      setActiveTab('header'); // Go to first tab
      alert('Report loaded!');
    } catch (err) {
      console.error(err);
      alert('Failed to load report');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this report?')) return;
    try {
      await api.deleteReport(id);
      loadReportsList();
    } catch (err) {
      console.error(err);
      alert('Failed to delete report');
    }
  };

  // Load list on mount
  useEffect(() => {
    loadReportsList();
  }, []);

  const tabs = [
    { id: 'header', label: 'Course Info' },
    { id: 'partA', label: 'Part A: Analysis' },
    { id: 'partB', label: 'Part B: Execution' },
    { id: 'partC', label: 'Part C: Proposal' },
    { id: 'partDE', label: 'Part D & E: Signatures' },
    { id: 'saved', label: 'Saved Reports' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-blue-900 tracking-tight">Pelaporan CQI Generator</h1>
            <p className="text-gray-600 mt-1">Jabatan Kejuruteraan Mekanikal - Politeknik Kuching Sarawak</p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={handleSave}
              className="bg-green-600 text-white px-4 py-2 rounded-lg shadow hover:bg-green-700 flex items-center transition-all"
            >
              <Save className="mr-2" size={18} /> Save
            </button>
            <button
              onClick={() => generatePDF(data)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 flex items-center transition-all"
            >
              <FileText className="mr-2" size={18} /> Generate PDF
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 overflow-x-auto bg-white p-1 rounded-lg shadow border border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${activeTab === tab.id
                  ? 'bg-blue-100 text-blue-700 shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="transition-all duration-300">
          {activeTab === 'saved' && (
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <FolderOpen className="mr-2" /> Saved Reports
              </h2>
              {savedReports.length === 0 ? (
                <p className="text-gray-500">No saved reports found.</p>
              ) : (
                <div className="grid gap-4">
                  {savedReports.map(report => (
                    <div key={report.id} className="border p-4 rounded flex justify-between items-center bg-gray-50 hover:bg-white transition-colors">
                      <div>
                        <h3 className="font-bold text-lg">{report.course_code} - {report.session}</h3>
                        <p className="text-sm text-gray-500">Last updated: {new Date(report.updated_at).toLocaleString()}</p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleLoad(report.id)}
                          className="bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 text-sm font-medium"
                        >
                          Load
                        </button>
                        <button
                          onClick={() => handleDelete(report.id)}
                          className="bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200 text-sm"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'header' && (
            <HeaderForm data={data.courseInfo} onChange={(val) => updateData({ courseInfo: val })} />
          )}

          {activeTab === 'partA' && (
            <PartA_Analysis
              session1={data.session1}
              session2={data.session2}
              comparison={data.comparison}
              onUpdate={updateData}
            />
          )}

          {activeTab === 'partB' && (
            <PartB_Execution
              data={data.previousActivities}
              onChange={(val) => updateData({ previousActivities: val })}
            />
          )}

          {activeTab === 'partC' && (
            <PartC_Proposal
              data={data.futureProposals}
              analysis={data.partCAnalysis}
              onChangeAnalysis={(val) => updateData({ partCAnalysis: val })}
              onChange={(val) => updateData({ futureProposals: val })}
            />
          )}

          {activeTab === 'partDE' && (
            <PartDE_FeedbackSignatures
              data={data}
              onChange={updateData}
            />
          )}
        </div>

        <div className="text-center mt-12 mb-8 text-gray-500 text-sm">
          Generated by CQI App System
        </div>
      </div>
    </div>
  );
}

export default App;
