import { useEffect, useState } from "react";
import SkeletonLoader from "../../../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../../components/NoDataFound";
import axios from "axios";
import useGetToken from "../../../../../../hooks/useGetToken";
import { Link, useNavigate } from "react-router-dom";
import useSystemURLCon from "../../../../../../hooks/useSystemURLCon";
import ModalDeleteRow from "../../../components/ModalDeleteRow";
import { Chip } from "@mui/material";
import ModalTrainingFee from "../modals-create-or-update/ModalTrainingFee";
import DropdownMenu from "../../../../components/DropdowMenu";
import useEchoBroadcast from "../../../../../../hooks/useEchoBroadCast";

const ATrainingFees = () => {
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [trainingFees, setTrainingFee] = useState([]);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);
    const [modalIndex, setModalIndex] = useState(null);

    useEffect(() => {
        GetTrainingFee(true);
        return () => {};
    }, []);

    useEffect(() => {
        const channelName = "initialize-training-updates"; 
        echoInstance.private(channelName).listen('BETraining', (_) => isModalOpen === "NO" && GetTrainingFee(false));
        return () => echoInstance.leave(channelName);
    }, [echoInstance, isModalOpen]);

    const GetTrainingFee = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/trainings/get_training_fees`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            console.log(response.data.training_fees);
            
            const processedData = response.data.training_fees.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setTrainingFee(processedData);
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
            name: "Amount",
            selector: row => row.amount,
            sortable: true,
        },
        {
            name: "Category",
            selector: row => row.category.name,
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
                        'data-target' : `#training_fee_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.id);
                            setModalIndex(0);
                        },
                        'label' : 'Update Training Fee'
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
                            setModalIndex(1);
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
            {
                !isFetching &&
                <button data-toggle="modal" data-target="#training_fee_0" onClick={() => {
                    setIsModalOpen('YES');
                    setModalOpenId(0);
                    setModalIndex(0);
                    setModalData(null);
                }} className="btn btn-default btn-sm mb-2">
                    <i className="fas fa-plus mr-1 text-primary"></i> Create New Training Fee
                </button>
            }

            {
                modalIndex === 0 &&
                <ModalTrainingFee 
                    data={modalData} 
                    httpMethod={modalData ? 'UPDATE' : "POST"}
                    modalOpenId={modalOpenId}
                    id={modalOpenId}
                    modalTitle={`${modalData ? 'Update' : "Create"} Training Fee`}
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetTrainingFee(false);
                        setModalData(null);
                        setModalOpenId(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                modalIndex === 1 &&
                <ModalDeleteRow
                    id={modalOpenId}
                    modalTitle={`Remove Certificate`}
                    url={`${url}/admin/trainings/remove_training_fee`}
                    message="Are you sure you want to remove this Training Fee? This cannot be undone."
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetTrainingFee(false);
                        setModalData(null);
                        setModalOpenId(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                isFetching
                    ? <SkeletonLoader onViewMode="update" />
                    : trainingFees.length > 0
                        ? <NMPDataTable 
                            withExport
                            progressPending={isFetching}
                            columns={tableColumns} 
                            data={trainingFees}
                            selectableRows={false}
                            selectedRows={null}
                        /> : <NoDataFound message="No fee category found." />
            }
        </>
    )
}

export default ATrainingFees;