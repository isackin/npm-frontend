import PageName from "../../../../components/PageName";
import AViewPDFCopy from "../../../components/ViewPDF/AViewPDFCopy";

const AViewPDF = () => {
    return (
        <>
            <PageName pageName={[ 
                {
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'Components',
                    'last' : false
                },
                {
                    'name' : 'View PDF',
                    'last' : true,
                    'address' : '/welcome/admin/library/components/pdf'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body">
                                    <div className="row">
                                        <div className="col-xl-6"></div>
                                        <div className="col-xl-6 bg-light">
                                            <AViewPDFCopy url={`/system-images/taxbits 20 vol5 July - August 2013.pdf`} />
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

export default AViewPDF;