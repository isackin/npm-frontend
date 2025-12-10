import React, { useEffect, useState } from 'react'
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import { Checkbox, Tooltip } from '@mui/material';
import AModalViewBook from '../../../requests/view-request/components/AModalViewBook';
import './BookCard.css';
import { Link } from 'react-router-dom';

const BookCard = ({ selectedBook, book, processType, callbackFunction, modalCallbackFunction, ...props }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const [isModalOpen, setIsModalOpen] = useState('NO');

    const [bookDetails, setBookDetails] = useState(null);

    useEffect(() => {
        setBookDetails(['CHOOSE', 'VIEW'].includes(processType)  ? book : book.books);
    }, []);

    return (
        <>
            <div className={`card bookCard tableRow ${selectedBook.some((b) => b.id === bookDetails?.id) && processType === "CHOOSE" && 'selectedBook'}`} style={{ animationDelay: `0.${book.index}s` }}>
                { (!["AVAILABLE", "RECOMMENDED"].includes(bookDetails?.availabilityStatus) && processType === "CHOOSE") && <div className='bookInvalidCover text-center rounded'>
                    { bookDetails?.availabilityStatus }
                </div> }

                <div className='card-body p-0'>
                    <div className="segment">
                        <div className={`ribbonContainer ${bookDetails?.availabilityStatus !== "RECOMMENDED" && 'mt-2'}`}>
                            <div className="d-flex align-items-center justify-content-between">
                                <div>
                                    <span className={`ribbon bg-${bookDetails?.pdf_copy ? 'danger' : 'primary'} px-3 py-1 rounded-right`}>
                                        { bookDetails?.pdf_copy ? 'EBOOK' : 'PHYSICAL' }
                                    </span>

                                    {
                                        bookDetails?.availabilityStatus === "RECOMMENDED" &&
                                        <Tooltip title="Recommended">
                                            <img src="/system-images/a6d3d699-d750-44ae-9374-3f5db399757c_removalai_preview.png" height={40} className='mt-2' alt="" style={{ 
                                                filter: 'drop-shadow(0 10px 20px rgb(0, 0, 0))'
                                            }} /> 
                                        </Tooltip>
                                    }
                                </div>
                                
                                <div className='bg-white rounded-circle elevation-1 mr-2'>
                                    {
                                        ["CHOOSE", "REMOVE"].includes(processType) && <>
                                            {
                                                processType === 'CHOOSE'
                                                    ? <Checkbox 
                                                        title="Click to select"
                                                        className='p-1' 
                                                        disabled={!["AVAILABLE", "RECOMMENDED"].includes(bookDetails?.availabilityStatus)}
                                                        checked={selectedBook.some((b) => b.id === bookDetails?.id)}
                                                        onChange={(_, value) => {
                                                            if(["AVAILABLE", "RECOMMENDED"].includes(bookDetails?.availabilityStatus)) {
                                                                if(selectedBook.find((b) => b.id === bookDetails?.id)) {
                                                                    callbackFunction(selectedBook.filter((b) => b.id !== bookDetails?.id));
                                                                }

                                                                if(value === true) {
                                                                    callbackFunction(b => [...b, book]);
                                                                }
                                                            } else {
                                                                return alert(`ALREADY ${bookDetails?.availabilityStatus}`);
                                                            }
                                                        }} 
                                                    /> : ["PENDING", "APPROVED"].includes(book.status) 
                                                        ? <Link className='d-flex align-items-center p-1' onClick={() => callbackFunction()}>
                                                            <span title='Cancel Book' className="material-icons-outlined text-danger">cancel</span>
                                                        </Link> : (book.status === "RECEIVED" && bookDetails?.pdf_copy) 
                                                            ? <Link 
                                                                className='d-flex align-items-center p-1' 
                                                                target='_blank' 
                                                                to={`/welcome/admin/library/my-requests/view/${props.traceNumber}/view-ebook/${bookDetails?.id}`}
                                                            >
                                                                <span title='View Book' className="material-icons-outlined">launch</span>
                                                            </Link> : <></>
                                            }
                                        </>
                                    }
                                </div>
                                
                            </div>
                        </div>

                        <div data-toggle="modal" data-target={`#book_info_${bookDetails?.id}`} onClick={() => {
                            setIsModalOpen("YES");
                        }}>
                            <div className='text-center'>
                                <img className='rounded-top w-100' src={`${urlWithoutToken}/book-uploaded-files/image/${bookDetails?.photo}`} />
                            </div>

                            <div className='text-truncate my-2 px-3'>
                                <div className='row'>
                                    <div className="col-6 text-truncate text-bold">{ bookDetails?.catalog.title }</div>
                                    <div className="col-6 text-right text-truncate">
                                        <span className='px-2 border text-truncate py-1 genre rounded'>{ bookDetails?.catalog.genre.name }</span>
                                    </div>
                                    
                                </div>
                                { bookDetails?.catalog.description }

                                {
                                    processType === "REMOVE" &&
                                    <div className="w-100 text-bold d-flex align-items-center text-muted">
                                        <img className='mr-2' src='/system-images/15d4793a-150f-47e0-9a61-b8d0557d7ae5_removalai_preview.png' height={20} style={{ 
                                            transform: 'rotate(-5deg)',
                                            opacity: '0.5'
                                        }} /> 
                                        <span className='mt-2'>{ book.status }</span>
                                    </div>
                                }
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            {
                isModalOpen === "YES" &&
                <AModalViewBook 
                    id={bookDetails?.id}
                    data={bookDetails}
                    modalTitle={"Book Information"}
                    callbackFunction={() => {
                        modalCallbackFunction();
                        setIsModalOpen('NO');
                    }}
                />
            }
        </>
    )
}

export default BookCard;