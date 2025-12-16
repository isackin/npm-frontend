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
// import ProfilePictureWithOnLoad from '../../../components/ProfilePictureWithOnLoad';
import ModalAddBookCopy from './components/ModalAddBookCopy';
import {QRCodeSVG} from 'qrcode.react';
import ModalViewBookCopyQr from './components/ModalViewBookCopyQr';

const AViewBookCopy = ({ book_id, canAdd }) => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [bookCopies, setBookCopies] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const { echoInstance } = useEchoBroadcast();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);
    

    useEffect(() => {
        GetBookCopy(true);
        return () => {};
    }, []);
    
    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-library-updates"; 
            echoInstance.private(channelName).listen('BELibrary', (_) => isModalOpen === "NO" && GetBookCopy(false));
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance, isModalOpen]);

    const GetBookCopy = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/books/get_book_info/get_copies/${book_id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const processedData = response.data.bookCopies.map((item, index) => item.id ? { ...item, 'index': index } : item);
            setBookCopies(processedData);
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
            name: "QR",
            // cell: (row) => <ProfilePictureWithOnLoad src={`${urlWithoutToken}/qr/book/${row.qr}`} alt={`book_alt_${row.id}`} isRounded={false} />,
            cell: (row) => <div className='p-1 elevation-1' onClick={() => {
                setIsModalOpen('YES');
                setModalOpenId(row.id);
                setModalData(row);
                setModalIndex(2);
            }} data-toggle="modal" data-target={`#view_book_copy_qr_${row.id}`}>
                <QRCodeSVG size={25} value={row.id} />
            </div>,
            ignoreRowClick: true,
            width: "80px",
            style: { whiteSpace: "nowrap" },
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
                return row.has_data_count === 0 && <>
                    <button type="button" data-toggle="modal" onClick={() => {
                        setIsModalOpen('YES');
                        setModalOpenId(row.id);
                        setModalIndex(1);
                    }} disabled={row.has_data_count > 0} data-target={`#data_row_${row.id}`} className={`btn btn-default btn-sm`}>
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
                    modalTitle={`Remove Book Copy`}
                    url={`${url}/admin/books/get_book_info/remove_copy`}
                    message="Are you sure you want to remove this book copy? This cannot be undone."
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetBookCopy(false);
                        setModalData(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                modalIndex === 2 &&
                <ModalViewBookCopyQr
                    id={modalOpenId}
                    modalTitle={`Book Copy Qr`}
                    data={modalData}
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetBookCopy(false);
                        setModalData(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                (modalIndex === 0 && canAdd) &&
                <ModalAddBookCopy
                    data={modalData}
                    id={modalOpenId}
                    modalTitle={`Add Book Copy`}
                    callbackFunction={() => {
                        setIsModalOpen('NO');
                        GetBookCopy(false);
                        setModalData(null);
                        setModalIndex(null);
                    }}
                />
            }

            {
                canAdd &&
                <button data-toggle="modal" data-target={`#add_book_copy_0`} onClick={() => {
                    setIsModalOpen('YES');
                    setModalData(book_id);
                    setModalIndex(0);
                    setModalOpenId(0);
                }} className="btn btn-primary btn-sm elevation-1 mb-2">
                    Add Copies
                </button>
            }

            {
                isFetching
                    ? <SkeletonLoader onViewMode="update" />
                    : bookCopies.length > 0
                        ? <NMPDataTable 
                            withExport
                            progressPending={isFetching}
                            columns={tableColumns} 
                            data={bookCopies}
                            selectableRows={false}
                            selectedRows={null}
                        /> : <NoDataFound message="No book copies yet." />
            }
        </>
    )
}

export default AViewBookCopy;