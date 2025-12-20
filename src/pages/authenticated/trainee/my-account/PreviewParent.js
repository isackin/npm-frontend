import useGetCurrentUser from '../../../../hooks/useGetCurrentUser';
import PageName from '../../components/PageName';
import SkeletonLoader from '../../components/SkeletonLoader/SkeletonLoader';
import TraineeInfo from '../../components/TraineeInfo/TraineeInfo';

const PreviewParent = () => {
    const { userData } = useGetCurrentUser();


    return (
        <>
            <PageName pageName={[
                {
                    'name': 'My Account',
                    'last': false,

                },
                {
                    'name': 'Preview',
                    'url': '/welcome/trainee/my-account/preview',
                    'last': true,
                }
            ]} />

            <logic.SubmitLoadingAnim cls="loader" />
            <logic.Toast />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border shadow-sm rounded-0">
                                <div className="card-body">
                                    {
                                        !userData ? <SkeletonLoader onViewMode='update' /> : <TraineeInfo trainee={userData} />
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default PreviewParent;