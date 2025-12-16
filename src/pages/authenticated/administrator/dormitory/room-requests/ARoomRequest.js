import PageName from '../../../components/PageName';
import { useState } from 'react';
import ARContent from './components/ARContent';
import TabTemplate from '../../../components/TabTemplate';

const ARoomRequest = () => {
    const [tabId, setTabId] = useState(0);

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Dormitory',
                    'last' : false
                }, 
                {
                    'name' : 'Requests',
                    'last' : true,
                    'address' : '/welcome/admin/dormitory/room-requests'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div sx={{ maxWidth: { xs: 320, sm: 480 } }}>
                                <TabTemplate 
                                    tabId={tabId}
                                    tabs={[
                                        {
                                            icon: "pending",
                                            label: `Pending`,
                                            index: 0
                                        },
                                        {
                                            icon: "payment",
                                            label: `For Payment`,
                                            index: 1
                                        },
                                        {
                                            icon: "receipt",
                                            label: `Paid`,
                                            index: 2
                                        },
                                        {
                                            icon: "thumb_up",
                                            label: `Approved`,
                                            index: 3
                                        },
                                        {
                                            icon: "more_time",
                                            label: `extending`,
                                            index: 4
                                        }
                                    ]}
                                    callbackFunction={(e) => setTabId(e)}
                                />
                            </div>

                            <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        { tabId === 0 && <ARContent type={['PENDING']} /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        { tabId === 1 && <ARContent type={['FOR PAYMENT']} /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 2} id={`simple-tabpanel-2`} aria-labelledby={`simple-tab-2`}>
                                        { tabId === 2 && <ARContent type={['PAID', 'PROCESSING PAYMENT']} /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 3} id={`simple-tabpanel-3`} aria-labelledby={`simple-tab-3`}>
                                        { tabId === 3 && <ARContent type={['APPROVED', 'EXTENDING']} /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 4} id={`simple-tabpanel-4`} aria-labelledby={`simple-tab-4`}>
                                        { tabId === 4 && 'Under development. Please wait...' }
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

export default ARoomRequest;