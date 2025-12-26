import { useState } from "react";
import { useParams } from "react-router-dom";
import PageName from "../../../../components/PageName";
import TabTemplate from "../../../../components/TabTemplate";
import ItemDetails from "./ItemDetails";
import ItemStock from "./ItemStock";

const DII = () => {
    const { control_number } = useParams();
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
                    'name' : 'Inventory',
                    'last' : false,
                    'address': '/welcome/admin/dormitory/inventory'
                },
                {
                    'name' : 'View',
                    'last' : false
                },
                {
                    'name' : `Control# ${control_number}`,
                    'last' : true,
                    'address': `/welcome/admin/dormitory/inventory/view/${control_number}`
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
                                        label: <>Item Details</>,
                                        index: 0
                                    },
                                    {
                                        icon: "inventory",
                                        label: <>Stock</>,
                                        index: 1
                                    }

                                ]}
                                callbackFunction={(e) => setTabId(e)}
                            />

                            <div className="card border-0 shadow-0 bg-transparent elevation-0 rounded-0">
                                <div className="card-body p-0">
                                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        { tabId === 0 && <ItemDetails control_number={control_number} callbackFunction={(e) => setMainData(e)} />}
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        { (tabId === 1 && mainData) && <ItemStock inventoryId={mainData} /> }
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

export default DII;