import { useState } from 'react';
import TabTemplate from '../../../components/TabTemplate';
import PageName from '../../../components/PageName';
import ABookRequests from './ABookRequests';
import ACreateWalkInRequest from './ACreateWalkInRequest';

const ALR = () => {
    const [tabId, setTabId] = useState(0);
    
    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'Requests',
                    'last' : true,
                    'address' : '/welcome/admin/library/requests'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <TabTemplate 
                                tabId={tabId}
                                tabs={[
                                    {
                                        icon: "push_pin",
                                        label: "All Request",
                                        index: 0
                                    },
                                    {
                                        icon: "directions_walk",
                                        label: "Create Walk-in Request",
                                        index: 1
                                    }
                                ]}
                                callbackFunction={(e) => setTabId(e)}
                            />

                            <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        { tabId === 0 && <ABookRequests /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        { tabId === 1 && <ACreateWalkInRequest callbackFunction={() => setTabId(0)} /> }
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

export default ALR;