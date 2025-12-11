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

const ARequestExtension = ({ mainData }) => {
    const [isFetching, setIsFetching] = useState(true);
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable, countDays } = useDateFormat();
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const [filteredRequests, setFilteredRequests] = useState([]);

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    const GetExtensionRequest = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/books/get_book_reservation/get_extension_request`, {
                'libraryId': mainData.libraryId,
                'userId': mainData.userId
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const processedData = response.data.extensionRequests.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setFilteredRequests(processedData);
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
            name: "Current Date",
            selector: row => `${formatDateToReadable(row.library.from_date)} ${formatDateToReadable(row.last_main_date)} ${countDays(row.library.from_date, row.last_main_date)}`,
            sortable: true
        },
        {
            name: "Target Date",
            selector: row => `${formatDateToReadable(row.date_of_extension)} ${countDays(row.last_main_date, row.date_of_extension, ' additional')}`,
            sortable: true
        },
        {
            name: "Purpose",
            selector: row => row.purpose,
            sortable: true,
            width: "330px",
        },
        {
            name: "Status",
            selector: row => row.status,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.status} color={row.status === 'PENDING' ? 'primary' : 'error'} />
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
                        /> : <NoDataFound message="No data found." />
            }
        </>
    )
}

export default ARequestExtension;