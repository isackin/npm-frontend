import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import PageName from '../../../../components/PageName';
import TabTemplate from '../../../../components/TabTemplate';
import ARequestInfo from './ARequestInfo';
import AViewBorrower from './AViewBorrower';
import ARequestExtension from './ARequestExtension';
import useEchoBroadcast from '../../../../../../hooks/useEchoBroadCast';
import useBookReservationCheck from '../../../../../../hooks/useBookReservationCheck';
import ARequestFines from './ARequestFines';
import useCapitalizeEveryWord from '../../../../../../hooks/useCapitalizeEveryWord';

const AVR = () => {
    const { trace_number, type } = useParams();
    const [tabId, setTabId] = useState(0);
    const [mainData, setMainData] = useState(null);
    const { CapitalizeEveryWord } = useCapitalizeEveryWord();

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
                    'name' : 'Requests',
                    'last' : false
                },
                {
                    'name' : CapitalizeEveryWord(type),
                    'last' : false,
                    'address' : `/welcome/admin/library/requests/${type}`
                },
                {
                    'name' : `Trace#: ${trace_number}`,
                    'last' : true,
                    'address' : `/welcome/admin/library/requests/${trace_number}`
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <TabTemplate 
                                disabled={!mainData}
                                tabId={tabId}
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
                                        icon: "person",
                                        label: "Borrower",
                                        index: 2
                                    },
                                    {
                                        icon: "payment",
                                        label: <>
                                            Fines {(mainData && bookReservationCheck?.hasPendingFines) ? <span className='material-icons-outlined ml-1 text-danger'>priority_high</span> : ''}
                                        </>,
                                        index: 3
                                    }
                                ]}
                                callbackFunction={(e) => setTabId(e)}
                            />

                            <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body pt-4">
                                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        { 
                                            tabId === 0 && 
                                            <ARequestInfo 
                                                traceNumber={trace_number} 
                                                callbackFunction={(e) => {
                                                    setMainData({
                                                        userId: e.userId,
                                                        libraryId: e.libraryId
                                                    });
                                                }}
                                            />
                                        }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        { (tabId === 1 && mainData) && <ARequestExtension mainData={mainData} /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 2} id={`simple-tabpanel-2`} aria-labelledby={`simple-tab-2`}>
                                        { (tabId === 2 && mainData) && <AViewBorrower userId={mainData.userId} /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 3} id={`simple-tabpanel-3`} aria-labelledby={`simple-tab-3`}>
                                        { (tabId === 3 && mainData) && <ARequestFines mainData={mainData} /> }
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

export default AVR;