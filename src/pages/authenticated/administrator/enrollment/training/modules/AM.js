import { useState } from 'react';
import TabTemplate from '../../../../components/TabTemplate';
import AModules from './AModules';
import AModuleTypes from './AModuleTypes';
import PageName from '../../../../components/PageName';

const AM = () => {
    const [tabId, setTabId] = useState(0);
    
    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Enrollment',
                    'last' : false
                },
                {
                    'name' : 'Training',
                    'last' : false
                },
                {
                    'name' : 'Modules',
                    'last' : true,
                    'address' : '/welcome/admin/enrollment/training/modules'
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
                                        icon: "book",
                                        label: "Modules",
                                        index: 0
                                    },
                                    {
                                        icon: "bookmark",
                                        label: "Module Type",
                                        index: 1
                                    }
                                ]}
                                callbackFunction={(e) => setTabId(e)}
                            />

                            <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        { tabId === 0 && <AModules /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        { tabId === 1 && <AModuleTypes /> }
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

export default AM;