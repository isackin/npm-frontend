import PageName from '../../components/PageName';
import UpdatePassword from './MyAccountComponents/UpdatePassword';

const AChangePassword = () => {
    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'My Account',
                    'last' : false
                },
                {
                    'name' : 'Change Password',
                    'last' : true,
                    'url' : '/welcome/admin/my-account/change-password'
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-5">
                            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                                <div className="card-body p-4">
                                    <UpdatePassword  />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default AChangePassword;