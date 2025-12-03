import { useEffect, useState } from "react";
import PageName from "../../components/PageName";
import { useNavigate } from "react-router-dom";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import useGetToken from "../../../../hooks/useGetToken";
import axios from "axios";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
import NoDataFound from "../../components/NoDataFound";
import DropdownMenu from "../../components/DropdowMenu";
import ModalDeleteRow from "../../administrator/components/ModalDeleteRow";
import { Chip } from "@mui/material";
import NMPDataTable from "../../components/NMPDataTable/NMPDataTable";
import useDateFormat from "../../../../hooks/useDateFormat";
import dayjs from "dayjs";
import TModalRequestNewDorm from "./components/TModalRequestNewDorm";
import useEchoBroadcast from "../../../../hooks/useEchoBroadCast";

const TDashboard = () => {
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const [dormitories, setDormitories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { formatDateToReadable } = useDateFormat();
    const { echoInstance } = useEchoBroadcast();

    const GetDormitories = async (isInitialLoad) => {
        try {
            setLoading(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/dormitories/applied_dormitories`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            
            if(response.status === 200) {
                setDormitories(response.data.dormitories);
            } 
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        GetDormitories(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(!isModalOpen) {
            const channelName = "initialize-dormitory-updates"; 
            echoInstance.private(channelName).listen('BEDormitory', (_) => GetDormitories(false));
            return () => echoInstance.leave(channelName);
        }
    }, [isModalOpen]);

    const tableColumns = [
        {
            name: "ID#",
            selector: row => row.dormitories.id,
            sortable: true,
            width: "120px"
        },
        {
            name: "Room",
            selector: row => row.dormitories.dormitory_room_id ? row.dormitories.dormitory_room.room_name : '--',
            sortable: true,
        },
        {
            name: "Date Range",
            selector: row => row.dormitories.tenant_from_date 
                ? `${formatDateToReadable(row.dormitories.tenant_from_date)} - ${formatDateToReadable(row.dormitories.tenant_to_date)} (${dayjs(row.dormitories.tenant_to_date).diff(dayjs(row.dormitories.tenant_from_date), 'day')} days)`
                : '--',
            sortable: true,
            width: "380px"
        },
        {
            name: "Status",
            cell: (row) => (
                <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.dormitories.tenant_status} color={['PENDING', 'DECLINED'].includes(row.dormitories.tenant_status) ? 'error' : ['FOR-VERIFICATION'].includes(row.dormitories.tenant_status) ?  'warning' : ['PAID'].includes(row.dormitories.tenant_status) ? 'success' : 'primary'} />
                </div> 
            ),
            sortable: true,
            width: "220px"
        },
        {
            name: "Balance",
            selector: row => row.balance ?? 0.0,
            sortable: true,
            width: "150px"
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'visibility',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#employer_${row.dormitories.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => ["PENDING"].includes(row.dormitories.tenant_status)
                            ? window.alert("Your dormitory request is still pending and cannot be viewed yet.")
                            : navigate(`/welcome/trainee/dormitory/view/${row.dormitories.id}`),
                        'label' : 'View Details'
                    }
                ];

                if(["PENDING"].includes(row.dormitories.tenant_status)) {
                    menuItems.push({
                        'icon' : 'cancel',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#data_row_${row.dormitories.id}`,
                        'id' : 'e',
                        'textColor' : 'danger',
                        'onClick' : () => setIsModalOpen(true),
                        'label' : 'Cancel Application'
                    });
                }

                return <>
                    <DropdownMenu id={row.dormitories.id} menuItems={menuItems} />

                    <ModalDeleteRow
                        id={row.dormitories.id}
                        modalTitle={`Remove Application`}
                        url={`${url}/dormitories/remove_applied_dormitories`}
                        message="Are you sure you want to remove this dormitory request application? This cannot be undone."
                        callbackFunction={(e) => {
                            GetDormitories(false);
                            setIsModalOpen(e);
                        }}
                    />
                </>
            },
            ignoreRowClick: true
        },
    ];

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Dormitory',
                    'last' : true
                }
            ]} />

            {
                (!loading && !dormitories[0]?.hasActiveRecord) &&
                <TModalRequestNewDorm 
                    callbackFunction={(e) => {
                        GetDormitories(false);
                        setIsModalOpen(e);
                    }}
                />
            }

            <section className="content">
                <div className="container-fluid">
                    { 
                        !loading && 
                        <button data-toggle="modal" data-target="#request_new_dorm" onClick={() => !loading && dormitories[0]?.hasActiveRecord ? alert("You already have an active record. Can't request at the moment.") : setIsModalOpen(true)} className="btn btn-default btn-sm mb-2">
                            <i className="fas fa-plus mr-1 text-primary"></i> Request Dormitory
                        </button>
                    }

                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border shadow-sm rounded-0">
                                <div className="card-body">
                                    {
                                        loading 
                                            ? <SkeletonLoader onViewMode="update" />
                                            : dormitories.length > 0
                                                ? <NMPDataTable 
                                                    progressPending={loading}
                                                    columns={tableColumns} 
                                                    data={dormitories}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No data found." />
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

export default TDashboard;