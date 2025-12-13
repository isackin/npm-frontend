import { useEffect, useState } from "react";
import useGetToken from "../../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import NMPDataTable from "../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../components/NoDataFound";
import PageName from "../../../components/PageName";
import SkeletonLoader from "../../../components/SkeletonLoader/SkeletonLoader";
import axios from "axios";
import { Chip } from "@mui/material";
import ModalCreateUser from "./components/ModalCreateUser";
import ModalDeleteRow from "../../components/ModalDeleteRow";
import ProfilePictureWithOnLoad from "../../components/ProfilePictureWithOnLoad";
import DropdownMenu from "../../../components/DropdowMenu";
import useEchoBroadcast from "../../../../../hooks/useEchoBroadCast";
import { useNavigate } from "react-router-dom";

const AUsers = () => {
    const { getToken, removeToken } = useGetToken();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [users, setUsers] = useState([]);
    const navigate = useNavigate();
    const [isFetching, setIsFetching] = useState(true);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    useEffect(() => {
        GetUsers(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-masterlist-updates"; 
            echoInstance.private(channelName).listen('BEMasterlist', (_) => isModalOpen === "NO" && GetUsers(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetUsers = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/masterlist/user/get_users`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(response.status === 200) {
                const processedData = response.data.users.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
                setUsers(processedData);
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
            name: "ID#",
            selector: row => row.id,
            sortable: true,
            minWidth: "120px",  
            maxWidth: "120px",
        },
        {
            name: "Photo",
            cell: (row) => <ProfilePictureWithOnLoad src={`${urlWithoutToken}/user_images/${row.profile_picture}`} alt={`user_alt_${row.id}`} />,
            ignoreRowClick: true,
            allowOverflow: true,
            minWidth: "100px",
            maxWidth: "100px",
            style: { whiteSpace: "nowrap" },
        },
        {
            name: "Name",
            selector: row => `${row.fname} ${row.mname ?? ''} ${row.lname ?? ''} ${row.suffix ?? ''}`,
            sortable: true,
        },
        {
            name: "Email",
            selector: row => row.email,
            sortable: true,
        },
        {
            name: "Role",
            selector: row => row.role,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.role} color={row.role === 'TRAINEE' ? 'primary' : 'error'} />
               </div> 
            ),
            sortable: true,
            minWidth: "200px",  
            maxWidth: "200px",
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'accessibility',
                        'url' : '#',
                        'data-toggle' : '',
                        'data-target' : '',
                        'onClick' : () => navigate(`/welcome/admin/masterlist/users/${row.id}`),
                        'id' : 'f',
                        'textColor' : '',
                        'label' : 'View User'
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
            allowOverflow: true,
            button: true,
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
                    'name' : 'Users',
                    'last' : true,
                    'url'  : '/welcome/admin/masterlist/users'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    {
                        !isFetching &&
                        <button data-toggle="modal" data-target="#user_0" onClick={() => {
                            setIsModalOpen('YES');
                            setModalOpenId(0);
                            setModalIndex(0);
                            setModalData(null);
                        }} className="btn btn-default btn-sm mb-2">
                            <i className="fas fa-plus mr-1 text-primary"></i> Create New User
                        </button>
                    }

                    {
                        modalIndex === 0 &&
                        <ModalCreateUser 
                            data={modalData} 
                            httpMethod={modalData ? 'UPDATE' : "POST"}
                            id={modalOpenId}
                            modalTitle={`${modalData ? 'Update' : "Create"} User`}
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetUsers(false);
                                setModalData(null);
                                setModalIndex(null);
                            }}
                        />
                    }

                    {
                        modalIndex === 1 &&
                        <ModalDeleteRow
                            id={modalOpenId}
                            modalTitle={`Remove User`}
                            url={`${url}/admin/masterlist/user/remove_user`}
                            message="Are you sure you want to remove this user? This cannot be undone."
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetUsers(false);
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
                                            : users.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={users}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No users yet." />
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

export default AUsers;