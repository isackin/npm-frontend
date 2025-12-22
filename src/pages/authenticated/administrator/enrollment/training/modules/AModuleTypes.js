import { useNavigate } from "react-router-dom";
import useGetToken from "../../../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../../../hooks/useSystemURLCon";
import { useEffect, useState } from "react";
import useEchoBroadcast from "../../../../../../hooks/useEchoBroadCast";
import axios from "axios";
import { Chip } from "@mui/material";
import DropdownMenu from "../../../../components/DropdowMenu";
import ModalModuleType from "../modals-create-or-update/ModalModuleType";
import ModalDeleteRow from "../../../components/ModalDeleteRow";
import SkeletonLoader from "../../../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../../components/NoDataFound";

const AModuleTypes = () => {
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [moduleTypes, setModuleTypes] = useState([]);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);
    const [modalIndex, setModalIndex] = useState(null);
    
    useEffect(() => {
        GetModuleTypes(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-training-updates"; 
            echoInstance.private(channelName).listen('BETraining', (_) => isModalOpen === "NO" && GetModuleTypes(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetModuleTypes = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/enrollment/get_module_types`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            const processedData = response.data.moduleTypes.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setModuleTypes(processedData);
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
            name: "Name",
            selector: row => row.name,
            sortable: true,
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
                        'data-target' : `#module_type_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.id);
                            setModalIndex(0);
                        },
                        'label' : 'Update Module Type'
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
                <button data-toggle="modal" data-target="#module_type_0" onClick={() => {
                    setModalData(null);
                    setIsModalOpen('YES');
                    setModalOpenId(0);
                    setModalIndex(0);
                }} className="btn btn-default btn-sm mb-2">
                    <i className="fas fa-plus mr-1 text-primary"></i> Create New Module Type
                </button>
            }
            
            {
                modalIndex === 0 &&
                <ModalModuleType 
                    data={modalData} 
                    httpMethod={modalData ? 'UPDATE' : "POST"}
                    id={modalOpenId}
                    modalTitle={`${modalData ? 'Update' : "Create"} Module Type`}
                    callbackFunction={() => {
                        setModalData(null);
                        setIsModalOpen('NO');
                        GetModuleTypes(false);
                        setModalOpenId(null);
                        setModalIndex(null);
                    }}
                />
            }
            
            {
                modalIndex === 1 &&
                <ModalDeleteRow
                    id={modalOpenId}
                    modalTitle={`Remove Module Type`}
                    url={`${url}/admin/enrollment/remove_module_type`}
                    message="Are you sure you want to remove this module type? This cannot be undone."
                    callbackFunction={() => {
                        setModalData(null);
                        setIsModalOpen('NO');
                        GetModuleTypes(false);
                        setModalOpenId(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                isFetching
                    ? <SkeletonLoader onViewMode="update" />
                    : moduleTypes.length > 0
                        ? <NMPDataTable 
                            withExport
                            progressPending={isFetching}
                            columns={tableColumns} 
                            data={moduleTypes}
                            selectableRows={false}
                            selectedRows={null}
                        /> : <NoDataFound message="No module types found." />
            }
        </>
    )
}

export default AModuleTypes;