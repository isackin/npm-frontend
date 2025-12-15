import axios from "axios";
import { useEffect, useState } from "react";
import useGetToken from "../../../../../../hooks/useGetToken";
import useDateFormat from "../../../../../../hooks/useDateFormat";
import useSystemURLCon from "../../../../../../hooks/useSystemURLCon";
import { useNavigate } from "react-router-dom";
import NoDataFound from "../../../../components/NoDataFound";
import SkeletonLoader from "../../../../components/SkeletonLoader/SkeletonLoader";
import { Chip } from "@mui/material";
import DropdownMenu from "../../../../components/DropdowMenu";
import NMPDataTable from "../../../../components/NMPDataTable/NMPDataTable";
import dayjs from "dayjs";
import AModalUpdateBooKExtensionRequest from "./components/AModalUpdateBooKExtensionRequest";
import AModalSubmitExtensionRequest from "../../other-user/my-requests/view-request/components/AModalSubmitExtensionRequest";

const ARequestExtension = ({ mainData }) => {
    const [isFetching, setIsFetching] = useState(true);
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable } = useDateFormat();
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const [filteredRequests, setFilteredRequests] = useState([]);
    const [booksThatCanExtend, setBooksThatCanExtend] = useState([]);

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    const GetExtensionRequest = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            console.log(mainData); 

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/books/get_book_reservation/get_extension_request`, {
                'libraryId': mainData?.libraryId,
                'userId': mainData?.userId
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log(response.data.extensionRequests);
            
            const processedData = response.data.extensionRequests.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setFilteredRequests(processedData);
        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        } finally {
            await GetBooksThatCanExtend();
        }
    }

    const GetBooksThatCanExtend = async () => {
        try {

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/books/get_book_reservation/get_books_that_can_extend`, {
                'libraryId': mainData?.libraryId,
                'userId': mainData?.userId
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setBooksThatCanExtend(response.data.booksThatCanExtend);
        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        } finally {
            setIsFetching(false);
        }
    }

    useEffect(() => {
        GetExtensionRequest(true);
        return () => {};
    }, [mainData]);

    const tableColumns = [
        {
            name: "ID#",
            selector: row => row.id,
            sortable: true,
            width: "130px",
            style: { whiteSpace: "nowrap" },
        },
        {
            name: "Purpose",
            selector: row => row.purpose,
            sortable: true,
            width: "500px",
        },
        {
            name: "Requested on",
            selector: row => formatDateToReadable(row.created_at, true),
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'create',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#update_book_reservation_request_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData(row);
                            setModalOpenId(row.id);
                            setModalIndex(0);
                        },
                        'label' : 'Update Status'
                    }
                ];

                return <>
                    <DropdownMenu id={row.id} menuItems={menuItems} />
                </>
            },
            ignoreRowClick: true
        },
    ];

    return (
        <>
            {
                modalIndex === 0 &&
                <AModalUpdateBooKExtensionRequest 
                    data={modalData}
                    id={modalOpenId}
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetExtensionRequest(false);
                        setModalData(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                modalIndex === 1 &&
                <AModalSubmitExtensionRequest 
                    data={modalData} 
                    id={modalOpenId}
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetExtensionRequest(false);
                        setModalData(null);
                        setModalIndex(null);
                    }}
                />
            }

            <button data-toggle="modal" data-target={`#submit_library_extension_0`} onClick={() => {
                setIsModalOpen('YES');
                setModalData(booksThatCanExtend);
                setModalIndex(1);
                setModalOpenId(0);
            }} className="btn btn-primary btn-sm elevation-1 mb-2" disabled={isFetching || booksThatCanExtend.length <= 0}>
                Walk-in Extension Request
            </button>

            {
                isFetching
                    ? <SkeletonLoader onViewMode={'update'} />
                    : filteredRequests.length > 0
                        ? <NMPDataTable 
                            withExport
                            progressPending={isFetching}
                            columns={tableColumns} 
                            data={filteredRequests}
                            selectableRows={false}
                            selectedRows={null}
                            conditionalStyle={[ 
                                {
                                    when: (row) => row.id > 0,
                                    style: (row) => { 
                                        return {
                                            opacity: 0,
                                            '--row-animation-delay': `${row.index * 0.2}s`,
                                            backgroundColor: row.extending_books.some((r) => r.status === "PENDING") ? '#FFFF8F' : 'white'
                                        };
                                    },
                                },
                            ]}
                        /> : <NoDataFound message="No data found." />
            }
        </>
    )
}

export default ARequestExtension;