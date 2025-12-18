import { useParams } from 'react-router-dom';
import PageName from '../../../../../components/PageName';
import { useEffect, useState } from 'react';
import TabTemplate from '../../../../../components/TabTemplate';
import LibraryViewMyRequest from './LibraryViewMyRequest';
import LibraryViewMyRequestExtension from './LibraryViewMyRequestExtension';
import useBookReservationCheck from '../../../../../../../hooks/useBookReservationCheck';
import useEchoBroadcast from '../../../../../../../hooks/useEchoBroadCast';
import LVMRRequestFines from './LVMRRequestFines';

const LMVR = () => {
    const { trace_number } = useParams();
    const [tabId, setTabId] = useState(0);
    const [mainData, setMainData] = useState(null);

    const { echoInstance } = useEchoBroadcast();
    const { bookReservationCheck, refreshCheck } = useBookReservationCheck('admin/books/get_book_reservation/check_for_book_reservation', mainData);
    
    useEffect(() => {
        if(echoInstance) {
            const channelName = "initialize-library-updates"; 
            echoInstance.private(channelName).listen('BELibrary', (_) => refreshCheck());
            return () => echoInstance.leave(channelName);
        }
    }, [echoInstance]);

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'My Requests',
                    'last' : false,
                    'address': '/welcome/admin/library/my-requests/'
                },
                {
                    'name' : 'View',
                    'last' : false
                },
                {
                    'name' : `Trace# ${trace_number}`,
                    'last' : true,
                    'address': `/welcome/admin/library/my-requests/view/${trace_number}`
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
                                            Request Details {(mainData && bookReservationCheck?.hasBooksNeedAction) ? <span className='material-icons-outlined ml-1 text-danger'>priority_high</span> : ''}
                                        </>,
                                        index: 0
                                    },
                                    {
                                        icon: "date_range",
                                        label: <>
                                            Extension {(mainData && bookReservationCheck?.hasPendingReservation) ? <span className='material-icons-outlined ml-1 text-danger'>priority_high</span> : ''}
                                        </>,
                                        index: 1
                                    },
                                    {
                                        icon: "payment",
                                        label: <>
                                            Fines {(mainData && bookReservationCheck?.hasPendingFines) ? <span className='material-icons-outlined ml-1 text-danger'>priority_high</span> : ''}
                                        </>,
                                        index: 2
                                    }

                                ]}
                                callbackFunction={(e) => setTabId(e)}
                            />

                            <div className="card border-0 shadow-0 bg-transparent elevation-0 rounded-0">
                                <div className="card-body p-0">
                                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        { 
                                            tabId === 0 && 
                                            <LibraryViewMyRequest 
                                                trace_number={trace_number} 
                                                callbackFunction={(e) => setMainData(e)} 
                                            />
                                        }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        { (tabId === 1 && mainData) && <LibraryViewMyRequestExtension mainData={mainData} /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 2} id={`simple-tabpanel-2`} aria-labelledby={`simple-tab-2`}>
                                        { (tabId === 2 && mainData) && <LVMRRequestFines mainData={mainData} /> }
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

export default LMVR;