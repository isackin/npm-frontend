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
import AModalViewExtensionRequest from "./components/AModalViewExtensionRequest";

const LibraryViewMyRequestExtension = ({ mainData }) => {
    const [isFetching, setIsFetching] = useState(true);
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable } = useDateFormat();
    const { url } = useSystemURLCon();
    const navigate = useNavigate();

    const [filteredRequests, setFilteredRequests] = useState([]);
    const [booksThatCanExtend, setBooksThatCanExtend] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);
    const { userData } = useGetCurrentUser();

    const [modalOpenId, setModalOpenId] = useState(0);
    const [modalIndex, setModalIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState('NO');
    const [modalData, setModalData] = useState(null);

    const ExtensionCard = (content, index) => {
        return <>
            <div className="card tableRow" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="card-header border-bottom py-3 border-light">
                    <div className="d-flex align-items-center justify-content-between">
                        CTRL#: { content.id }

                        <Link to="#" data-toggle="modal" data-target={`#view_library_extension_${index}`} onClick={() => {
                            setIsModalOpen('YES');
                            setModalData(content);
                            setModalIndex(1);
                            setModalOpenId(index);
                        }} className="border rounded-circle shadow-sm d-flex p-1 mt-4 middle">
                            <span className="material-icons-outlined">launch</span>
                        </Link>
                    </div>
                </div>

                <div className="card-body py-2">
                    <div className="row">
                        <div className="col-xl-12">
                            <div className="text-bold text-muted">Purpose</div>
                        </div>

                        <div className="col-xl-12">
                            <div className="text-truncate">{ content.purpose }</div>
                        </div>
                    </div>

                    <div className="row mt-1">
                        <div className="col-xl-12">
                            <div className="text-bold text-muted">Requested on</div>
                        </div>

                        <div className="col-xl-12">
                            <div className="text-truncate">{ formatDateToReadable(content.created_at, true) }</div>
                        </div>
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
                'libraryId': mainData.libraryId,
                'userId': mainData.userId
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
            await GetBooksThatCanExtend();
        }
    }

    const GetBooksThatCanExtend = async () => {
        try {

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/books/get_book_reservation/get_books_that_can_extend`, {
                'libraryId': mainData.libraryId,
                'userId': mainData.userId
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
        if(mainData) {
            GetExtensionRequest(true);
            return () => {};
        }
    }, [mainData]);

    return (
        <>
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

            {
                modalIndex === 1 &&
                <AModalViewExtensionRequest 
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
                    <button data-toggle="modal" data-target={`#submit_library_extension_0`} onClick={() => {
                        setIsModalOpen('YES');
                        setModalData(booksThatCanExtend);
                        setModalIndex(0);
                        setModalOpenId(0);
                    }} className="btn btn-primary btn-sm elevation-1" disabled={isFetching || booksThatCanExtend.length <= 0}>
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
                                        rowsPerPage={rowsPerPage}
                                        page={page}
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