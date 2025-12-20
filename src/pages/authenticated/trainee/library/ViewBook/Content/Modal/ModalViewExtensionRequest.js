/* global $ */
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import DangerousRoundedIcon from '@mui/icons-material/DangerousRounded';
import DeleteIcon from '@mui/icons-material/Delete';
import { Chip } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import axios from 'axios';
import { useState } from "react";
import { useMediaQuery } from "react-responsive";
import { Link, useNavigate } from "react-router-dom";
import useDateFormat from "../../../../../../../hooks/useDateFormat";
import useGetToken from "../../../../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../../../../hooks/useSystemURLCon";
import ModalTemplate from "../../../../../components/ModalTemplate";

const ModalViewExtensionRequest = ({ id, data }) => {
    const { url, urlWithoutToken } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable, countDays } = useDateFormat();
    const navigate = useNavigate();




    const handleClose = () => {
        $(`#ModalViewExtensionRequest_${id}`).modal('hide');
    }

    const isMobile = useMediaQuery({ maxWidth: 768 });


    const [loadingId, setLoadingId] = useState(null);
    const [successId, setSuccessId] = useState(null);
    const [errorId, setErrorId] = useState(null);

    const ProcessRequest = async (id, res_id, book_id) => {
        try {
            setLoadingId(id);
            setSuccessId(null);
            setErrorId(null);

            const token = getToken('csrf-token');
            if (!token) {
                navigate('/access-denied');
                return;
            }
            const formData = new FormData();
            formData.append('book_res_id', data?.book_res_id);
            formData.append('book_reservation_id', res_id);
            formData.append('ext_book_id', book_id);

            const response = await axios.post(
                `${url}/libraries/requests/extension/cancel`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setSuccessId(id);
            setLoadingId(null);
            if (response.data) {
                console.log('Success:', response.data);
            }

        } catch (error) {
            setErrorId(id);
            setLoadingId(null);

            return console.error('Request failed:', error);

            if (error.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }

        }
    }


    return (
        <>
            <div>
                <ModalTemplate
                    id={`ModalViewExtensionRequest_${id}`}
                    size={'lg'}
                    bodyClassName={'bg-light m-1'}
                    headerClassName={'p-3'}
                    header={
                        <div className="modal-title text-bold">
                            Request For Extension
                        </div>
                    }

                    body={
                        <>
                            <div className="row">
                                {data?.ext_books?.map((req, index) => (
                                    <div key={req.id || index} className="col-xl-6 col-md-6 col-6 mb-4">
                                        <div className="list-group-item list-group-item-action border-0 py-3 h-100 p-1">
                                            <div className="flex-shrink-0 position-relative">
                                                <Link
                                                    target="_blank"
                                                    to={`${urlWithoutToken}/book-uploaded-files/image/${req?.book_photo || 'default.png'}`}
                                                    className="d-block"
                                                >
                                                    <div className="rounded overflow-hidden position-relative">
                                                        <img
                                                            src={`${urlWithoutToken}/book-uploaded-files/image/${req?.book_photo || 'default.png'}`}
                                                            alt={req?.book_title || 'Book cover'}
                                                            className="img-cover"
                                                            style={{ width: isMobile ? '100%' : '370px', height: 'auto', objectFit: 'cover' }}
                                                        />
                                                        <div className="position-absolute" style={{ bottom: '12px', left: '12px' }}>
                                                            <Chip
                                                                icon={<span className="material-icons-outlined" style={{ fontSize: '16px' }}>check_circle</span>}
                                                                label={<><span className='mt-3'>{req?.ext_status}</span></>}
                                                                size="small"
                                                                color="primary"
                                                                style={{
                                                                    fontWeight: '600',
                                                                    fontSize: '11px'
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </Link>
                                            </div>
                                            <div className="p-1"></div>
                                            <div className="flex-grow-1">
                                                <h6
                                                    className="fw-bold mb-1"
                                                    style={{ fontSize: isMobile ? "12px" : '' }}
                                                >
                                                    {req?.book_title || 'Untitled Book'}
                                                </h6>
                                            </div>
                                            <div className="row g-2">

                                                <div className="col-12 mb-3">
                                                    <div className="row align-items-center" style={{ fontSize: isMobile ? "12px" : '' }}>
                                                        <div className="col-12">
                                                            <strong className="text-bold text-black">Previous Reservation</strong>

                                                            <div className="d-flex flex-wrap align-items-center gap-1 ">
                                                                <span className="fw-semibold"> {formatDateToReadable(req?.book_reservation_from)}
                                                                </span>
                                                                <span className="p-1">-</span>
                                                                <span className="fw-semibold"> {formatDateToReadable(req?.current_to_date)}
                                                                </span>

                                                                <span className="ms-2">
                                                                    {countDays(req?.book_reservation_from, req?.current_to_date)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="col-12">
                                                    <div className="row align-items-center" style={{ fontSize: isMobile ? "12px" : '' }}>
                                                        <div className="col-12 col-md-9 mb-2 mb-md-0">
                                                            <div className="row align-items-center">
                                                                <div className="col-12 col-md-12 mb-2 mb-md-0">
                                                                    <strong className="text-bold">Requested Extension</strong>
                                                                </div>

                                                                <div className="col-12 col-md-12">
                                                                    <div className="d-flex flex-wrap align-items-center gap-2">
                                                                        <span className="text-muted">Until: </span>
                                                                        <span className="fw-semibold text-info ml-1">
                                                                            {formatDateToReadable(req?.ext_date_of_extension)}
                                                                        </span>
                                                                        <span className="ms-2">
                                                                            {countDays(req?.current_to_date, req?.ext_date_of_extension)}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {req?.ext_status === 'pending' &&
                                                            <div className="col-12 col-md-3 mt-3 mt-md-0" data-toggle="tooltip" data-placement="top" title="Delete Request">
                                                                <div className="d-flex justify-content-start justify-content-md-end align-items-end h-100">
                                                                    <IconButton
                                                                        onClick={() => {
                                                                            ProcessRequest(req?.book_id, req?.book_reservation_id, req?.ext_book_id);
                                                                        }}
                                                                        aria-label="delete"
                                                                        disabled={loadingId === req?.book_id || successId === req?.book_id || errorId === req?.book_id}
                                                                    >
                                                                        {loadingId === req?.book_id ? (
                                                                            <AutorenewRoundedIcon color='info' />
                                                                        ) : successId === req?.book_id ? (
                                                                            <CheckCircleRoundedIcon color='success' />
                                                                        ) : errorId === req?.book_id ? (
                                                                            <DangerousRoundedIcon color='error' />
                                                                        ) : (
                                                                            <DeleteIcon color='error' />
                                                                        )}
                                                                    </IconButton>
                                                                </div>
                                                            </div>
                                                        }
                                                    </div>
                                                </div>
                                            </div>

                                        </div>
                                    </div>
                                ))}
                            </div>

                        </>
                    }
                    footer={
                        <>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-1'></i> Close
                            </button>
                        </>
                    }
                />
            </div>
        </>
    )
}

export default ModalViewExtensionRequest
