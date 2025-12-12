import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ReportData } from '../types';

export const generatePDF = (data: ReportData) => {
    const doc = new jsPDF();

    // -- Header --
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('POLITEKNIK MALAYSIA KUCHING SARAWAK', 105, 15, { align: 'center' });

    doc.setFontSize(11);
    doc.text('JABATAN KEJURUTERAAN MEKANIKAL', 105, 25, { align: 'center' });
    doc.text('PELAPORAN PENAMBAHBAIKAN KUALITI BERTERUSAN (CQI)', 105, 32, { align: 'center' });
    doc.text(`TERHADAP CLO BAGI SESI ${data.courseInfo.session}`, 105, 39, { align: 'center' });

    // -- Course Info Box --
    autoTable(doc, {
        startY: 45,
        head: [],
        body: [
            ['Kod Kursus', ': ' + data.courseInfo.code, 'Program', ': ' + data.courseInfo.program],
            ['Nama Kursus', ': ' + data.courseInfo.name, 'Seksyen /', ': ' + data.courseInfo.section],
            ['Nama Penyelaras Kursus', ': ' + data.courseInfo.coordinator, 'Kelas', ': ' + data.courseInfo.class],
        ],
        theme: 'grid',
        styles: { fontSize: 9, cellPadding: 1, lineColor: [0, 0, 0], lineWidth: 0.1 },
        columnStyles: {
            0: { fontStyle: 'bold', cellWidth: 40 },
            1: { cellWidth: 90 },
            2: { fontStyle: 'bold', cellWidth: 25 },
            3: { cellWidth: 35 } // Remaining width
        },
    } as any);

    // -- Part A: Analisis Pencapaian --
    let finalY = (doc as any).lastAutoTable.finalY + 5;
    doc.setFontSize(10);
    doc.text('A. Laporan Analisis Pencapaian CORR', 14, finalY);

    // Part A Structure matching the template
    // Columns: [Item, Session 1 Value, Item, Session 2 Value, Analysis]
    // -- Part A: Detailed Layout Calculation --

    // Helper for cells
    const cell = (content: string | number, styles: any = {}) => ({ content, styles });
    const cellSpan = (content: string | number, rowSpan: number = 1, colSpan: number = 1, styles: any = {}) => ({ content, rowSpan, colSpan, styles });

    // Header Style
    const headerStyle = { fontStyle: 'bold', halign: 'center', fillColor: [230, 230, 230] };
    const labelStyle = { cellWidth: 50 }; // Width for labels

    // Prepare rows
    const bodyData = [
        // Header
        [
            cellSpan(`SESI: ${data.session1.sessionName}`, 1, 2, headerStyle),
            cellSpan(`SESI: ${data.session2.sessionName}`, 1, 2, headerStyle),
            cellSpan('Analisis Perbandingan', 1, 1, headerStyle)
        ],
        // Row a
        [
            'a) Bil. Pelajar', cell(data.session1.totalStudents, { halign: 'center' }),
            'a) Bil. Pelajar', cell(data.session2.totalStudents, { halign: 'center' }),
            cellSpan('Analisa:', 1, 1, { fontStyle: 'bold', fillColor: [220, 220, 220] })
        ],
        // Row b
        [
            'b) Bil. pelajar lulus semua CLO', cell(data.session1.passedAllCLO, { halign: 'center' }),
            'b) SS', cell(data.session2.passedAllCLO, { halign: 'center' }),
            cellSpan(getAnalysisText(data), 14, 1, { fontSize: 7, valign: 'top' }) // Spanning down significantly
        ],
        // Row c
        [
            'c) % lulus semua CLO', cell(data.session1.passedAllCLOPercent + '%', { halign: 'center' }),
            'c) % lulus semua CLO', cell(data.session2.passedAllCLOPercent + '%', { halign: 'center' }),
        ]
    ];

    // Rows d, e, f, [g] for CLOs.
    // Merge Pass % and Average into one cell to match visual style (no border between them)
    // d) % pelajar lulus CLO1 >50%
    //    % purata CLO1

    data.session1.clos.forEach((clo1, index) => {
        const clo2 = data.session2.clos[index] || { passPercent: 0, average: 0 };
        const letter = String.fromCharCode(100 + index); // d, e, f...

        // Multi-line content
        const labelText = `${letter}) % pelajar lulus ${clo1.id} >50%\n     % purata ${clo1.id}`;
        const val1Text = `${clo1.passPercent}%\n${clo1.average}%`;

        // For Session 2 columns
        const labelText2 = `${letter}) % pelajar lulus ${clo2.id} >50%\n     % purata ${clo2.id}`;
        const val2Text = `${clo2.passPercent}%\n${clo2.average}%`;

        bodyData.push([
            labelText, cell(val1Text, { halign: 'center' }),
            labelText2, cell(val2Text, { halign: 'center' }),
        ]);
    });

    // Row h (or next letter): CLO Reach Status (CAPAI/TIDAK CAPAI)
    // Structure: 
    // h) CLO pelajar lulus <80%
    //    CLO1
    //    CLO2 ...
    // We will keep these as separate rows to allow cell coloring for the status column.
    // However, to mimic the "block" look, we might want to ensure the border between "h) header" and "CLO1" is subtle, but standard grid is fine.

    const letterH = String.fromCharCode(100 + data.session1.clos.length); // usually 'g' or 'h'
    bodyData.push([
        cellSpan(`${letterH}) CLO pelajar lulus <80%`, 1, 2, { fontStyle: 'bold' }),
        cellSpan(`${letterH}) CLO pelajar lulus <80%`, 1, 2, { fontStyle: 'bold' }),
    ]);

    // Rows for each CLO Status
    data.session1.clos.forEach((clo1, index) => {
        const clo2 = data.session2.clos[index] || { reachStatus: 'N/A' };

        bodyData.push([
            `   ${clo1.id}`, cell(clo1.reachStatus || 'N/A', { halign: 'center', fillColor: getStatusColor(clo1.reachStatus) }),
            `   ${clo2.id}`, cell(clo2.reachStatus || 'N/A', { halign: 'center', fillColor: getStatusColor(clo2.reachStatus) }),
        ]);
    });

    // Punca Row fix
    // We need to inject the "Punca" cell into the correct row index on the right column.
    // The Span was set at row 'b' (index 2).
    // Span length:
    // b (1) + c (1) + CLOs (N). 
    // Previous code calculated span for separate rows (2*N). Now it is 1*N (merged rows).
    // So span = 1 (b) + 1 (c) + N (CLOs).

    const cloCount = data.session1.clos.length;
    const analysisSpan = 2 + cloCount;

    (bodyData[2][4] as any).rowSpan = analysisSpan;

    // Punca starts at the row after the analysis span.
    // This corresponds to row index: 2 + analysisSpan = 2 + 2 + N? No.
    // Index 2 is row 'b'.
    // Rows covered: 2, 3, ... (2 + span - 1).
    // Next available row is 2 + span.
    // Let's verify row indices.
    // 0: Header
    // 1: a
    // 2: b (Start Span)
    // 3: c
    // 4..: CLOs
    // Next: h-Header (This is where Punca should likely start or overlap?)

    // bodyData indices:
    // 0: Header
    // 1: a
    // 2: b
    // 3: c
    // 4..4+N-1: CLOs
    // 4+N: h-header
    // 4+N+1..: CLO Statuses

    // We want Punca to span the rest of the section (h section).
    // Row index for h-header is `2 + 2 + cloCount` ? No.
    // rows: 0, 1, 2, 3. length 4.
    // push N rows. length 4+N.
    // push h-header. index 4+N.

    const puncaStartIndex = 4 + cloCount; // This is the h-header row
    // We want the Punca cell to be in this row.
    // Determine span: h-header (1) + CLO Statuses (N) + CA-FE <30% row (1) + CA-FE count (1) + target (1)??
    // CA-FE is in Row i.
    // Let's just Span it down to cover h-header and CLO statuses.
    const puncaSpan = 1 + cloCount;

    // Add Punca cell to the h-header row
    if (bodyData[puncaStartIndex]) {
        bodyData[puncaStartIndex].push(
            cellSpan(getRootCausesText(data), puncaSpan, 1, { fontSize: 7, valign: 'top' })
        );
    }  // Let's add "Punca" header row aligned with where h) starts roughly?
    // Actually, let's close the top span earlier, or just have separate cells on right.
    // Implementation simplify: separate cells in right column for Punca.

    // Correcting right column structure:
    // Analysis (span ~5-6 rows)
    // Punca (span ~rest)
    // CA-FE (bottom)

    // Since I can't easily calculate exact row index for spans dynamically in this snippet without more logic:
    // I represents the right column as null for rows covered by span.
    // We entered `cellSpan(..., 14, ...)` above. This is risky. 
    // A better way is to push content to specific rows?

    // Let's just assume standard height and reset the span.
    // Current bodyData length so far: 1 (Header) + 1 (a) + 1 (b) + 1 (c) + 2*CLOs + 1 (h-header) + CLOs.
    // If 3 CLOs: 1+1+1+1 + 6 + 1 + 3 = 14 rows. Perfect.

    // So row index 3 (0-based) start the span.
    // We need Punca to start somewhere.
    // The image shows Punca starts around row 'a' relative to the CLO list?
    // Let's insert "Punca:" text in the bodyData at the right row index.

    // Fix: Remove the huge span and break it down.
    // Row b: Analysis a-e (span ~7 rows)
    // Then Punca (span ~remaining)

    // Let's fix the span to covers rows b, c, and the CLO % rows.
    // Rows count: 1 (b) + 1 (c) + 2*CLOs (d..). Total = 2 + 2*N. For N=3 -> 8 rows.
    // So row b cell has rowSpan = 2 + data.session1.clos.length * 2.

    // Now we are at row h. Right column should have "Punca:".
    // Find index of row h header.
    // Row i: CA-FE
    const letterI = String.fromCharCode(100 + data.session1.clos.length + 1); // usually 'h' or 'i'

    // We also need "Punca:" header on the right side if we aren't using one big span.
    // But the big span 'Analisa' covers everything? No, usually "Punca" is separate. 
    // Let's stick to the big span for the top part (Analysis a-e) and a new span/cell for Punca.
    // This is hard to coordinate with variable dynamic rows.

    // ALTERNATIVE: Use `didDrawCell` to draw the right column content?
    // Or just let the right column separate naturally.

    // Let's add "Punca" header row aligned with where h) starts roughly?
    // Actually, let's close the top span earlier, or just have separate cells on right.
    // Implementation simplify: separate cells in right column for Punca.

    // Correcting right column structure:
    // Analysis (span ~5-6 rows)
    // Punca (span ~rest)
    // CA-FE (bottom)

    // Since I can't easily calculate exact row index for spans dynamically in this snippet without more logic:
    // I represents the right column as null for rows covered by span.
    // We entered `cellSpan(..., 14, ...)` above. This is risky. 
    // A better way is to push content to specific rows?

    // Let's just assume standard height and reset the span.
    // Current bodyData length so far: 1 (Header) + 1 (a) + 1 (b) + 1 (c) + 2*CLOs + 1 (h-header) + CLOs.
    // If 3 CLOs: 1+1+1+1 + 6 + 1 + 3 = 14 rows. Perfect.

    // So row index 3 (0-based) start the span.
    // We need Punca to start somewhere.
    // The image shows Punca starts around row 'a' relative to the CLO list?
    // Let's insert "Punca:" text in the bodyData at the right row index.

    // Fix: Remove the huge span and break it down.
    // Row b: Analysis a-e (span ~7 rows)
    // Then Punca (span ~remaining)

    // Let's fix the span to covers rows b, c, and the CLO % rows.
    // Rows count: 1 (b) + 1 (c) + 2*CLOs (d..). Total = 2 + 2*N. For N=3 -> 8 rows.
    // So row b cell has rowSpan = 2 + data.session1.clos.length * 2.

    (bodyData[2][4] as any).rowSpan = 2 + data.session1.clos.length * 2;

    // Now we are at row h. Right column should have "Punca:".
    // Find index of row h header.
    const hIndex = bodyData.length - data.session1.clos.length - 1;
    // Add Punca cell there
    bodyData[hIndex].push(
        cellSpan(getRootCausesText(data), data.session1.clos.length + 1, 1, { fontSize: 7, valign: 'top' }) // Span h-header + CLO status rows
    );

    // Row i: CA-FE
    // 3 sub-rows: % <30%, Bil Capai, Sasaran.
    bodyData.push([
        `${letterI}) % pelajar CA-FE <30%`, cell(data.session1.caFePassPercent + '%', { halign: 'center' }),
        `${letterI}) % pelajar CA-FE <30%`, cell(data.session2.caFePassPercent + '%', { halign: 'center' }),
        cellSpan(getCaFeAnalysis(data), 3, 1, { fontSize: 7, valign: 'top' }) // CA-FE Analysis
    ]);
    bodyData.push([
        `   Bil. pelajar capai`, cell(data.session1.caFePassCount, { halign: 'center', textColor: [200, 100, 0] }), // Orange
        `   Bil. pelajar capai`, cell(data.session2.caFePassCount, { halign: 'center', textColor: [200, 100, 0] }),
    ]);
    bodyData.push([
        `   Sasaran Petunjuk Prestasi`, cell(data.session1.caFeTarget, { halign: 'center', textColor: [200, 100, 0] }),
        `   Sasaran Petunjuk Prestasi`, cell(data.session2.caFeTarget, { halign: 'center', textColor: [200, 100, 0] }),
    ]);

    // Footer row for Tumpuan CQI
    bodyData.push([
        cellSpan('Tumpuan CQI (General)', 1, 2, { fontStyle: 'bold' }),
        cellSpan('Tumpuan CQI (General)', 1, 2, { fontStyle: 'bold' }),
        cell(data.comparison.generalRootCause, { fontStyle: 'italic' })
    ]);

    autoTable(doc, {
        startY: finalY + 2,
        body: bodyData,
        theme: 'grid',
        styles: { fontSize: 8, lineColor: [0, 0, 0], lineWidth: 0.1, cellPadding: 1.5, valign: 'middle' },
        columnStyles: {
            0: { cellWidth: 45 },
            1: { cellWidth: 15 },
            2: { cellWidth: 45 },
            3: { cellWidth: 15 },
            4: { cellWidth: 70 }
        },
    } as any);


    // -- Part B: Laporan Pelaksanaan (Previous) --
    // Header logic similar to Part C
    const finalYPartA = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY : 180;

    doc.setFontSize(11);
    doc.text('B. Laporan Pelaksanaan CQI Semester Semasa', 14, finalYPartA + 10);

    // Headers: "Tindakan / Aktiviti", "Impak / Keberkesanan", "Bukti / Catatan"
    const partBBody = data.previousActivities.map((item, index) => [
        (index + 1).toString(),
        item.action,
        item.impact,
        item.evidence
    ]);

    // Fill empty rows if < 3
    if (data.previousActivities.length < 3) {
        for (let i = data.previousActivities.length; i < 3; i++) {
            partBBody.push(['', '', '', '']);
        }
    }

    (doc as any).autoTable({
        startY: finalYPartA + 12,
        head: [[
            'Bil.',
            `Cadangan Penambahbaikan CQI (Terdahulu) / Tindakan`, // Combined header concept
            'Impak / Keberkesanan',
            'Bukti / Dokumen'
        ]],
        body: partBBody,
        theme: 'grid',
        headStyles: { fillColor: [240, 240, 240], textColor: 0, fontStyle: 'bold', valign: 'middle', halign: 'center' },
        styles: { fontSize: 9, cellPadding: 2, valign: 'top', lineColor: [0, 0, 0], lineWidth: 0.1 },
        columnStyles: {
            0: { cellWidth: 10, halign: 'center' },
            1: { cellWidth: 60 },
            2: { cellWidth: 60 },
            3: { cellWidth: 50 },
        },
    });

    // -- Part C: Cadangan CQI --
    finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.text('C. Cadangan CQI bagi Sesi Hadapan', 14, finalY);

    autoTable(doc, {
        startY: finalY + 2,
        head: [['Bil.', 'Punca', 'Cadangan CQI']],
        body: data.futureProposals.map((prop, i) => [i + 1, prop.issue, prop.proposal]),
        theme: 'grid',
        styles: { fontSize: 9, lineColor: [0, 0, 0], lineWidth: 0.1 },
    } as any);

    // -- Part D: Maklumbalas Kurikulum --
    finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.text('D. Maklumbalas Kurikulum', 14, finalY);

    autoTable(doc, {
        startY: finalY + 2,
        body: [[data.feedback || 'Tiada']],
        theme: 'grid',
        styles: { fontSize: 9, lineColor: [0, 0, 0], lineWidth: 0.1, minCellHeight: 20 },
    } as any);

    // -- Part E: Pengesahan --
    finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.text('E. Pengesahan', 14, finalY);

    autoTable(doc, {
        startY: finalY + 2,
        head: [['Disediakan oleh:', 'Disahkan oleh K/KP/KJ:', 'Ulasan K/KP/KJ:']],
        body: [
            ['\n\n................................\n' + data.signatures.preparedBy,
            '\n\n................................\n' + data.signatures.verifiedBy,
            data.signatures.comments]
        ],
        theme: 'grid',
        styles: { fontSize: 9, lineColor: [0, 0, 0], lineWidth: 0.1 },
    } as any);

    doc.save('Laporan_CQI.pdf');
};

