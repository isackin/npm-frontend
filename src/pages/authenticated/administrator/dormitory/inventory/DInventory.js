import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import useGetToken from "../../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import useEchoBroadcast from "../../../../../hooks/useEchoBroadCast";
import DropdownMenu from "../../../components/DropdowMenu";
import PageName from "../../../components/PageName";
import ModalDeleteRow from "../../components/ModalDeleteRow";
import SkeletonLoader from "../../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../components/NoDataFound";
import ProfilePictureWithOnLoad from "../../components/ProfilePictureWithOnLoad";
import DIModalCreate from "./components/DIModalCreate";
import { Chip } from "@mui/material";

const DInventory = () => {
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [items, setItems] = useState([]);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    useEffect(() => {
        GetDormitoryInventory(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-dormitory-updates"; 
            echoInstance.private(channelName).listen('BEDormitory', (_) => isModalOpen === "NO" && GetDormitoryInventory(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetDormitoryInventory = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/dormitory/get_inventories`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            
            const processedData = response.data.dormInventory.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setItems(processedData);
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
            name: "Control#",
            selector: row => row.control_number,
            sortable: true,
            width: "220px",
            style: { whiteSpace: "nowrap" },
        },
        {
            name: "Photo",
            cell: (row) => <ProfilePictureWithOnLoad src={`${urlWithoutToken}/dormitory/inventory/${row.filename}`} alt={row.id} />,
            ignoreRowClick: true,
            width: "100px",
            style: { whiteSpace: "nowrap" },
        },
        {
            name: "Name",
            selector: row => row.name,
            sortable: true,
            width: '260px'
        },
        {
            name: "Description",
            selector: row => row.description,
            sortable: true,
            width: '370px'
        },
        {
            name: "Stock",
            selector: row => row.stock_count,
            sortable: true,
            width: '130px'
        },
        {
            name: "Available Stock",
            selector: row => row.available_stock,
            sortable: true,
            width: '150px'
        },
        {
            name: "Consumable",
            selector: row => row.is_consumable,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.is_consumable} color={row.is_consumable === "YES" ? 'primary' : 'error'} />
               </div> 
            ),
            sortable: true,
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'launch',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#`,
                        'id' : 'f',
                        'textColor' : '',
                        'label' : 'View Item',
                        'onClick' : () => navigate(`/welcome/admin/dormitory/inventory/view/${row.control_number}`),
                    }
                ];

                if(row.borrowings_count <= 0) {
                    menuItems.push({
                        'icon' : 'delete',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#data_row_${row.id}`,
                        'id' : 'e',
                        'textColor' : 'danger',
                        'label' : 'Remove',
                        'onClick' : () => {
                            setModalOpenId(row.id);
                            setIsModalOpen('YES');
                            setModalIndex(1);
                        },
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
                    'name' : 'Dormitory',
                    'last' : false
                },
                {
                    'name' : 'Inventory',
                    'last' : true,
                    'address' : '/welcome/admin/dormitory/inventory'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    {
                        !isFetching &&
                        <button data-toggle="modal" onClick={() => {
                            setIsModalOpen('YES');
                            setModalOpenId(0);
                            setModalIndex(0);
                            setModalData(null);
                        }} data-target="#dormitory_item_0" className="btn btn-default btn-sm mb-2">
                            <i className="fas fa-plus mr-1 text-primary"></i> Create New Item
                        </button>
                    }

                    {
                        modalIndex === 0 &&
                        <DIModalCreate 
                            data={modalData}
                            id={modalOpenId}
                            httpMethod={modalData ? 'UPDATE' : 'POST'}
                            modalTitle={`${!modalData ? "Create" : "Update"} Item`}
                            callbackFunction={() => {
                                GetDormitoryInventory(false);
                                setIsModalOpen('NO');
                                setModalOpenId(null);
                                setModalIndex(null);
                                setModalData(null);
                            }}
                        />
                    }

                    {
                        modalIndex === 1 &&
                        <ModalDeleteRow
                            id={modalOpenId}
                            modalTitle={`Remove genre`}
                            url={`${url}/admin/dormitory/remove_dorm_inventory`}
                            message="Are you sure you want to remove this item? This cannot be undone."
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetDormitoryInventory(false);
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
                                            : items.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={items}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No items found." />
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

export default DInventory;