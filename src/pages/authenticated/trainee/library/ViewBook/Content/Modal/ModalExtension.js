/* global $ */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useSystemURLCon from "../../../../../../../hooks/useSystemURLCon";

const Modal = ({ id, data }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const navigate = useNavigate();
    const [showMore, setShowMore] = useState([]);
    const handleClose = () => {
        $(`#ModalViewBook_${id}`).modal('hide');
    }
    useEffect(() => {
        if (data?.book_id) {
            setShowMore(s => [...s, {
                'book_id': data?.book_id,
                'show': true
            }]);
        }
    }, [data]);
    return (
        <>

            <div className="modal fade" data-backdrop="static" data-keyboard="false" id={`ModalViewBook_${id}`}>
                <div className="modal-dialog modal-lg modal-dialog-scrollable">
                    <div className="modal-content shadow rounded-0">
                        <div className="modal-header text-bold">
                            <div className="modal-title">
                                <div className="d-flex justify-content-between align-items-center w-100">
                                    <div className="mr-2">
                                        Book Details
                                    </div>
                                    <div>
                                        <span className="badge bg-primary">{data?.book_status}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-body bg-light px-4 pt-2">

                            {data ? (
                                <div className={`row pt-2`}>
                                    <div className="col-xl-4 mb-2 text-center">
                                        <img
                                            src={`${urlWithoutToken}/book-uploaded-files/image/${data?.book_photo || 'default.png'}`}
                                            className="img-fluid rounded shadow"
                                            alt={`book_alt_${data?.books_id || 'default'}`}
                                            style={{ height: '300px', objectFit: 'cover', width: '100%' }}
                                        />
                                    </div>

                                    <div className="col-xl-8">
                                        <div className="row" style={{ marginBottom: '10px' }}>
                                            <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                    Title <span>:</span>
                                                </div>
                                            </div>
                                            <div className="col-xl-8 col-md-6 col-sm-6 col-6">{data?.book_name || '--'}</div>
                                        </div>

                                        <div className="row" style={{ marginBottom: '10px' }}>
                                            <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                    Category <span>:</span>
                                                </div>
                                            </div>
                                            <div className="col-xl-8 col-md-6 col-sm-6 col-6">{data?.book_genre || '--'}</div>
                                        </div>

                                        <div className="row" style={{ marginBottom: '10px' }}>
                                            <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                    Author <span>:</span>
                                                </div>
                                            </div>
                                            <div className="col-xl-8 col-md-6 col-sm-6 col-6">{data?.book_author || '--'}</div>
                                        </div>

                                        <div className="row" style={{ marginBottom: '10px' }}>
                                            <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                    Language <span>:</span>
                                                </div>
                                            </div>
                                            <div className="col-xl-8 col-md-6 col-sm-6 col-6">{data?.book_language || '--'}</div>
                                        </div>

                                        <div className="row" style={{ marginBottom: '10px' }}>
                                            <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                    Edition <span>:</span>
                                                </div>
                                            </div>
                                            <div className="col-xl-8 col-md-6 col-sm-6 col-6">{data?.book_edition || '--'}</div>
                                        </div>

                                        <div className="row" style={{ marginBottom: '10px' }}>
                                            <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                    Bibliography <span>:</span>
                                                </div>
                                            </div>
                                            <div className="col-xl-8 col-md-6 col-sm-6 col-6">{data?.book_bibliography || '--'}</div>
                                        </div>

                                        {!data?.book_pdf &&
                                            <div className="row" style={{ marginBottom: '10px' }}>
                                                <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                    <div className="d-flex text-bold align-items-center justify-content-between">
                                                        <span> Available Copies</span> <span>:</span>
                                                    </div>
                                                </div>
                                                <div className="col-xl-8 col-md-6 col-sm-6 col-6">
                                                    <span className="text-bold">{data?.book_count} copies available</span>
                                                </div>
                                            </div>
                                        }
                                        <div className="row" style={{ marginBottom: '10px' }}>
                                            <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                    ISBN <span>:</span>
                                                </div>
                                            </div>
                                            <div className="col-xl-8 col-md-6 col-sm-6 col-6">{data?.book_isbn || '--'}</div>
                                        </div>
                                        <div className="row" style={{ marginBottom: '10px' }}>
                                            <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                <div className="d-flex text-bold align-items-center justify-content-between">
                                                    Unique Identifier <span>:</span>
                                                </div>
                                            </div>
                                            <div className="col-xl-8 col-md-6 col-sm-6 col-6">{data?.book_ui || '--'}</div>
                                        </div>


                                        {data?.book_recommendation && data?.book_recommendation.length > 0 &&
                                            <div className="row" style={{ marginBottom: '10px' }}>
                                                <div className="col-xl-4 col-md-6 col-sm-6 col-6">
                                                    <div className="d-flex text-bold align-items-center justify-content-between">
                                                        Recommendation <span>:</span>
                                                    </div>
                                                </div>
                                                <div className="col-xl-8 col-md-6 col-sm-6 col-6">{data?.book_recommendation.map((rec, _) => { return (<strong>({rec}) </strong>) }) || '--'}</div>
                                            </div>
                                        }
                                    </div>
                                    <div className="alert alert-light mt-3" style={{ lineHeight: '1.30' }}>
                                        <strong>Description: </strong>
                                        {data?.book_description}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center p-3">
                                    <p>No book data available</p>
                                </div>
                            )}
                        </div>

                        <div className='modal-footer py-1'>
                            <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                <i className='fas fa-times text-danger mr-1'></i> Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default ModalViewBook;