import { useState } from "react";
import PageName from "../../../../components/PageName"
import TabTemplate from "../../../../components/TabTemplate"
import { FormControl, InputLabel, OutlinedInput } from "@mui/material";

const LRB = () => {
    const [tabId, setTabId] = useState(0);
    const [searchText, setSearchText] = useState('');
    

    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'My Requests',
                    'last' : true,
                    'address' : '/welcome/admin/library/my-requests'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row">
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
                                        icon: "notification_important",
                                        label: "active",
                                        index: 1
                                    },
                                    {
                                        icon: "assignment",
                                        label: "for csm",
                                        index: 2
                                    },
                                    {
                                        icon: "done",
                                        label: "completed",
                                        index: 3
                                    }
                                ]}
                                callbackFunction={(e) => setTabId(e)}
                            />

                            <div className="card border-none shadow-0 mt-0 shadow-sm rounded-bottom bg-white">
                                <div className="card-body pt-2 pb-3">
                                    <FormControl fullWidth size='small' margin='dense' variant="outlined">
                                        <InputLabel htmlFor="requestBookSearch">Search</InputLabel>
                                        <OutlinedInput
                                            value={searchText}
                                            // onChange={(e) => handleSearch(e.target.value)}
                                            id="requestBookSearch"
                                            type="text"
                                            label={<p>Search</p>}
                                        />
                                    </FormControl>
                                </div>
                            </div>

                            <div className="card border-0 shadow-0 mt-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    <div className="card-body">
                                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        1
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        2
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 2} id={`simple-tabpanel-2`} aria-labelledby={`simple-tab-2`}>
                                        3
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 3} id={`simple-tabpanel-3`} aria-labelledby={`simple-tab-3`}>
                                        4
                                    </div>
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

export default LRB