function getAnalysisText(data: ReportData) {
    if (!data.comparison || !data.comparison.cloComparison) return "";
    return data.comparison.cloComparison.map((item, i) => {
        const letter = String.fromCharCode(97 + i); // a, b, c...
        return `${letter}) ${item.cloId}\t: ${item.status}\t${item.changePercent}%`;
    }).join('\n');
}

function getStatusColor(status: string) {
    if (status === 'CAPAI' || status === 'MENINGKAT') return [144, 238, 144]; // Light Green
    if (status === 'TIDAK CAPAI' || status === 'MENURUN') return [255, 102, 102]; // Light Red
    return [230, 230, 230]; // Grey
}

function getRootCausesText(data: ReportData) {
    if (!data.comparison || !data.comparison.rootCauses) return "";
    return data.comparison.rootCauses.map((rc, i) => {
        const letter = String.fromCharCode(97 + i);
        return `${letter}) ${rc.id} =\n    ${rc.description}`;
    }).join('\n\n');
}

function getCaFeAnalysis(data: ReportData) {
    const diff = data.session1.caFePassPercent - data.session2.caFePassPercent;
    const status = diff > 0 ? 'MENINGKAT' : (diff < 0 ? 'MENURUN' : 'KEKAL');
    // Logic is illustrative, usually it's manual input or comparison
    // But essentially we need: "e) CA-FE = : STATUS percent%"
    // Lets assume CA-FE analysis is part of the comparison data or just derived?
    // For now, hardcode or derive. 
    // The image shows: "e) CA-FE= : MENURUN -47.3%"
    // We can just format a string.

    // Note: Real app might need a specific field for CA-FE analysis in `ComparisonAnalysis`.
    // For now, I'll calculate it simple.
    const change = (data.session2.caFePassPercent - data.session1.caFePassPercent).toFixed(1);
    const statusText = Number(change) >= 0 ? 'MENINGKAT' : 'MENURUN';

    return `e) CA-FE=\t: ${statusText} ${change}%\n(nyatakan punca sekiranya tidak tercapai sasaran petunjuk prestasi)\n*untuk semester semasa sahaja.`;
}
