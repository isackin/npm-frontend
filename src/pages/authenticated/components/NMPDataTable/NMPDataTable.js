import { Checkbox, FormControl, InputLabel, OutlinedInput, Tooltip } from '@mui/material';
import { useState, useMemo, useCallback, useEffect } from 'react';
import DataTable from 'react-data-table-component';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from 'xlsx';

import './NMPDataTable.css';

const NMPDataTable = ({
    columns = [],
    progressPending = false,
    data = [],
    onRowClick,
    selectableRows = false,
    isRowDisabled = false,
    onSelectedRowsChange,
    selectedRows = [],
    withExport = false,
    conditionalStyle = [],
    isDense = false,
    isSingleChoose = false,
    searchEndAdornment = null,
    textToSearch = ''
}) => {
    const [searchText, setSearchText] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [tableRefreshKey, setTableRefreshKey] = useState(0);

    const customStyles =  {
        headCells: { style: { fontWeight: 'bold' } }
    };

    const defaultConditionalStyles = [
        {
            when: (row) => row.id > 0,
            style: (row) => { 
                return {
                    opacity: 0,
                    '--row-animation-delay': `${row.index * 0.2}s`,
                };
            },
        },
    ];

    const handlePageChange = (page) => {
        setCurrentPage(page); 
        setTableRefreshKey(prevKey => prevKey + 1); 
    };

    const safeSelectedRows = Array.isArray(selectedRows) ? selectedRows.map(Number) : [];
    const handleSearch = (value) => setSearchText(String(value || '').toLowerCase());

    const filteredData = useMemo(() => {
        const q = (searchText || '').toLowerCase();
        return data.filter(item => {
            const parts = columns
                .filter(col => typeof col.selector === 'function')
                .map(col => {
                    try { return String(col.selector(item) || '') } catch { return '' }
                });

            if (parts.length === 0) {
                const { profile_picture, ...rest } = item || {};
                parts.push(JSON.stringify(rest || {}));
            }

            return parts.join(' ').toLowerCase().includes(q);
        });
    }, [data, columns, searchText]);

    const handleRowSelected = useCallback(({ selectedRows: currentSelectedRows = [] }) => {
        const eventIds = Array.isArray(currentSelectedRows) ? currentSelectedRows.map(r => Number(r.id)) : [];
        const prevIds = safeSelectedRows.slice(); // copy
        const visibleIds = filteredData.map(r => Number(r.id));
        const additions = eventIds.filter(id => !prevIds.includes(id));
        const removals = prevIds.filter(id => visibleIds.includes(id) && !eventIds.includes(id));

        let next = prevIds.filter(id => !removals.includes(id)).concat(additions);
        next = Array.from(new Set(next));

        const prevJson = JSON.stringify(prevIds);
        const nextJson = JSON.stringify(next);
        if (typeof onSelectedRowsChange === 'function' && prevJson !== nextJson) {
            onSelectedRowsChange(next);
        }
    }, [filteredData, safeSelectedRows, onSelectedRowsChange]);

    const Export = (type, tableColumns, reportData) => {
        const columns = tableColumns.filter(col => col.name !== "Actions" || col.name !== "Photo");
        const headers = columns.map(col => col.name);
        const rows = reportData.map(row =>
            columns.map(col => {
                const val = col.selector ? col.selector(row) : "";
                if (typeof val === "string" || typeof val === "number") return val;
                if (val === null || val === undefined) return "";
                return String(val);
            })
        );

        if (type === 'PDF') {
            const doc = new jsPDF({
                orientation: "portrait",
                unit: "pt",
                format: [612, 936]
            });

            const pageWidth = doc.internal.pageSize.getWidth();
            const margin = 40;
            const maxLineWidth = pageWidth - margin * 2;

            const logo = "/system-images/banner-logo.png";
            const imgWidth = 330;  
            const imgHeight = 60;
            doc.addImage(logo, "PNG", pageWidth / 2 - imgWidth / 2, 20, imgWidth, imgHeight);

            const title = `PDF REPORT`;
            const splitTitle = doc.splitTextToSize(title, maxLineWidth);
            const lineHeight = 20;
            const titleStartY = 20 + imgHeight + 20;

            splitTitle.forEach((line, index) => {
                doc.text(line, pageWidth / 2, titleStartY + (index * lineHeight), { align: "center" });
            });

            const titleHeight = splitTitle.length * lineHeight;
            const startY = titleStartY + titleHeight;

            autoTable(doc, {
                startY: startY,
                head: [headers],
                body: rows,
                styles: {
                    fontSize: 9,
                    lineWidth: 0.25,
                    lineColor: [0, 0, 0]
                },
                tableLineWidth: 1.5,
                tableLineColor: [0, 0, 0],
                headStyles: { fillColor: [40, 116, 166] },
                theme: "grid",
                didDrawPage: function (data) {
                    const pageHeight = doc.internal.pageSize.getHeight();
                    const pageWidth = doc.internal.pageSize.getWidth();

                    const now = new Date();
                    const dateTime = now.toLocaleString(); 
                    const footerText = `Generated from NMP Portal ${dateTime}`;

                    doc.setFontSize(8);
                    doc.setTextColor(100);
                    doc.text(footerText, pageWidth / 2, pageHeight - 10, { align: "center" });
                }
            });

            doc.save(`${title}.pdf`);
        } else if (type === 'EXCEL') {
            const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
            XLSX.writeFile(workbook, `Report.xlsx`);
        }
    };

    useEffect(() => {
        if(textToSearch) {
            setSearchText(textToSearch);
        }
    }, [textToSearch]);

    const mergedConditionalStyles = [...defaultConditionalStyles, ...conditionalStyle];

    return (
        <>
            <div className='row'>
                <div className={`col-${withExport === true ? '11' : '12'}`}>
                    <FormControl fullWidth size='small' margin='dense' variant="outlined">
                        <InputLabel htmlFor="NMPDatatableSearch">Search</InputLabel>
                        <OutlinedInput
                            value={searchText}
                            onChange={(e) => handleSearch(e.target.value)}
                            id="NMPDatatableSearch"
                            type="text"
                            label={<p>Search</p>}
                            endAdornment={searchEndAdornment}
                        />
                    </FormControl>
                </div>

                {
                    withExport && <div className='col-1 px-0'>
                        <Tooltip title="Export Table">
                            <div className="dropdown w-100 mt-2">
                                <button type='button' className='btn btn-light btn-block elevation-1' id="exportBtn" data-toggle="dropdown">
                                    <div className='text-center d-flex align-items-center justify-content-center'>
                                        <span className='material-icons-outlined'>download</span> 
                                        <span className='export-text ml-2'>Export</span>
                                    </div>
                                </button>

                                <div className="dropdown-menu dropdown-menu-right py-0" aria-labelledby="exportBtn">
                                    <button type='button' onClick={() => Export('PDF', columns, filteredData)} className="dropdown-item border-bottom text--fontPos13--xW8hS py-1">
                                        <i className='fas fa-file-pdf text-danger mr-2'></i> PDF
                                    </button>

                                    <button type='button' onClick={() => Export('EXCEL', columns, filteredData)} className="dropdown-item text--fontPos13--xW8hS py-1">
                                        <i className='fas fa-file-excel text-success mr-2'></i> Excel
                                    </button>
                                </div>
                            </div>
                        </Tooltip>
                    </div>
                }
            </div>

            <DataTable
                keyField='key'
                key={tableRefreshKey}
                customStyles={customStyles}
                progressPending={progressPending}
                columns={columns}
                data={filteredData}
                paginationDefaultPage={currentPage}
                paginationTotalRows={filteredData.length}
                pagination
                onRows
                onRowClicked={onRowClick}
                dense={isDense}
                onChangePage={handlePageChange}
                highlightOnHover
                selectableRowsHighlight
                selectableRowsSingle={isSingleChoose}
                selectableRowsComponent={Checkbox}
                selectableRowDisabled={isRowDisabled}
                selectableRows={selectableRows}
                onSelectedRowsChange={handleRowSelected}
                selectableRowSelected={(row) => safeSelectedRows.includes(Number(row.id))}
                conditionalRowStyles={mergedConditionalStyles}
            />
        </>
    );
};

export default NMPDataTable;
