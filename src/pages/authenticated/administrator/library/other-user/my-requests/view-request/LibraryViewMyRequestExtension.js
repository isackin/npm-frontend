import { useEffect, useState } from "react";
import TablePaginationTemplate from "../../../../../components/TablePaginationTemplate";
import useGetToken from "../../../../../../../hooks/useGetToken";
import useDateFormat from "../../../../../../../hooks/useDateFormat";
import useSystemURLCon from "../../../../../../../hooks/useSystemURLCon";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import SkeletonLoader from "../../../../../components/SkeletonLoader/SkeletonLoader";
import NoDataFound from "../../../../../components/NoDataFound";
import useGetCurrentUser from "../../../../../../../hooks/useGetCurrentUser";
import AModalSubmitExtensionRequest from "./components/AModalSubmitExtensionRequest";
import useShowSubmitLoader from "../../../../../../../hooks/useShowSubmitLoader";
import useShowToaster from "../../../../../../../hooks/useShowToaster";

const LibraryViewMyRequestExtension = ({ libraryId, canRequest, mainData }) => {
    const [isFetching, setIsFetching] = useState(true);
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable, countDays } = useDateFormat();
    const { url } = useSystemURLCon();
    const navigate = useNavigate();

    const [filteredRequests, setFilteredRequests] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);
    const { userData } = useGetCurrentUser();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    
    const SaveChanges = async (id) => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`update_book_reservation_request_toast_${id}`);
            setMethod('UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('status', "CANCELLED");
            formData.append('documentId', id);

            const response = await axios.post(`${url}/admin/books/get_book_reservation/update_extension_request`, formData, {
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setProgress(percent);
                    }
                },
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch(error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            setShowLoader(false);
        }
    }

    const ExtensionCard = (content, index) => {
        return <>
            <div className="card tableRow" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="card-header border-bottom py-3 border-light">
                    <div className="d-flex align-items-center justify-content-between">
                        CTRL#: { content.id }

                        { 
                            content.status === "PENDING" &&
                            <Link to="#" className="border rounded-circle shadow-sm d-flex p-1 mt-4 middle" onClick={() => {
                                let conf = window.confirm("Are you sure you want to cancel this extension request? This cannot be undone.");

                                if(conf === true) {
                                    SaveChanges(content.id);
                                }
                            }}>
                                <span className="material-icons-outlined text-danger">cancel</span>
                            </Link>
                        }
                    </div>
                </div>

                <div className="card-body py-2">
                    <div className="row">
                        <div className="col-xl-12">
                            <div className="text-bold text-muted">Initial Date</div>
                        </div>

                        <div className="col-xl-12">
                            <div>{`${formatDateToReadable(content.library.from_date)} to ${formatDateToReadable(content.last_main_date)} ${countDays(content.library.from_date, content.last_main_date)}`}</div>
                        </div>
                    </div>

                    <div className="row mt-1">
                        <div className="col-xl-12">
                            <div className="text-bold text-muted">Target</div>
                        </div>

                        <div className="col-xl-12">
                            <div>{`${formatDateToReadable(content.date_of_extension)} ${countDays(content.last_main_date, content.date_of_extension, ' additional')}`}</div>
                        </div>
                    </div>

                    <div className="row mt-1">
                        <div className="col-xl-12">
                            <div className="text-bold text-muted">Purpose</div>
                        </div>

                        <div className="col-xl-12">
                            <div className="text-truncate">{ content.purpose }</div>
                        </div>
                    </div>

                    <div className="w-100 text-bold d-flex align-items-center text-muted">
                        <img className='mr-2' src='/system-images/15d4793a-150f-47e0-9a61-b8d0557d7ae5_removalai_preview.png' height={20} style={{ 
                            transform: 'rotate(-5deg)',
                            opacity: '0.5'
                        }} /> 
                        <span className='mt-2'>{ content.status }</span>
                    </div>
                </div>
            </div>
        </>
    }

    const GetExtensionRequest = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/books/get_book_reservation/get_extension_request`, {
                'libraryId': libraryId,
                'userId': userData?.id
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setFilteredRequests(response.data.extensionRequests);
        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        } finally {
            setIsFetching(false);
        }
    }

    useEffect(() => {
        if(userData) {
            GetExtensionRequest(true);
            return () => {};
        }
    }, [libraryId, userData]);

    return (
        <>
            <Toast callbackFunction={() => GetExtensionRequest(false)} />
            <SubmitLoadingAnim cls='loader' place='IN' />

            {
                modalIndex === 0 &&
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

            <div className="card border-0 shadow-none m-0 bg-transparent">
                <div className="card-header border-0 bg-white rounded-bottom shadow-sm">
                    <button data-toggle="modal" data-target={`#submit_library_extension_${libraryId}`} onClick={() => {
                        setIsModalOpen('YES');
                        setModalData(mainData);
                        setModalIndex(0);
                        setModalOpenId(libraryId);
                    }} className="btn btn-primary btn-sm elevation-1" disabled={isFetching || !canRequest || filteredRequests.find((request) => request.status === "PENDING")}>
                        Request Extension
                    </button>
                </div>

                <div className="card-body px-0 pt-3">
                    {
                        isFetching
                            ? <SkeletonLoader onViewMode={'update'} />
                            : filteredRequests.length > 0
                                ? <>
                                    <div className="row">
                                        {
                                            filteredRequests.map((request, index) => (
                                                <div className="col-xl-3" key={index}>
                                                    { ExtensionCard(request, index) }
                                                </div>
                                            ))
                                        }
                                    </div>

                                    <TablePaginationTemplate 
                                        dataset={filteredRequests} 
                                        labelRowsPerPage={"Requests per page:"} 
                                        callbackFunction={(e) => {
                                            setRowsPerPage(e.rows);
                                            setPage(e.page);
                                        }} 
                                    />
                                </> : <NoDataFound message={'No requests found.'} />
                    }
                </div>
            </div>
        </>
    )
}

export default LibraryViewMyRequestExtension;