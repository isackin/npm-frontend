import axios from "axios";
import { useEffect, useState } from "react";
import useGetToken from "../../../../../../hooks/useGetToken";
import useDateFormat from "../../../../../../hooks/useDateFormat";
import useSystemURLCon from "../../../../../../hooks/useSystemURLCon";
import { useNavigate } from "react-router-dom";
import NoDataFound from "../../../../components/NoDataFound";
import SkeletonLoader from "../../../../components/SkeletonLoader/SkeletonLoader";
import DropdownMenu from "../../../../components/DropdowMenu";
import NMPDataTable from "../../../../components/NMPDataTable/NMPDataTable";
import AModalCreateOrUpdateFine from "./components/AModalCreateFine";
import { Chip } from "@mui/material";
import AModalCreateFine from "./components/AModalCreateFine";
import AModalUpdateFine from "./components/AModalUpdateFine";

const ARequestFines = ({ mainData }) => {
    const [isFetching, setIsFetching] = useState(true);
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable } = useDateFormat();
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const [fines, setFines] = useState([]);
    const [booksThatNeedFine, setBooksThatNeedFine] = useState(null);

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    const GetRequestFines = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            console.log(mainData); 

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/books/get_book_reservation/get_fines`, {
                'libraryId': mainData?.libraryId,
                'userId': mainData?.userId
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log(response.data.fines);
            
            const processedData = response.data.fines.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            setFines(processedData);
        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        } finally {
            await GetBooksThatNeedFine();
        }
    }

    const GetBooksThatNeedFine = async () => {
        try {

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/books/get_book_reservation/get_book_reservation_that_needs_fine`, {
                'libraryId': mainData?.libraryId,
                'userId': mainData?.userId
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setBooksThatNeedFine(response.data.booksThatNeedsFine);
        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        } finally {
            setIsFetching(false);
        }
    }

    useEffect(() => {
        GetRequestFines(true);
        return () => {};
    }, [mainData]);

    const tableColumns = [
        {
            name: "ID#",
            selector: row => row.id,
            sortable: true,
            width: "130px",
        },
        {
            name: "Trace Number",
            selector: row => row.trace_number,
            sortable: true,
            width: "280px",
        },
        {
            name: "Amount",
            selector: row => `₱${Number(row.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            sortable: true,
            width: "200px",
        },
        {
            name: "Type",
            selector: row => row.status,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.status} color={row.status === "PENDING" ? 'error' : 'success'} />
               </div> 
            ),
            sortable: true,
            width: "130px",
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'create',
                        'url' : '#',
                        'data-toggle' : 'modal',
                        'data-target' : `#update_fine_${row.id}`,
                        'id' : 'f',
                        'textColor' : '',
                        'onClick' : () => {
                            setIsModalOpen('YES');
                            setModalData({
                                ...row,
                                mainData
                            });
                            setModalOpenId(row.id);
                            setModalIndex(1);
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
                <AModalCreateFine 
                    id={modalOpenId}
                    data={modalData}
                    modalTitle="Create Fine"
                    httpMethod='POST'
                    callbackFunction={() => {
                        GetRequestFines(false);
                        setIsModalOpen('NO');
                        setModalData(null);
                        setModalIndex(null);
                        setModalOpenId(null);
                    }}
                />
            }

            {
                modalIndex === 1 &&
                <AModalUpdateFine
                    id={modalOpenId}
                    data={modalData}
                    modalTitle="Update Fine"
                    httpMethod='UPDATE'
                    callbackFunction={() => {
                        GetRequestFines(false);
                        setIsModalOpen('NO');
                        setModalData(null);
                        setModalIndex(null);
                        setModalOpenId(null);
                    }}
                />
            }

            <button data-toggle="modal" data-target={`#create_fine_0`} disabled={
                !booksThatNeedFine || 
                booksThatNeedFine?.borrowed_books?.length <= 0
            } onClick={() => {
                setIsModalOpen('YES');
                setModalData({
                    ...booksThatNeedFine,
                    mainData
                });
                setModalIndex(0);
                setModalOpenId(0);
            }} className="btn btn-primary btn-sm elevation-1 mb-2">
                <i className="fas fa-plus mr-1"></i> Create New Fine
            </button>

            {
                isFetching
                    ? <SkeletonLoader onViewMode={'update'} />
                    : fines.length > 0
                        ? <NMPDataTable 
                            withExport
                            progressPending={isFetching}
                            columns={tableColumns} 
                            data={fines}
                            selectableRows={false}
                            selectedRows={null}
                            conditionalStyle={[ 
                                {
                                    when: (row) => row.id > 0,
                                    style: (row) => { 
                                        return {
                                            opacity: 0,
                                            '--row-animation-delay': `${row.index * 0.2}s`,
                                            backgroundColor: row.status === "PENDING" ? '#E60026' : 'white',
                                            color: row.status === "PENDING" ? '#fff' : '#000'
                                        };
                                    },
                                },
                            ]}
                        /> : <NoDataFound message="No data found." />
            }
        </>
    )
}

export default ARequestFines;