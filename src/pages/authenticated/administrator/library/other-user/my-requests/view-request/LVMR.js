import { useParams } from 'react-router-dom';
import PageName from '../../../../../components/PageName';
import { useState } from 'react';
import TabTemplate from '../../../../../components/TabTemplate';
import LibraryViewMyRequest from './LibraryViewMyRequest';
import LibraryViewMyRequestExtension from './LibraryViewMyRequestExtension';

const LMVR = () => {
    const { trace_number } = useParams();
    const [tabId, setTabId] = useState(0);

    const [mainData, setMainData] = useState(null);
    const [libraryId, setLibraryId] = useState(null);
    const [canRequest, setCanRequest] = useState(false);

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
                                tabs={[
                                    {
                                        icon: "info",
                                        label: "Request Details",
                                        index: 0
                                    },
                                    {
                                        icon: "date_range",
                                        label: "extension",
                                        index: 1
                                    },
                                    {
                                        icon: "currency_ruble",
                                        label: "fines",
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
                                                callbackFunction={(e) => {
                                                    setLibraryId(e.libraryId);
                                                    setCanRequest(e.canRequest);
                                                    setMainData(e.mainData);
                                                }} 
                                            />
                                        }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        { 
                                            (tabId === 1 && libraryId) && 
                                            <LibraryViewMyRequestExtension 
                                                libraryId={libraryId} 
                                                mainData={mainData}
                                                canRequest={canRequest}
                                            />
                                        }
                                    </div>

                                    <div className='p-4' role="tabpanel" hidden={tabId !== 2} id={`simple-tabpanel-2`} aria-labelledby={`simple-tab-2`}>
                                        { tabId === 2 && <>You can see your fines here.</> }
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