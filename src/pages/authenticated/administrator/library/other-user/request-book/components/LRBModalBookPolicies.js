/* global $ */
import React, { useEffect } from 'react';
import ModalTemplate from '../../../../../components/ModalTemplate';

const LRBModalBookPolicies = ({ id, callbackFunction }) => {
    useEffect(() => {
        $(`#book_policies_${id}`).modal('show');
    }, []);

    const handleClose = () => {
        callbackFunction();
        $(`#book_policies_${id}`).modal('hide');
    }

    return (
        <>
            <ModalTemplate 
                id={`book_policies_${id}`}
                size={'md'}
                header={
                    <div className='modal-title text-bold'>📚 Book Borrowing Rules & Reminders</div>
                }
                bodyClassName={'px-4'}
                body={
                    <>
                        <div className="text-muted mb-2">
                            Please remember and abide by the following rules when borrowing any item from the library:
                        </div>

                        <div className='text-bold mt-2 mb-1'>1. Physical Books</div>
                        <ul>
                            <li> You must adhere strictly to the return date to avoid late fines. Failure to return on time will result in a penalty fee as outlined in the library policy.</li>
                            <li>Books must be returned free of any dents, water damage, marks, highlighting, or dog-eared pages.</li>
                            <li>Any significant damage will result in a monetary fine covering the repair or replacement cost of the item.</li>
                        </ul>

                        <div className='text-bold mt-2 mb-1'>2. Ebooks (Digital Copies)</div>
                        <ul>
                            <li>Digital copies are for personal viewing only. You are strictly prohibited from copying, distributing, printing, or sharing the digital file.</li>
                            <li>You are not permitted to take screenshots of the ebook content. This is considered unauthorized reproduction.</li>
                            <li>Access to the ebook will automatically expire on the due date.</li>
                        </ul>
                    </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-primary elevation-1' onClick={() => handleClose()}>
                            <i className='fas fa-thumbs-up mr-2'></i> Understood
                        </button>   
                    </>
                }
            />
        </>
    )
}

export default LRBModalBookPolicies;