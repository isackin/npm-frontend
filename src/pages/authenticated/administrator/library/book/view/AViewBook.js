import { useParams } from 'react-router-dom';
import PageName from '../../../../components/PageName';
import { useState } from 'react';
import AViewBookCopy from './AViewBookCopy';
import TabTemplate from '../../../../components/TabTemplate';
import ABD from './book-details/ABD';

const AViewBook = () => {
    const { book_id } = useParams();
    const [tabId, setTabId] = useState(0);
    const [canAdd, setCanAdd] = useState(false);

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Library',
                    'last' : false
                },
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
                                disabled={!canAdd}
                                tabs={[
                                    {
                                        icon: "info",
                                        label: "Book Details",
                                        index: 0
                                    },
                                    {
                                        icon: "inventory",
                                        label: "Copies",
                                        index: 1
                                    }
                                ]}
                                callbackFunction={(e) => setTabId(e)}
                            />

                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body p-0">
                                    <div role="tabpanel" hidden={tabId !== 0} id={`simple-tabpanel-0`} aria-labelledby={`simple-tab-0`}>
                                        <ABD book_id={book_id} callbackFunction={(e) => setCanAdd(e)} />
                                    </div>

                                    <div className='p-4' role="tabpanel" hidden={tabId !== 1} id={`simple-tabpanel-1`} aria-labelledby={`simple-tab-1`}>
                                        { tabId === 1 && <AViewBookCopy book_id={book_id} canAdd={canAdd} /> }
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