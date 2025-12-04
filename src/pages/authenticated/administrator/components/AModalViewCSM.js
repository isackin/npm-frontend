/* global $ */
import { useState } from 'react';
import ModalTemplate from '../../components/ModalTemplate';
import useDateFormat from '../../../../hooks/useDateFormat';
import { Checkbox } from '@mui/material';

const AModalViewCSM = ({ data, id, modalTitle, callbackFunction }) => {
    const { formatDateToReadable } = useDateFormat();

    const handleClose = () => {
        callbackFunction(false);
        $(`#view_csm_${id}`).modal('hide');
    }

    const CCs = (index, choice, isSelected) => {
        return (
            <div className={`alert mb-0 py-0 alert-${isSelected ? 'light text-bold' : 'default'}`} style={{ 
                zIndex: 9999,
                boxShadow: isSelected ? '2px 2px 2px 2px rgba(0, 0, 0, 0.04)' : 'none'
             }}>
                <Checkbox checked={isSelected} readOnly style={{ pointerEvents: 'none' }}/> <span className='ml-2'>{ index + '. ' + choice }</span>
            </div>
        );
    }
    
    const SQDOption = [
        'I am satisfied with the service that I availed.',
        'I spent a reasonable amount of time for my transaction.',
        'This office followed the transaction’s requirements and steps based on the information provided.',
        'The steps (including payment) I needed to do for my transaction were easy and simple.',
        'I easily found information about my transaction from the office or its website.',
        'I paid a reasonable amount of fees for my transaction.',
        'I feel the office was fair to everyone, or “walang palakasan”, during my transaction.',
        'I was treated courteously by the staff,and (if asked for help) the staff was helpful.',
        'I got what I needed from the government office, or (if denied) denial of request was sufficiently explained to me.'
    ];

    return (
        <>
            <ModalTemplate 
                rounded={false}
                id={`view_csm_${id}`}
                size={'xl'}
                bodyClassName={'px-4 py-4'}
                body={
                    <>
                        <span className='position-absolute text-muted'>Control No. { data.id }</span>

                        <div className="text-center">
                            <img src="/system-images/DEPARTMENT OF MIGRANT WORKERS (1).png" height={150} />
                            <h5 className='text-bold mt-3'>CLIENT SATISFACTORY MEASUREMENT</h5>
                        </div>

                        <div className='border mb-3 mt-4'>
                            <div className='row w-100 mx-0'> 
                                <div className='py-1 col-xl-2 text-bold bg-light border-right border-bottom'>Client Type</div>
                                <div className='py-1 col-xl-4 pl-3 border-right border-bottom'>
                                    { data.user.role } 
                                </div>
                                
                                <div className='py-1 col-xl-2 text-bold bg-light border-right border-bottom'>Date</div>
                                <div className='py-1 col-xl-4 pl-3 border-bottom'>
                                    { formatDateToReadable(data.created_at) } 
                                </div>
                            </div>

                            <div className='row w-100 mx-0'> 
                                <div className='py-1 col-xl-2 text-bold bg-light border-right'>Sex</div>
                                <div className='py-1 col-xl-4 pl-3 border-right'>
                                    { data.user.gender } 
                                </div>

                                <div className='py-1 col-xl-2 text-bold bg-light border-right'>Service</div>
                                <div className='py-1 col-xl-4 pl-3'>
                                    { data.service }. Ref#: { data.reference_id }
                                </div>
                            </div>
                        </div>

                        <div className='mt-3'>
                            <label>CC1. Which of the following best describes your awareness of a CC?</label>
                            <div className='w-100 mb-1 rounded py-2'>
                                { CCs(1, "I know what a CC is and I saw this office’s CC", data.cc1 === 1) }
                                { CCs(2, "I know what a CC is but I did NOT see this office’s CC.", data.cc1 === 2) }
                                { CCs(3, "I learned of the CC only when I saw this office’s CC.", data.cc1 === 3) }
                                { CCs(4, "I do not know what a CC is and I did not see one in this office.", data.cc1 === 4) }
                            </div>

                            <label>CC2. If aware of CC (answered 1-3 in CC1), would you say that the CC of this office was…?</label>
                            <div className='w-100 mb-1 rounded py-2'>
                                { CCs(1, "Easy to see.", data.cc2 === 1) }
                                { CCs(2, "Somewhat easy to see.", data.cc2 === 2) }
                                { CCs(3, "Difficult to see.", data.cc2 === 3) }
                                { CCs(4, "Not visible at all.", data.cc2 === 4) }
                                { CCs(5, "N/A.", data.cc2 === 5) }
                            </div>

                            <label>CC3. If aware of CC (answered codes 1-3 in CC1), how much did the CC help you in your transaction?</label>
                            <div className='w-100 py-2'>
                                { CCs(1, "Helped very much.", data.cc3 === 1) }
                                { CCs(2, "Somewhat helped.", data.cc3 === 2) }
                                { CCs(3, "Did not help.", data.cc3 === 3) }
                                { CCs(4, "N/A.", data.cc3 === 4) }
                            </div>

                            <div className='w-100 mt-3 table-responsive'>
                                <table className='table table-sm table-bordered table-striped'>
                                    <thead>
                                        <tr>
                                            <th className='text-center' style={{ width: '300px' }}></th>
                                            <th className='text-center'>Strong Disagree</th>
                                            <th className='text-center'>Disagree</th>
                                            <th className='text-center'>Neither Agree nor Disagree</th>
                                            <th className='text-center'>Agree</th>
                                            <th className='text-center'>Strongly Agree</th>
                                            <th className='text-center'>Not Applicable</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {
                                            SQDOption.map((sqd, index) => {
                                                const propertyKey = `sqd${index}`;

                                                return <tr key={index}>
                                                    <td><strong>SQD{index}.</strong> { sqd }</td>
                                                    <td className='text-center' style={{ verticalAlign: 'middle', pointerEvents: 'none' }}>{ data[propertyKey] === 1 && <Checkbox checked /> }</td>
                                                    <td className='text-center' style={{ verticalAlign: 'middle', pointerEvents: 'none' }}>{ data[propertyKey] === 2 && <Checkbox checked /> }</td>
                                                    <td className='text-center' style={{ verticalAlign: 'middle', pointerEvents: 'none' }}>{ data[propertyKey] === 3 && <Checkbox checked /> }</td>
                                                    <td className='text-center' style={{ verticalAlign: 'middle', pointerEvents: 'none' }}>{ data[propertyKey] === 4 && <Checkbox checked /> }</td>
                                                    <td className='text-center' style={{ verticalAlign: 'middle', pointerEvents: 'none' }}>{ data[propertyKey] === 5 && <Checkbox checked /> }</td>
                                                    <td className='text-center' style={{ verticalAlign: 'middle', pointerEvents: 'none' }}>{ data[propertyKey] === 6 && <Checkbox checked /> }</td>
                                                </tr>
                                            })
                                        }
                                    </tbody>
                                </table>
                            </div>

                            <div className="mt-1">
                                <label>Suggestions on how we can further improve our services (optional):</label>
                                <div className="bg-light rounded p-3">
                                    { data.suggestion ?? '--' }
                                </div>
                            </div>
                        </div>
                    </>
                }
                footer={
                    <button type='button' className='btn btn-default elevation-1 mr-2' onClick={() => handleClose()}>
                        <i className='fas fa-times text-danger mr-2'></i> Close
                    </button>
                }
            />
        </>
    )
}

export default AModalViewCSM;