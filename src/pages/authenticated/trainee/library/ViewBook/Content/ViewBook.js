import { Button } from "@mui/material";
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useGetToken from '../../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import NoDataFound from "../../../../components/NoDataFound";
import SkeletonLoader from "../../../../components/SkeletonLoader/SkeletonLoader";
import TModalCancelRequest from "../../components/TModalCancelRequest";
import CsmModal from './../../../../components/CsmModal';
import RequestCard from "./Card/RequestCard";




const ViewBook = ({ type, id }) => {

    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    const [bookReservation, setBookReservation] = useState([]);
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const [request_id, setRequest_id] = useState();
    const [dataRequest, setDataRequest] = useState();
    const [modalIndex, setModalIndex] = useState(null);

    const GetRequests = async (isInitialLoad) => {
        try {
            setLoading(isInitialLoad);
            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/libraries/request/details`, {
                'type': type,
                'trace_number': id
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.status === 200) {
                setBookReservation(response.data.data || []);
            }

        } catch (error) {

            return console.log(error);
            setBookReservation([]);


            if (error?.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        GetRequests(true);
        return () => { };
    }, []);

    return (
        <>
            {loading
                ? <SkeletonLoader onViewMode="update" />
                : Array.isArray(bookReservation) && bookReservation.length > 0
                    ?
                    <div className="container-fluid">
                        <div className="row">

                            <div className="col-xl-12">
                                <div className="card">
                                    <div className="card-header text-black" style={{ backgroundColor: '#deeaee' }}>
                                        <strong className="mb-0">Request Details</strong>
                                    </div>
                                    <div className="card-body">
                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <div className="d-flex align-items-center border-bottom pb-2">
                                                    <strong className="fw-bold text-muted me-2" style={{ minWidth: '180px' }}>Request ID:</strong>
                                                    <span className="">{bookReservation[0]?.request_id}</span>
                                                </div>
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <div className="d-flex align-items-center border-bottom pb-2">
                                                    <strong className="fw-bold text-muted me-2" style={{ minWidth: '180px' }}>Request Status:</strong>
                                                    <strong>
                                                        {bookReservation[0]?.request_status}
                                                    </strong>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <div className="d-flex align-items-center border-bottom pb-2">
                                                    <strong className="fw-bold text-muted me-2" style={{ minWidth: '180px' }}>Trace Number:</strong>
                                                    <span className="text-primary fw-medium">{bookReservation[0]?.request_trace_number}</span>
                                                </div>
                                            </div>
                                            <div className="col-md-3 mb-3">
                                                <div className="d-flex align-items-center border-bottom pb-2">
                                                    <strong className="fw-bold text-muted me-2" style={{ minWidth: '180px' }}>Request Type:</strong>
                                                    <strong className="">{bookReservation[0]?.request_type}</strong>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-xl-12 mb-3">
                                            <div className="d-flex align-items-center">
                                                <strong className="fw-bold text-muted" style={{ minWidth: '180px' }}>CSM:</strong>
                                                {(bookReservation[0]?.request_status === "FOR CSM") ? (
                                                    <>
                                                        <Button
                                                            variant="contained"
                                                            size="small"
                                                            color="secondary"
                                                            onClick={() => {
                                                                setIsModalOpen(true);
                                                                setModalIndex(3);
                                                                setRequest_id(bookReservation[0]?.request_id);
                                                            }}
                                                            data-toggle="modal"
                                                            data-target={`#CSM_${bookReservation[0]?.request_id}`}
                                                        >
                                                            <span className="material-icons-outlined mr-2" style={{ fontSize: '18px' }}>edit</span>
                                                            CSM Form
                                                        </Button>
                                                    </>
                                                ) : bookReservation[0]?.csm !== null && bookReservation[0]?.request_status === "COMPLETED" ? (
                                                    <>
                                                        <Button
                                                            variant="contained"
                                                            size="small"
                                                            color="error"
                                                            onClick={() => {
                                                                setIsModalOpen(true);
                                                                setModalIndex(3)
                                                                setRequest_id(bookReservation[0]?.request_id)
                                                            }}
                                                            data-toggle="modal"
                                                            data-target={`#CSM_${bookReservation[0]?.request_id}`}
                                                        >
                                                            <span className="material-icons-outlined mr-2" style={{ fontSize: '18px' }}>edit</span>
                                                            View CSM Form
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <strong className="">--No CSM--</strong>
                                                )}
                                                <CsmModal
                                                    id={bookReservation[0]?.request_id}
                                                    service="library"
                                                    answer={bookReservation[0]?.csm}
                                                    callbackFunction={() => {
                                                        GetRequests(false);
                                                        setRequest_id(null);
                                                        setDataRequest(null);
                                                        setIsModalOpen(false);
                                                        setModalIndex(null);
                                                    }}
                                                />
                                            </div>
                                        </div>


                                        <div className="row">
                                            <div className="col-12 mb-3">
                                                <div className="d-flex">
                                                    <strong className="fw-bold text-muted me-2" style={{ minWidth: '180px' }}>Purpose:</strong>
                                                    <div className="flex-grow-1">
                                                        <div className="border rounded p-3 bg-light">
                                                            {bookReservation[0]?.request_purpose}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {bookReservation[0]?.requested_books.filter(book => book?.book_status === "PENDING").length > 0 &&
                                    <div className="row">
                                        <div className="col-md-12 mb-3">
                                            <div className="d-flex align-items-center pb-2">
                                                <Button
                                                    variant="contained"
                                                    color="error"
                                                    size="small"
                                                    data-toggle='modal'
                                                    data-target={`#cancel_request_${bookReservation[0]?.request_id}`}
                                                    onClick={() => {
                                                        setRequest_id(bookReservation[0]?.request_id);
                                                        setDataRequest(bookReservation[0]);
                                                        setIsModalOpen(true);
                                                        setModalIndex(1);
                                                    }}
                                                >
                                                    View CancelLable Books
                                                </Button>
                                                {modalIndex === 1 &&
                                                    <TModalCancelRequest
                                                        id={request_id}
                                                        data={dataRequest}
                                                        dataReference={dataRequest}
                                                        callbackFunction={() => {
                                                            GetRequests(false);
                                                            setRequest_id(null);
                                                            setDataRequest(null);
                                                            setIsModalOpen(false);
                                                            setModalIndex(null);
                                                        }}
                                                        from="TABLE"
                                                    />
                                                }
                                            </div>
                                        </div>
                                    </div>
                                }
                            </div>
                        </div>
                        {/* card */}
                        <RequestCard
                            trace_number={bookReservation[0]?.request_trace_number}
                            filteredBooks={bookReservation[0]?.requested_books}
                        />
                    </div>
                    : <NoDataFound message="No book request yet." />
            }
        </>

    )
}

export default ViewBook;
