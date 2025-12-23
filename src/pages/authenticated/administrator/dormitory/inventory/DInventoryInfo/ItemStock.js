import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../../hooks/useGetToken';
import axios from 'axios';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import ModalDeleteRow from '../../../components/ModalDeleteRow';
import { Chip } from '@mui/material';
import NoDataFound from '../../../../components/NoDataFound';
import NMPDataTable from '../../../../components/NMPDataTable/NMPDataTable';
import useEchoBroadcast from '../../../../../../hooks/useEchoBroadCast';
import DIModalAddStock from './components/DIModalAddStock';

const ItemStock = ({ inventoryId }) => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [ItemStock, setInvStock] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);
    
    useEffect(() => {
        if(inventoryId) {
            GetDormInvStock(true);
            return () => {};
        }
    }, [inventoryId]);
    
    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-dormitory-updates"; 
            echoInstance.private(channelName).listen('BEDormitory', (_) => isModalOpen === "NO" && GetDormInvStock(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetDormInvStock = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/dormitory/get_inventories/get_dormitory_inventory_stock`, {
                documentId: inventoryId
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const processedData = response.data.stocks.map((item, index) => item.id ? { ...item, 'index': index } : item);
            setInvStock(processedData);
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
            name: "ID#",
            selector: row => row.id,
            sortable: true,
            width: "120px"
        },
        {
            name: "Unique Identifier",
            selector: row => row.unique_identifier,
            sortable: true,
        },
        {
            name: "Status",
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.status} color={row.status === 'AVAILABLE' ? 'primary' : 'warning'} />
               </div> 
            ),
            sortable: true,
            width: "150px"
        },
        {
            name: "Actions",
            cell: (row) => {
                return row.borrowed_count === 0 && <>
                    <button type="button" data-toggle="modal" onClick={() => {
                        setIsModalOpen('YES');
                        setModalOpenId(row.id);
                        setModalIndex(1);
                    }} data-target={`#data_row_${row.id}`} className={`btn btn-default btn-sm`}>
                        <i className='fas fa-trash text-danger mr-1'></i> Remove
                    </button>
                </>
            },
            ignoreRowClick: true
        },
    ];

    return (
        <>
            {
                modalIndex === 1 &&
                <ModalDeleteRow
                    id={modalOpenId}
                    modalTitle={`Remove Item Stock`}
                    url={`${url}/admin/dormitory/get_inventories/remove_dorm_inventory_stock`}
                    message="Are you sure you want to remove this item stock? This cannot be undone."
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetDormInvStock(false);
                        setModalData(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                modalIndex === 2 &&
                <DIModalAddStock
                    id={modalOpenId}
                    data={modalData}
                    modalTitle={`Add Item Stock`}
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetDormInvStock(false);
                        setModalData(null);
                        setModalIndex(null);
                    }}
                />
            }

            <section className="content">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-xl-12 px-0">
                            <div className="card border-0 rounded-0 shadow-none m-0 bg-white">
                                <div className="card-body">
                                    <button data-toggle="modal" data-target={`#add_stock_2`} onClick={() => {
                                        setIsModalOpen('YES');
                                        setModalData(inventoryId);
                                        setModalIndex(2);
                                        setModalOpenId(2);
                                    }} className="btn btn-primary btn-sm elevation-1 mb-2">
                                        <i className="fas fa-plus mr-1"></i> Add Stock
                                    </button>

                                    {
                                        isFetching
                                            ? <SkeletonLoader onViewMode="update" />
                                            : ItemStock.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={ItemStock}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No book copies yet." />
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

export default ItemStock;