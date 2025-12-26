import { useNavigate } from "react-router-dom";
import useGetToken from "../../../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../../../hooks/useSystemURLCon";
import { useEffect, useState } from "react";
import axios from "axios";
import { Chip } from "@mui/material";
import DropdownMenu from "../../../../components/DropdowMenu";
import ModalModule from "../modals-create-or-update/ModalModule";
import ModalDeleteRow from "../../../components/ModalDeleteRow";
import SkeletonLoader from "../../../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../../components/NoDataFound";
import useEchoBroadcast from "../../../../../../hooks/useEchoBroadCast";

const AModules = () => {
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [modules, setModules] = useState([]);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    useEffect(() => {
        GetModules(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-training-updates"; 
            echoInstance.private(channelName).listen('BETraining', (_) => isModalOpen === "NO" && GetModules(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetModules = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/enrollment/get_modules`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            const processedData = response.data.modules.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setModules(processedData);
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
            name: "Type",
            selector: row => row.module_type.name,
            sortable: true,
            width: "220px",
        },
        {
            name: "Name",
            selector: row => row.name,
            sortable: true,
            width: "290px",
        },
        {
            name: "Acronym",
            selector: row => row.acronym,
            sortable: true,
            width: "150px",
        },
        {
            name: "Description",
            selector: row => row.compendium,
            sortable: true,
            width: "330px",
        },
        {
            name: "Status",
            selector: row => row.status,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.status} color={row.status === 'ACTIVE' ? 'primary' : 'error'} />
               </div> 
            ),
            sortable: true,
            width: "150px",
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'create',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#module_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.id);
                            setModalIndex(0);
                        },
                        'label' : 'Update Module'
                    }
                ];

                if(row.has_data_count === 0) {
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
                            setModalIndex(1);
                        },
                        'label' : 'Remove'
                    });
                }

                return <DropdownMenu id={row.id} menuItems={menuItems} />;
            },
            ignoreRowClick: true,
        },
    ];

    return (
        <>
            {
                !isFetching &&
                <button data-toggle="modal" onClick={() => {
                    setModalData(null);
                    setIsModalOpen('YES');
                    setModalOpenId(0);
                    setModalIndex(0);
                }} data-target="#module_0" className="btn btn-default btn-sm mb-2">
                    <i className="fas fa-plus mr-1 text-primary"></i> Create New Module
                </button>
            }
            
            {
                modalIndex === 0 &&
                <ModalModule 
                    data={modalData} 
                    httpMethod={modalData ? 'UPDATE' : "POST"}
                    modalOpenId={modalOpenId}
                    id={modalOpenId}
                    modalTitle={`${modalData ? 'Update' : "Create"} Module`}
                    callbackFunction={() => { 
                        setModalData(null);
                        setIsModalOpen('NO');
                        GetModules(false);
                        setModalOpenId(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                modalIndex === 1 &&
                <ModalDeleteRow
                    id={modalOpenId}
                    modalTitle={`Remove module`}
                    url={`${url}/admin/enrollment/remove_module`}
                    message="Are you sure you want to remove this module? This cannot be undone."
                    callbackFunction={() => {
                        setModalData(null);
                        setIsModalOpen('NO');
                        GetModules(false);
                        setModalOpenId(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                isFetching
                    ? <SkeletonLoader onViewMode="update" />
                    : modules.length > 0
                        ? <NMPDataTable 
                            withExport
                            progressPending={isFetching}
                            columns={tableColumns} 
                            data={modules}
                            selectableRows={false}
                            selectedRows={null}
                        /> : <NoDataFound message="No modules found." />
            }
        </>
    )
}

export default AModules;