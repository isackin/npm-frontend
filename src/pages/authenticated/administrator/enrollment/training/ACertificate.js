import { useEffect, useState } from "react";
import PageName from "../../../components/PageName";
import SkeletonLoader from "../../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../components/NoDataFound";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import useGetToken from "../../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import useDateFormat from "../../../../../hooks/useDateFormat";
import ModalViewCertificate from "./modals-create-or-update/ModalViewCertificate";
import ModalCertificate from "./modals-create-or-update/ModalCertificate";
import ModalDeleteRow from "../../components/ModalDeleteRow";
import DropdownMenu from "../../../components/DropdowMenu";
import useEchoBroadcast from "../../../../../hooks/useEchoBroadCast";

const ACertificate = () => {
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [certificates, setCertificates] = useState([]);
    const { formatDateToReadable } = useDateFormat();
    const { echoInstance } = useEchoBroadcast();
    
    const [modalOpenId, setModalOpenId] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);
    const [modalIndex, setModalIndex] = useState(null);

    useEffect(() => {
        GetCertificates(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-training-updates"; 
            echoInstance.private(channelName).listen('BETraining', (_) => isModalOpen === "NO" && GetCertificates(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetCertificates = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/enrollment/get_certificates`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            
            const processedData = response.data.certificates.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setCertificates(processedData);
        } catch(error) {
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
            name: "ID#",
            selector: row => row.id,
            sortable: true,
            width: "130px",
            style: { whiteSpace: "nowrap" },
        },
        {
            name: "Module",
            selector: row => row.module.name,
            sortable: true,
        },
        {
            name: "Name",
            selector: row => row.name,
            sortable: true,
        },
        {
            name: "Created at",
            selector: row => formatDateToReadable(row.created_at),
            sortable: true,
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'school',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#view_certificate_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.id);
                            setModalIndex(0);
                        },
                        'label' : 'View Certificate'
                    },
                    {
                        'icon' : 'create',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#certificate_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.id);
                            setModalIndex(1);
                        },
                        'label' : 'Update Certificate'
                    }
                ];

                if(row.module_count === 0) {
                    menuItems.push({
                        'icon' : 'delete',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#data_row_${row.id}`,
                        'id' : 'e',
                        'textColor' : 'danger',
                        'onClick' : () => {
                            setModalOpenId(row.id);
                            setIsModalOpen('YES');
                            setModalIndex(2);
                        },
                        'label' : 'Remove'
                    });
                }

                return <DropdownMenu id={row.id} menuItems={menuItems} />;
            },
            ignoreRowClick: true
        },
    ];

    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Enrollment',
                    'last' : false
                },
                {
                    'name' : 'Training',
                    'last' : false
                },
                {
                    'name' : 'Certificates',
                    'last' : true,
                    'address' : '/welcome/admin/training/components/certificates'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    {
                        !isFetching &&
                        <button data-toggle="modal" data-target="#certificate_0" onClick={() => {
                            setIsModalOpen('YES');
                            setModalOpenId(0);
                            setModalIndex(1);
                            setModalData(null);
                        }} className="btn btn-default btn-sm mb-2">
                            <i className="fas fa-plus mr-1 text-primary"></i> Create Certificate
                        </button>
                    }

                    { 
                        modalIndex === 0 && 
                        <ModalViewCertificate 
                            data={modalData} 
                            id={modalOpenId} 
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetCertificates(false);
                                setModalData(null);
                                setModalOpenId(null);
                                setModalIndex(null);
                            }}
                        /> 
                    }

                    {   
                        modalIndex === 1 && 
                        <ModalCertificate 
                            data={modalData} 
                            httpMethod={modalData ? 'UPDATE' : "POST"}
                            modalOpenId={modalOpenId}
                            id={modalOpenId}
                            modalTitle={`${modalData ? 'Update' : "Create"} Certificate`}
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetCertificates(false);
                                setModalData(null);
                                setModalOpenId(null);
                                setModalIndex(null);
                            }}
                        />
                    }
                    

                    {   
                        modalIndex === 2 && 
                        <ModalDeleteRow
                            id={modalOpenId}
                            modalTitle={`Remove Certificate`}
                            url={`${url}/admin/enrollment/remove_certificate`}
                            message="Are you sure you want to remove this certificate? This cannot be undone."
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetCertificates(false);
                                setModalData(null);
                                setModalOpenId(null);
                                setModalIndex(null);
                            }}
                        />
                    }

                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    {
                                        isFetching
                                            ? <SkeletonLoader onViewMode="update" />
                                            : certificates.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={certificates}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No certificates found." />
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

export default ACertificate;