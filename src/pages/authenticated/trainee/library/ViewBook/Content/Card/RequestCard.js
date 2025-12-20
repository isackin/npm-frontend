import { Button, Chip } from '@mui/material';
import { useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { Link } from "react-router-dom";
import useDateFormat from '../../../../../../../hooks/useDateFormat';
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import ModalViewBook from '../Modal/ModalViewBook';

const RequestCard = ({ filteredBooks, trace_number }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const [book_data, setBook_data] = useState();
    const [isModalOpen, setIsModalOpen] = useState();
    const [book_id, setBook_id] = useState();
    const isMobile = useMediaQuery({ maxWidth: 768 });
    const { formatDateToReadable, countDays } = useDateFormat();

    return (
        <>
            <ModalViewBook
                id={book_id}
                data={book_data}
            />
            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border-0 elevation-0">
                                <div className="card-body p-1">
                                    <div className="row mt-2">
                                        {Array.isArray(filteredBooks) && filteredBooks.length > 0 ? filteredBooks?.map((book) => (
                                            <div
                                                data-toggle="tooltip"
                                                data-placement="top"
                                                title={`${book?.book_recommended && book.book_recommended.length > 0 ? "This Module is Recommended Based on your Training" : ""}`} key={book.book_id}
                                                className="col-6 col-sm-6 col-md-6 col-lg-4 col-xl-3 mb-3 mt-3 ">
                                                <div className="card h-100 border-0 shadow-md" style={{ borderRadius: '4px', overflow: 'hidden', transition: 'transform 0.2s, box-shadow 0.2s' }}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.transform = 'translateY(-4px)';
                                                        e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.transform = 'translateY(0)';
                                                        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.12)';
                                                    }}>

                                                    <div className="position-relative" style={{ height: '280px', backgroundColor: '#f8f9fa' }}>
                                                        <Link target="_blank"
                                                            to={book?.book_pdf
                                                                ? `/welcome/trainee/library/view/pdf/${trace_number}/${book?.book_id}`
                                                                : `${urlWithoutToken}/book-uploaded-files/image/${book?.book_photo}`
                                                            }>
                                                            <img
                                                                src={`${urlWithoutToken}/book-uploaded-files/image/${book?.book_photo || 'default.png'}`}
                                                                alt={book?.book_title || 'Book cover'}
                                                                className="w-100 h-100"
                                                                style={{
                                                                    objectFit: 'cover',
                                                                    cursor: 'pointer'
                                                                }}
                                                            />
                                                        </Link>

                                                        <div className="position-absolute" style={{ top: '12px', left: '12px' }}>
                                                            <div className="position-relative d-inline-block">
                                                                <Chip
                                                                    label={
                                                                        <div className="d-flex align-items-center position-relative">
                                                                            <span>
                                                                                {book?.book_status}
                                                                            </span>

                                                                            {book?.book_recommended && book.book_recommended.length > 0 && (
                                                                                <span className="text-warning material-icons-outlined ml-2"
                                                                                    style={{ fontSize: '18px' }}>
                                                                                    workspace_premium
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    }
                                                                    size="small"
                                                                    color={
                                                                        book?.book_status === "COMPLETED"
                                                                            ? "success"
                                                                            : book?.book_status === "EXTENDING"
                                                                                ? "info"
                                                                                : "error"
                                                                    }
                                                                    style={{
                                                                        fontWeight: '600',
                                                                        fontSize: '11px',
                                                                        padding: '4px 8px'
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>


                                                    </div>

                                                    <div className="card-body d-flex flex-column" style={{ backgroundColor: '#ffffff' }}>
                                                        <div className='d-flex align-items-center'>
                                                            <h6 className="card-title font-weight-bold mb-2 mr-2"
                                                                style={{
                                                                    fontSize: isMobile ? '12px' : '15px',
                                                                    lineHeight: '1.4',
                                                                    overflow: 'hidden',
                                                                    display: '-webkit-box',
                                                                    WebkitLineClamp: 2,
                                                                    WebkitBoxOrient: 'vertical',
                                                                    color: '#202124'
                                                                }}
                                                                title={book?.book_name || '--'}>
                                                                {book?.book_name || '--'}
                                                            </h6>
                                                            <small>{book?.book_pdf == null ? "Physical Book" : 'E-Book'}</small>
                                                        </div>
                                                        <div className="d-flex align-items-center mb-2">
                                                            <span className="material-icons-outlined text-muted" style={{ fontSize: isMobile ? '12px' : '16px' }}>badge</span>
                                                            <span className="text-truncate ml-2"
                                                                style={{ fontSize: isMobile ? '12px' : '13px', color: '#5f6368' }}>
                                                                {book?.book_ui || 'E-Book'}
                                                            </span>
                                                        </div>

                                                        <div className="d-flex align-items-center mb-2">
                                                            <span className="material-icons-outlined text-muted" style={{ fontSize: isMobile ? '12px' : '16px' }}>calendar_month</span>
                                                            <span className="text-truncate ml-2"
                                                                style={{ fontSize: isMobile ? '12px' : '13px', color: '#5f6368' }}>
                                                                {formatDateToReadable(book?.book_from)} ● {formatDateToReadable(book?.book_to)}{countDays(book?.book_from, book?.book_from)}
                                                            </span>
                                                        </div>

                                                        <div className="mt-auto pt-1">
                                                            <div className="row no-gutters">
                                                                <div className="col pl-2">
                                                                    <Button
                                                                        variant="contained"
                                                                        fullWidth
                                                                        size="medium"
                                                                        data-toggle="modal"
                                                                        data-target={`#ModalViewBook_${book?.book_id}`}
                                                                        onClick={() => {
                                                                            setBook_id(book?.book_id);
                                                                            setBook_data(book);
                                                                            setIsModalOpen(true);
                                                                        }}
                                                                        style={{
                                                                            textTransform: 'none',
                                                                            fontWeight: '600',
                                                                            borderRadius: '8px',
                                                                            fontSize: isMobile ? '10px' : '13px',
                                                                            height: isMobile ? '30px' : '40px',
                                                                            boxShadow: 'none'
                                                                        }}
                                                                    >
                                                                        View Details
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )) : null}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div >
            </section >
        </>
    )
}
export default RequestCard;