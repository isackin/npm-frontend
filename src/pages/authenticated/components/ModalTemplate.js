const ModalTemplate = ({ 
    id, 
    rounded = true,
    isModalCentered,
    headerClassName,
    header, 
    body, 
    bodyClassName, 
    footer, 
    modalContentClassName,
    footerClassName, 
    size = 'sm' | 'md' | 'lg' | 'xl' 
}) => {
    return (
        <>
            <div className="modal fade" data-backdrop="static" data-keyboard="false" id={id}>
                <div className={`modal-dialog modal-${size} modal-dialog-scrollable ${isModalCentered && 'modal-dialog-centered'}`}>
                    <div className={`modal-content ${!rounded && 'rounded-0'} text-dark ${modalContentClassName}`}>
                        { header && <div className={`modal-header ${headerClassName}`}>{ header }</div> }
                        <div className={`modal-body ${bodyClassName}`}>{ body }</div>
                        { footer && <div className={`modal-footer py-1 ${footerClassName}`}>{ footer }</div> }
                    </div>
                </div>
            </div>
        </>
    );
}

export default ModalTemplate;