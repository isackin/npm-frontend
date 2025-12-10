import { TablePagination } from '@mui/material';
import React, { useState } from 'react'

const TablePaginationTemplate = ({ dataset, labelRowsPerPage, callbackFunction }) => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);

    const handleChangePage = (_, newPage) => setPage(newPage);
    const handleChangeRowsPerPage = (event) => {
        callbackFunction({
            rows: event.target.value,
            page: 0
        });
        setRowsPerPage(event.target.value);
        setPage(0);
    };

    return (
        <>
            <TablePagination
                component="div"
                count={dataset.length}
                page={page}
                sx={{
                    '& .MuiTablePagination-displayedRows': {
                        display: 'flex',
                        alignItems: 'center',
                        margin: '0 0px', 
                        userSelect: 'none'
                    },
                    '& .MuiTablePagination-toolbar': {
                        display: 'flex',
                        alignItems: 'center',
                    },
                    '& .MuiTablePagination-selectLabel': {
                        display: 'flex',
                        alignItems: 'center',
                        paddingTop: '12px !important',
                        marginTop: '0px !important'
                    },
                    '& .MuiTablePagination-select': {
                        marginRight: '10px'
                    }
                }}
                className='text-muted small'
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                rowsPerPage={rowsPerPage}
                rowsPerPageOptions={[12, 24, 36, 60]}
                labelRowsPerPage={labelRowsPerPage}
            />
        </>
    )
}

export default TablePaginationTemplate;