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
import ModalShowTrainingInfo from "../enrollment/trainee/components/ModalShowTrainingInfo";
import ModalShowTraineeInfo from "../enrollment/trainee/components/ModalShowTraineeInfo";
import DropdownMenu from "../../components/DropdowMenu";

const AInvoiceP = () => {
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
                invoiceStatus : 'PENDING'
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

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
            minWidth: "200px",  
            maxWidth: "200px",
        },
        {
            name: "Name",
            selector: row => `${row.trainee.fname} ${row.trainee.mname ?? ''} ${row.trainee.lname ?? ''} ${row.trainee.suffix ?? ''}`,
            sortable: true,
        },
        {
            name: "Email",
            selector: row => row.trainee.email,
            sortable: true,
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
            minWidth: "200px",  
            maxWidth: "200px",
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
                        'label' : 'Person to Pay'
                    },
                    {
                        'icon' : 'timer_off',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#training_expiration_status_${rowId}`,
                        'id' : 'f',
                        'textColor' : 'danger',
                        'onClick' : () => setIsModalOpen(true),
                        'label' : 'Set as Expired'
                    }
                ];

                return <>
                    <DropdownMenu id={rowId} menuItems={menuItems} />

                    <ModalShowTraineeInfo 
                        data={row}
                        id={rowId}
                        callbackFunction={(e) => setIsModalOpen(e)}
                        modalTitle="Person to Pay"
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
                    'name' : 'Pending Payment',
                    'last' : true,
                    'address' : '/welcome/admin/invoices/pending'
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
                                                /> : <NoDataFound message="No pending payments yet." />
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

export default AInvoiceP;