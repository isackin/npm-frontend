import React, { useState } from 'react'
import { useParams } from 'react-router-dom';
import TabTemplate from '../../../../../components/TabTemplate';
import PageName from '../../../../../components/PageName';
import useCapitalizeEveryWord from '../../../../../../../hooks/useCapitalizeEveryWord';

const RRI = () => {
    const { type, trace_number } = useParams();
    const { CapitalizeEveryWord } = useCapitalizeEveryWord();
    const [tabId, setTabId] = useState(0);
    const [mainData, setMainData] = useState(null);

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Dormitory',
                    'last' : false
                },
                {
                    'name' : 'Requests',
                    'last' : false,
                },
                {
                    'name' : CapitalizeEveryWord(type),
                    'last' : false,
                    'address': `/welcome/admin/dormitory/requests/${type}`
                },
                {
                    'name' : 'View Request',
                    'last' : false
                },
                {
                    'name' : `Trace# ${trace_number}`,
                    'last' : true,
                    'address': `/welcome/admin/dormitory/requests/${type}/view/${trace_number}`
                },
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <TabTemplate 
                                tabId={tabId}
                                disabled={!mainData}
                                tabs={[
                                    {
                                        icon: "info",
                                        label: <>
                                            Request Details 
                                            {/* {(mainData && bookReservationCheck?.hasBooksNeedAction) ? <span className='material-icons-outlined ml-1 text-danger'>priority_high</span> : ''} */}
                                        </>,
                                        index: 0
                                    },
                                    {
                                        icon: "more_time",
                                        label: <>
                                            Extension 
                                            {/* {(mainData && bookReservationCheck?.hasPendingReservation) ? <span className='material-icons-outlined ml-1 text-danger'>priority_high</span> : ''} */}
                                        </>,
                                        index: 1
                                    },
                                    {
                                        icon: "chair",
                                        label: <>
                                            Requests 
                                            {/* {(mainData && bookReservationCheck?.hasPendingReservation) ? <span className='material-icons-outlined ml-1 text-danger'>priority_high</span> : ''} */}
                                        </>,
                                        index: 1
                                    },
                                    {
                                        icon: "payment",
                                        label: <>
                                            Fines 
                                            {/* {(mainData && bookReservationCheck?.hasPendingFines) ? <span className='material-icons-outlined ml-1 text-danger'>priority_high</span> : ''} */}
                                        </>,
                                        index: 2
                                    }

                                ]}
                                callbackFunction={(e) => setTabId(e)}
                            />

                            <div className="card border-0 shadow-0 bg-transparent elevation-0 rounded-0">
                                <div className="card-body p-0">
                                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        { tabId === 0 && '' }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        { tabId === 1 && '' }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 2} id={`simple-tabpanel-2`} aria-labelledby={`simple-tab-2`}>
                                        { tabId === 2 && '' }
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default RRI;