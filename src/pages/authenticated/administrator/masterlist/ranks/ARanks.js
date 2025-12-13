import { useEffect, useState } from "react";
import PageName from "../../../components/PageName";
import SkeletonLoader from "../../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../components/NoDataFound";
import axios from "axios";
import useGetToken from "../../../../../hooks/useGetToken";
import { useNavigate } from "react-router-dom";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import ModalDeleteRow from "../../components/ModalDeleteRow";
import DropdownMenu from "../../../components/DropdowMenu";
import useEchoBroadcast from "../../../../../hooks/useEchoBroadCast";
import ModalRank from "./components/ModalRank";

const ARanks = () => {
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [ranks, setRanks] = useState([]);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    useEffect(() => {
        GetRanks(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-masterlist-updates"; 
            echoInstance.private(channelName).listen('BEMasterlist', (_) => isModalOpen === "NO" && GetRanks(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetRanks = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/masterlist/rank/get_ranks`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            const processedData = response.data.ranks.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setRanks(processedData);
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
            sortable: true
        },
        {
            name: "Short Name",
            selector: row => row.short_name,
            sortable: true
        },
        {
            name: "Type",
            selector: row => row.type,
            sortable: true
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'create',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#rank_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.id);
                            setModalIndex(0);
                        },
                        'label' : 'Update Rank'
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

                return <>
                    <DropdownMenu id={row.id} menuItems={menuItems} />
                </>
            },
            ignoreRowClick: true
        },
    ];

    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Masterlist',
                    'last' : false
                },
                {
                    'name' : 'Ranks',
                    'last' : true,
                    'address' : '/welcome/admin/masterlist/ranks'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    {
                        !isFetching &&
                        <button data-toggle="modal" data-target="#rank_0" onClick={() => {
                            setIsModalOpen('YES');
                            setModalOpenId(0);
                            setModalIndex(0);
                            setModalData(null);
                        }} className="btn btn-default btn-sm mb-2">
                            <i className="fas fa-plus mr-1 text-primary"></i> Create New Rank
                        </button>
                    }

                    {
                        modalIndex === 0 &&
                        <ModalRank 
                            data={modalData} 
                            httpMethod={modalData ? 'UPDATE' : "POST"}
                            id={modalOpenId}
                            modalTitle={`${modalData ? 'Update' : "Create"} Rank`}
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetRanks(false);
                                setModalData(null);
                                setModalIndex(null);
                            }}
                        />
                    }

                    {
                        modalIndex === 1 &&
                        <ModalDeleteRow
                            id={modalOpenId}
                            modalTitle={`Remove Certificate`}
                            url={`${url}/admin/masterlist/rank/remove_rank`}
                            message="Are you sure you want to remove this rank? This cannot be undone."
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetRanks(false);
                                setModalData(null);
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
                                            : ranks.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={ranks}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No ranks found." />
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

export default ARanks;