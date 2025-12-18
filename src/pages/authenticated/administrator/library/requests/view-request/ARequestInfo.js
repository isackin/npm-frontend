import { useEffect, useState } from 'react';
import useGetToken from '../../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Request.css';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import useDateFormat from '../../../../../../hooks/useDateFormat';
import dayjs from 'dayjs';
import NMPDataTable from '../../../../components/NMPDataTable/NMPDataTable';
import DropdownMenu from '../../../../components/DropdowMenu';
import { Chip, Tooltip } from '@mui/material';
import AModalViewBook from './components/AModalViewBook';
import useEchoBroadcast from '../../../../../../hooks/useEchoBroadCast';
import AModalUpdateBookRequest from './components/AModalUpdateBooKRequest';
import AModalViewCSM from '../../../components/AModalViewCSM';

const ARequestInfo = ({ traceNumber, callbackFunction }) => {
    const [reservation, setReservation] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable, countDays } = useDateFormat();
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    const GetRequestInfo = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/books/get_book_reservation`, {
                'traceNumber': traceNumber
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            const processedReservationData = {
                ...response.data.reservations,
                borrowed_books: response.data.reservations.borrowed_books.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item)
            };

            setReservation(processedReservationData);
            callbackFunction({
                userId: response.data.reservations.trainee.id,
                libraryId: response.data.reservations.id
            });
        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        } finally {
            setIsFetching(false);
        }
    }

    useEffect(() => {
        GetRequestInfo(true);
        return () => {};
    }, []);

    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-library-updates"; 
            echoInstance.private(channelName).listen('BELibrary', (_) => isModalOpen === "NO" && GetRequestInfo(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const tableColumns = [
        {
            name: "Book",
            selector: row => row.books.catalog.title,
            sortable: true,
        },
        {
            name: "Date Range",
            selector: row => `${formatDateToReadable(row.from_date)} to ${formatDateToReadable(row.to_date)} ${countDays(row.from_date, row.to_date)}`,
            width: '360px'
        },
        {
            name: "Copy ID#",
            selector: row => row.book ? row.book.unique_identifier : <i className='text-muted'>-- None --</i>,
            sortable: true
        },
        {
            name: "Type",
            selector: row => row.books.pdf_copy ? 'EBOOK' : 'PHYSICAL',
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.books.pdf_copy ? 'EBOOK' : 'PHYSICAL'} color={row.books.pdf_copy ? 'error' : 'primary'} />
               </div> 
            ),
            sortable: true,
            width: "180px"
        },
        {
            name: "Status",
            selector: row => row.status,
            cell: (row) => (
               <div className='text-center'>
                    <Chip size="small" className="px-2 elevation-1" label={row.status} color={['CANCELLED', 'LOST', 'REJECTED', 'EXPIRED'].includes(row.status) ? 'error' : ['APPROVED', 'RECEIVED'].includes(row.status) ? 'warning' : 'primary'} />
               </div> 
            ),
            sortable: true,
            width: "180px"
        },
        {
            name: "Actions",
            cell: (row) => {
                const menuItems = [
                    {
                        'icon' : 'book',
                        'textColor' : '',
                        'label' : 'View Book',
                        'data-toggle' : 'modal',
                        'data-target' : `#book_info_${row.id}`,
                        'onClick' : () => {
                            setModalOpenId(row.id);
                            setModalData(row.books);
                            setIsModalOpen('YES');
                            setModalIndex(0);
                        },
                    }
                ];

                if(!['CANCELLED', 'RETURNED', 'DAMAGED', 'LOST', 'EXTENDING', 'EXPIRED'].includes(row.status)) {
                    menuItems.push({
                        'icon' : 'create',
                        'textColor' : '',
                        'label' : 'Update Request',
                        'data-toggle' : 'modal',
                        'data-target' : `#update_book_request_${row.id}`,
                        'onClick' : () => {
                            setModalOpenId(row.id);
                            setModalData(row);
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
            {
                modalIndex === 2 &&
                <AModalViewCSM 
                    id={modalOpenId}
                    data={modalData}
                    modalTitle="Client Satisfactory Measurement"
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetRequestInfo(false);
                        setModalData(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                isFetching
                    ? <SkeletonLoader onViewMode="update" />
                    : <>
                        <div className='border mb-3'>
                            <div className='row w-100 mx-0'> 
                                <div className='py-1 col-xl-2 text-bold bg-light border-right border-bottom'>Trace#</div>
                                <div className='py-1 col-xl-4 pl-3 border-right border-bottom'>
                                    {reservation.trace_number} 
                                </div>
                                
                                <div className='py-1 col-xl-1 text-bold bg-light border-right border-bottom'>Type</div>
                                <div className='py-1 col-xl-2 pl-3 border-right border-bottom'>
                                    {reservation.type} 
                                </div>

                                <div className='py-1 col-xl-1 text-bold bg-light border-right border-bottom'>Status</div>
                                <div className='py-1 col-xl-2 pl-3 border-bottom'>
                                    {reservation.status ?? '--'} 
                                </div>

                                <div className='py-1 col-xl-2 text-bold bg-light border-right border-bottom'>Requested on</div>
                                <div className='py-1 col-xl-4 pl-3 border-right border-bottom'>
                                    { formatDateToReadable(reservation.created_at, true) }
                                </div>

                                <div className='py-1 col-xl-1 text-bold bg-light border-right border-bottom'>CSM</div>
                                <div className={`py-1 col-xl-5 pl-3 border-bottom`}>
                                    {
                                        reservation.csm 
                                        ? <>
                                            <span className='text-muted'>{`Submitted on ${formatDateToReadable(reservation.csm.created_at, true)} • `}</span>

                                            <Tooltip title="View Client Satisfactory Measurement">
                                                <Link to="#" onClick={() => {
                                                    setModalData(reservation.csm);
                                                    setModalIndex(2);
                                                    setModalOpenId(0);
                                                }} data-toggle="modal" data-target="#view_csm_0" className='text-underline'>
                                                    View
                                                </Link>
                                            </Tooltip>
                                        </> : <i className='text-muted'>-- Not yet answered --</i>
                                    } 
                                </div>
                            </div>
                            
                            <div className='row w-100 mx-0'>
                                <div className='py-1 col-xl-2 text-bold bg-light border-right'>Purpose</div>
                                <div className='py-1 col-xl-10 pl-3'>
                                    { reservation.purpose }
                                </div>
                            </div>
                        </div>

                        <label className='text-muted'>Requested Book{reservation.borrowed_books.length > 1 ? 's' : ''}:</label>

                        <NMPDataTable 
                            withExport
                            progressPending={isFetching}
                            columns={tableColumns} 
                            data={reservation.borrowed_books}
                            selectableRows={false}
                            selectedRows={null}
                            conditionalStyle={[ 
                                {
                                    when: (row) => row.id > 0,
                                    style: (row) => { 
                                        return {
                                            opacity: 0,
                                            '--row-animation-delay': `${row.index * 0.2}s`,
                                            backgroundColor: (dayjs().diff(row.to_date) >= 0 && row.status === "EXPIRED") ? '#E60026' : 'white',
                                            color: (dayjs().diff(row.to_date) >= 0 && row.status === "EXPIRED") ? '#fff' : '#000'
                                        };
                                    },
                                },
                            ]}
                        />

                        {
                            modalIndex === 0 &&
                            <AModalViewBook 
                                id={modalOpenId}
                                data={modalData}
                                modalTitle="Book Details"
                                callbackFunction={() => {
                                    setIsModalOpen('NO');
                                    GetRequestInfo(false);
                                    setModalData(null);
                                    setModalIndex(null);
                                }}
                            />
                        }

                        {
                            modalIndex === 1 &&
                            <AModalUpdateBookRequest 
                                id={modalOpenId}
                                data={modalData}
                                modalTitle="Update Book Request"
                                callbackFunction={() => {
                                    setIsModalOpen('NO');
                                    GetRequestInfo(false);
                                    setModalData(null);
                                    setModalIndex(null);
                                }}
                            />
                        }
                    </>
            }
        </>
    )
}

export default ARequestInfo;