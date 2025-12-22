import { useState } from 'react';
import TabTemplate from '../../../../components/TabTemplate';
import ATrainingFees from './ATrainingFees';
import PageName from '../../../../components/PageName';
import ATrainingFeeCategory from './ATrainingFeeCategory';

const ATF = () => {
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
                    'name' : 'Training Fees',
                    'last' : true,
                    'address' : '/welcome/admin/training/components/training-fees'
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
                                        icon: "savings",
                                        label: "Training Fees",
                                        index: 0
                                    },
                                    {
                                        icon: "category",
                                        label: "Fee Category",
                                        index: 1
                                    }
                                ]}
                                callbackFunction={(e) => setTabId(e)}
                            />

                            <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        { tabId === 0 && <ATrainingFees /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        { tabId === 1 && <ATrainingFeeCategory /> }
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

export default ATF;