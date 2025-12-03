import { useState } from "react";
import ViewPersonal from "./ViewPersonal";
import UpdatePersonalForm from "./UpdatePersonalForm";
import TabTemplate from "../../../components/TabTemplate";

const UpdateAdminAccount = () => {
    const [tabId, setTabId] = useState(0);

    return (
        <>
            <TabTemplate 
                tabId={tabId}
                tabs={[
                    {
                        icon: "visibility",
                        label: "View Mode",
                        index: 0
                    },
                    {
                        icon: "edit",
                        label: "Update Mode",
                        index: 1
                    },
                ]}
                callbackFunction={(e) => setTabId(e)}
            />

            <div className="card border-0 shadow-none rounded-0">
                <div className='card-body px-4 pt-2'>
                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                        { tabId === 0 && <ViewPersonal /> }
                    </div>

                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                        { tabId === 1 && <UpdatePersonalForm callbackFunction={(e) => setTabId(e)} /> }
                    </div>
                </div>
            </div>
        </>
    )
}

export default UpdateAdminAccount;