import { useParams } from 'react-router-dom';
import PageName from '../../../../components/PageName';
import { useState } from 'react';
import { Tab, Tabs } from '@mui/material';
import AViewBookCopy from './AViewBookCopy';
import TabTemplate from '../../../../components/TabTemplate';

const AViewBook = () => {
    const { book_id } = useParams();
    const [tabId, setTabId] = useState(0);

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Book',
                    'last' : false,
                    'address' : '/welcome/admin/library/books'
                }, 
                {
                    'name' : 'View Book',
                    'last' : false
                }, 
                {
                    'name' : `Book ID#: ${book_id}`,
                    'last' : true,
                    'address' : `/welcome/admin/library/books/${book_id}`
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
                                        icon: "info",
                                        label: "Overview",
                                        index: 0
                                    },
                                    {
                                        icon: "inventory",
                                        label: "Copies",
                                        index: 1
                                    },
                                    {
                                        icon: "note",
                                        label: "Records",
                                        index: 2
                                    }
                                ]}
                                callbackFunction={(e) => setTabId(e)}
                            />

                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        Overview Content
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        { tabId === 1 && <AViewBookCopy book_id={book_id} /> }
                                    </div>

                                    <div role="tabpanel" hidden={tabId !== 2} id={`simple-tabpanel-2`} aria-labelledby={`simple-tab-2`}>
                                        Records Content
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

export default AViewBook;