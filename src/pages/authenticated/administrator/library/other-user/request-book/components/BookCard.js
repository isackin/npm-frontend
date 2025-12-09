import React, { useState } from 'react'
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import { Checkbox } from '@mui/material';
import AModalViewBook from '../../../requests/view-request/components/AModalViewBook';
import './BookCard.css';

const BookCard = ({ selectedBook, book, processType, callbackFunction, modalCallbackFunction }) => {
    const { url, urlWithoutToken } = useSystemURLCon();
    const [isModalOpen, setIsModalOpen] = useState('NO');

    return (
        <>
            <div className={`card bookCard tableRow ${selectedBook.some((b) => b.id === book.id) && 'selectedBook'}`} style={{ animationDelay: `0.${book.index}s` }}>
                { book.availabilityStatus !== "AVAILABLE" && <div className='bookInvalidCover text-center rounded'>
                    { book.availabilityStatus }
                </div> }

                <div className='card-body p-0'>
                    <div className="segment">
                        <span className={`ribbon bg-${book.pdf_copy ? 'danger' : 'primary'} px-3`}>{ book.pdf_copy ? 'EBOOK' : 'PHYSICAL' }</span>
                        
                        <div className="middle2">
                            <div className='bg-white rounded-circle elevation-1'>
                                {
                                    processType === 'CHOOSE'
                                        ? <Checkbox 
                                            title="Click to select"
                                            className='p-2' 
                                            disabled={book.availabilityStatus !== "AVAILABLE"}
                                            checked={selectedBook.some((b) => b.id === book.id)}
                                            onChange={(_, value) => {
                                                if(book.availabilityStatus === "AVAILABLE") {
                                                    if(selectedBook.find((b) => b.id === book.id)) {
                                                        callbackFunction(selectedBook.filter((b) => b.id !== book.id));
                                                    }

                                                    if(value === true) {
                                                        callbackFunction(b => [...b, book]);
                                                    }
                                                } else {
                                                    return alert(`ALREADY ${book.availabilityStatus}`);
                                                }
                                            }} 
                                        /> : <>
                                        
                                        </>
                                }
                                
                            </div>
                        </div>

                        <div data-toggle="modal" data-target={`#book_info_${book.id}`} onClick={() => {
                            setIsModalOpen("YES");
                        }}>
                            <div className='text-center'>
                                <img className='img-fluid rounded-top' src={`${urlWithoutToken}/book-uploaded-files/image/${book.photo}`} />
                            </div>

                            <div className='text-truncate my-2 px-3'>
                                <div className='row'>
                                    <div className="col-6 text-truncate text-bold">{ book.catalog.title }</div>
                                    <div className="col-6 text-right">
                                        <span className='px-2 border text-truncate py-1 genre rounded'>{ book.catalog.genre.name }</span>
                                    </div>
                                    
                                </div>
                                { book.catalog.description }
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            {
                isModalOpen === "YES" &&
                <AModalViewBook 
                    id={book.id}
                    data={book}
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