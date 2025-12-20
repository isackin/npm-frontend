import { Button, Chip } from '@mui/material';
import { useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { Link } from "react-router-dom";
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import ModalViewBook from '../Modal/ModalViewBook';

const ExtensionCard = ({ filteredBooks }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const [book_data, setBook_data] = useState();
    const [isModalOpen, setIsModalOpen] = useState();
    const [book_id, setBook_id] = useState();
    const isMobile = useMediaQuery({ maxWidth: 768 });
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
                                                className="col-6 col-sm-6 col-md-6 col-lg-4 col-xl-3 mb-3 mt-3">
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
                                                        <Link target="_blank" to={`${urlWithoutToken}/book-uploaded-files/image/${book?.book_photo || 'default.png'}`}>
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

                                                        {book?.book_flag === true && (
                                                            <div className="position-absolute" style={{ bottom: '12px', left: '12px' }}>
                                                                <Chip
                                                                    icon={<span className="material-icons-outlined" style={{ fontSize: '16px' }}>check_circle</span>}
                                                                    label="Unavailable"
                                                                    size="small"
                                                                    color="error"
                                                                    style={{
                                                                        fontWeight: '600',
                                                                        fontSize: '11px'
                                                                    }}
                                                                />
                                                            </div>
                                                        )}

                                                        <div className="position-absolute" style={{ top: '12px', left: '12px' }}>
                                                            <div className="position-relative d-inline-block">
                                                                <Chip
                                                                    label={
                                                                        <div className="d-flex align-items-center position-relative">
                                                                            <span>
                                                                                {book?.book_pdf !== null && book?.book_count <= 0 ? (
                                                                                    'PDF Only'
                                                                                ) : book?.book_count > 0 ? (
                                                                                    `${book?.book_count ?? 0} Available`
                                                                                ) : (
                                                                                    'Out of Stock'
                                                                                )}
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
                                                                        book?.book_count > 0
                                                                            ? "success"
                                                                            : book?.book_pdf !== null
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
                                                        <h6 className="card-title font-weight-bold mb-2"
                                                            style={{
                                                                fontSize: isMobile ? '12px' : '15px',
                                                                lineHeight: '1.4',
                                                                // height: '42px',
                                                                overflow: 'hidden',
                                                                display: '-webkit-box',
                                                                WebkitLineClamp: 2,
                                                                WebkitBoxOrient: 'vertical',
                                                                color: '#202124'
                                                            }}
                                                            title={book?.book_name || '--'}>
                                                            {book?.book_name || '--'}
                                                        </h6>

                                                        <div className="d-flex align-items-center mb-2">
                                                            <span className="material-icons-outlined text-muted" style={{ fontSize: isMobile ? '12px' : '16px' }}>person_outline</span>
                                                            <span className="text-truncate ml-2"
                                                                style={{ fontSize: isMobile ? '12px' : '13px', color: '#5f6368' }}>
                                                                {book?.book_author || '--'}
                                                            </span>
                                                        </div>

                                                        <div className="d-flex align-items-center mb-2">
                                                            <span className="material-icons-outlined text-muted" style={{ fontSize: isMobile ? '12px' : '16px' }}>category</span>
                                                            <span className="text-truncate ml-2"
                                                                style={{ fontSize: isMobile ? '12px' : '13px', color: '#5f6368' }}>
                                                                {book?.book_genre || '--'}
                                                            </span>
                                                        </div>

                                                        <p className="text-muted text-truncate mb-1"
                                                            style={{
                                                                fontSize: isMobile ? '10px' : '12px',
                                                                lineHeight: '1.5',
                                                                height: '20px',
                                                                overflow: 'hidden',
                                                                display: '-webkit-box',
                                                                WebkitLineClamp: 3,
                                                                WebkitBoxOrient: 'vertical'
                                                            }}>
                                                            {book?.book_description || '--'}
                                                        </p>

                                                        <div className="mt-auto pt-1" style={{ borderTop: '1px solid #e8eaed' }}>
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
export default ExtensionCard;