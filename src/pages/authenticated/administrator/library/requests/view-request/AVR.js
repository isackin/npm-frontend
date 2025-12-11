import { useState } from 'react';
import { useParams } from 'react-router-dom';
import PageName from '../../../../components/PageName';
import TabTemplate from '../../../../components/TabTemplate';
import ARequestInfo from './ARequestInfo';
import AViewBorrower from './AViewBorrower';
import ARequestExtension from './ARequestExtension';

const AVR = () => {
    const { trace_number } = useParams();
    const [tabId, setTabId] = useState(0);
    const [userId, setUserId] = useState(null);

    const [mainData, setMainData] = useState(null);
    
    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'Requests',
                    'last' : false,
                    'address' : '/welcome/admin/library/requests'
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
                                disabled={!userId}
                                tabId={tabId}
                                tabs={[
                                    {
                                        icon: "info",
                                        label: "Request Details",
                                        index: 0
                                    },
                                    {
                                        icon: "date_range",
                                        label: "Extension",
                                        index: 1
                                    },
                                    {
                                        icon: "person",
                                        label: "Borrower",
                                        index: 2
                                    }
                                ]}
                                callbackFunction={(e) => setTabId(e)}
                            />

                            <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body pt-0">
                                    <div role="tabpanel" hidden={tabId !== 0} className='pt-4' id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        { 
                                            tabId === 0 && 
                                            <ARequestInfo 
                                                traceNumber={trace_number} 
                                                callbackFunction={(e) => {
                                                    setUserId(e.userId);
                                                    setMainData({
                                                        userId: userId,
                                                        libraryId: e.libraryId
                                                    });
                                                }}
                                            />
                                        }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 1} className='pt-4' id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        { tabId === 1 && <ARequestExtension mainData={mainData} /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 2} id={`simple-tabpanel-2`} aria-labelledby={`simple-tab-2`}>
                                        { tabId === 2 && <AViewBorrower userId={userId} /> }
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