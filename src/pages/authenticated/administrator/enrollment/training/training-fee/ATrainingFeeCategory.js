import { useEffect, useState } from "react";
import SkeletonLoader from "../../../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../../components/NoDataFound";
import axios from "axios";
import useGetToken from "../../../../../../hooks/useGetToken";
import { useNavigate } from "react-router-dom";
import useSystemURLCon from "../../../../../../hooks/useSystemURLCon";
import ModalDeleteRow from "../../../components/ModalDeleteRow";
import DropdownMenu from "../../../../components/DropdowMenu";
import useEchoBroadcast from "../../../../../../hooks/useEchoBroadCast";
import ModalTrainingFeeCategory from "../modals-create-or-update/ModalTrainingFeeCategory";

const ATrainingFeeCategory = () => {
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [trainingFeeCategories, setTrainingFeeCategory] = useState([]);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);
    const [modalIndex, setModalIndex] = useState(null);

    useEffect(() => {
        GetTrainingFeeCategory(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-training-updates"; 
            echoInstance.private(channelName).listen('BETraining', (_) => isModalOpen === "NO" && GetTrainingFeeCategory(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetTrainingFeeCategory = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/enrollment/get_training_fees_category`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            const processedData = response.data.categories.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setTrainingFeeCategory(processedData);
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
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'create',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#fee_category_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.id);
                            setModalIndex(0);
                        },
                        'label' : 'Update Fee Category'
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
            ignoreRowClick: true
        },
    ];

    return (
        <>
            {
                !isFetching &&
                <button data-toggle="modal" data-target="#fee_category_0" onClick={() => {
                    setIsModalOpen('YES');
                    setModalOpenId(0);
                    setModalIndex(0);
                    setModalData(null);
                }} className="btn btn-default btn-sm mb-2">
                    <i className="fas fa-plus mr-1 text-primary"></i> Create New Fee Category
                </button>
            }

            {
                modalIndex === 0 &&
                <ModalTrainingFeeCategory 
                    data={modalData} 
                    httpMethod={modalData ? 'UPDATE' : "POST"}
                    modalOpenId={modalOpenId}
                    id={modalOpenId}
                    modalTitle={`${modalData ? 'Update' : "Create"} Fee Category`}
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetTrainingFeeCategory(false);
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
                    modalTitle={`Remove Fee Category`}
                    url={`${url}/admin/enrollment/remove_training_fee_category`}
                    message="Are you sure you want to remove this fee category? This cannot be undone."
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetTrainingFeeCategory(false);
                        setModalData(null);
                        setModalOpenId(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                isFetching
                    ? <SkeletonLoader onViewMode="update" />
                    : trainingFeeCategories.length > 0
                        ? <NMPDataTable 
                            withExport
                            progressPending={isFetching}
                            columns={tableColumns} 
                            data={trainingFeeCategories}
                            selectableRows={false}
                            selectedRows={null}
                        /> : <NoDataFound message="No fee category found." />
            }
        </>
    )
}

export default ATrainingFeeCategory;