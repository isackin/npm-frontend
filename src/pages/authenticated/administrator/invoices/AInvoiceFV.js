import { useEffect, useState } from "react";
import PageName from "../../components/PageName";
import useGetToken from "../../../../hooks/useGetToken";
import axios from "axios";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import { useNavigate } from "react-router-dom";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../components/NoDataFound";
import { Chip } from "@mui/material";
import ModalShowTraineeInfo from "../enrollment/trainee/components/ModalShowTraineeInfo";
import ModalShowPOR from "./components/ModalShowPOR";
import ModalUpdatePaymentStatus from "./components/ModalUpdatePaymentStatus";
import DropdownMenu from "../../components/DropdowMenu";

const AInvoiceFV = () => {
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const [invoices, setInvoices] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { getToken, removeToken } = useGetToken();
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        GetInvoices(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(!isModalOpen) {
            const interval = setInterval(() => GetInvoices(false), 2000);
            return () => clearInterval(interval);
        }
    }, [isModalOpen]);

    const GetInvoices = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/invoice/get_invoices`, {
                invoiceStatus : 'FOR-VERIFICATION',
                groupByTraceNumber: true
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log(response.data.invoices);
            
            if(response.status === 200) {
                setInvoices(response.data.invoices);
            }
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    const tableColumns = [
        {
            name: "Payor ID#",
            selector: row => row.trainee.id,
            sortable: true,
            minWidth: "130px",  
            maxWidth: "130px",
        },
        {
            name: "Transaction #",
            selector: row => row.traceNumber,
            sortable: true,
            minWidth: "160px",  
            maxWidth: "160px",
        },
        {
            name: "Name",
            selector: row => `${row.trainee.fname} ${row.trainee.mname ?? ''} ${row.trainee.lname ?? ''} ${row.trainee.suffix ?? ''}`,
            sortable: true,
            minWidth: "300px",  
            maxWidth: "300px",
        },
        {
            name: "Email",
            selector: row => row.trainee.email,
            sortable: true,
        },
        {
            name: "Total",
            selector: row => Number(row.sum).toLocaleString(),
            sortable: true,
            minWidth: "120px",  
            maxWidth: "120px",
        },
        {
            name: "Type",
            selector: row => row.type,
            cell: (row) => (
                <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={<div className="d-flex align-items-center">
                        <span className="material-icons-outlined mr-2" style={{ fontSize: '13px' }}>
                            { row.type === 'ONLINE' ? 'cloud' : 'directions_walk' }
                        </span> { row.type }   
                    </div>} color={row.type === 'ONLINE' ? 'success' : 'primary'} />
                </div> 
            ),
            sortable: true,
            minWidth: "150px",  
            maxWidth: "150px",
        },
        {
            name: "For",
            selector: row => row.for,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.for === "EI" ? "Enrollment Invoice" : "Dormitory Invoice"} color={row.for === 'EI' ? 'primary' : 'warning'} />
               </div> 
            ),
            sortable: true,
            minWidth: "180px",  
            maxWidth: "180px",
        },
        {
            name: "Actions",
            cell: (row, index) => {
                const rowId = `${index}_${row.trainee.id}`;
                const menuItems = [
                    {
                        'icon' : 'accessibility',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#trainee_info_${rowId}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => setIsModalOpen(true),
                        'label' : 'Payor'
                    },
                    {
                        'icon' : 'receipt',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#por_${rowId}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => setIsModalOpen(true),
                        'label' : 'Show Transaction Receipt'
                    },
                    {
                        'icon' : 'create',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#payment_status_${rowId}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => setIsModalOpen(true),
                        'label' : 'Update Status'
                    }
                ];

                return <>
                    <DropdownMenu id={rowId} menuItems={menuItems} />

                    <ModalShowTraineeInfo 
                        data={row}
                        id={rowId}
                        callbackFunction={(e) => setIsModalOpen(e)}
                        modalTitle="Payor"
                    />

                    <ModalShowPOR 
                        data={row}
                        id={rowId}
                        callbackFunction={(e) => setIsModalOpen(e)}
                        modalTitle="Purchase of Request"
                    />

                    <ModalUpdatePaymentStatus 
                        data={row}
                        id={rowId}
                        modalTitle="Update Status"
                        callbackFunction={(e) => setIsModalOpen(e)}
                    />
                </>
            },
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },
    ];

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Invoices',
                    'last' : false
                },
                {
                    'name' : 'For Verification',
                    'last' : true,
                    'address' : '/welcome/admin/invoices/for-verification'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border shadow-sm rounded-0">
                                <div className="card-body">
                                    {
                                        isFetching 
                                            ? <SkeletonLoader onViewMode="update" />
                                            : invoices.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={invoices}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No for verification payments yet." />
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default AInvoiceFV;