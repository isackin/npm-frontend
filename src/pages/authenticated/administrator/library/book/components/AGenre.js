import { useEffect, useState } from "react";
import PageName from "../../../../components/PageName";
import SkeletonLoader from "../../../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../../components/NoDataFound";
import axios from "axios";
import useGetToken from "../../../../../../hooks/useGetToken";
import { useNavigate } from "react-router-dom";
import useSystemURLCon from "../../../../../../hooks/useSystemURLCon";
import ModalDeleteRow from "../../../components/ModalDeleteRow";
import { Chip } from "@mui/material";
import DropdownMenu from "../../../../components/DropdowMenu";
import useEchoBroadcast from "../../../../../../hooks/useEchoBroadCast";
import ModalGenre from "./modals-create-or-update/ModalGenre";

const AGenre = () => {
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [genres, setGenres] = useState([]);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    useEffect(() => {
        GetGenres(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-library-updates"; 
            echoInstance.private(channelName).listen('BELibrary', (_) => isModalOpen === "NO" && GetGenres(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetGenres = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/genre/get_genres`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            const processedData = response.data.genres.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setGenres(processedData);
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
            name: "Status",
            selector: row => row.status,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.status} color={row.status === 'ACTIVE' ? 'primary' : 'error'} />
               </div> 
            ),
            sortable: true,
            width: "200px"
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'create',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#genre_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'label' : 'Update Genre',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.id);
                            setModalIndex(0);
                        },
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
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'Components',
                    'last' : false
                },
                {
                    'name' : 'Genre',
                    'last' : true,
                    'address' : '/welcome/admin/library/components/genre'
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
                        }} data-target="#genre_0" className="btn btn-default btn-sm mb-2">
                            <i className="fas fa-plus mr-1 text-primary"></i> Create New Genre
                        </button>
                    }

                    {
                        modalIndex === 0 &&
                        <ModalGenre 
                            data={modalData} 
                            httpMethod={modalData ? 'UPDATE' : "POST"}
                            id={modalOpenId}
                            modalTitle={`${modalData ? 'Update' : "Create"} Genre`}
                            callbackFunction={(e) => {
                                GetGenres(false);
                                setIsModalOpen('NO');
                                setModalData(null);
                                setModalIndex(null);
                            }}
                        />
                    }

                    {
                        modalIndex === 1 &&
                        <ModalDeleteRow
                            id={modalOpenId}
                            modalTitle={`Remove genre`}
                            url={`${url}/admin/genre/remove_genre`}
                            message="Are you sure you want to remove this genre? This cannot be undone."
                            callbackFunction={() => {
                                setIsModalOpen('NO');
                                GetGenres(false);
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
                                            : genres.length > 0
                                                ? <NMPDataTable 
                                                    withExport
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={genres}
                                                    selectableRows={false}
                                                    selectedRows={null}
                                                /> : <NoDataFound message="No genres found." />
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

export default AGenre;