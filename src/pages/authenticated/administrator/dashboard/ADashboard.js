import PageName from '../../components/PageName';

const ADashboard = () => {
    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Dashboard',
                    'last' : true
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border shadow-sm rounded-0">
                                <div className="card-body">
                                    {/* <iframe src="https://online.verypdf.com/app/reader3/reader.php?url=https%3A%2F%2Fonline.verypdf.com%2Fu%2Fpublic%2Fapi%2F20251210-005619-6592087936.vpdf&username=Demo&password=Demo" width="100%" height="700px"></iframe> */}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default ADashboard;