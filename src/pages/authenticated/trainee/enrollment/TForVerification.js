
import { Button, Chip, TextField, Menu, MenuItem } from '@mui/material';
import PageName from './../../components/PageName';
import { useState } from 'react';
import ModalViewForVerification from './components/ModalViewForVerification';

const TForVerification = () => {
      const [anchorEl, setAnchorEl] = useState(null);
      const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Trainee',
                    'last' : false
                },
                {
                    'name' : 'Enrolled',
                    'last' : true,
                    'address' : '/welcome/admin/trainee/Library'
                }
            ]} />
            <section className="content">
                <div className="container-fluid">
                    <AlertBox 
                        type="info" 
                        bgColor="#e3f1ffff"
                        icon="info-circle" 
                        title="For Verification" 
                        message="To proceed with enrollment, please ensure that you have selected your preferred training, chosen an available schedule, and uploaded all required documents. Incomplete requirements may delay your enrollment approval." 
                    />
                    <div className="row">
                        <div className="col-md-10 col-xl-11 col-sm-10 col-6">
                            <TextField
                                className='mb-3'
                                fullWidth
                                size='small'
                                label={
                                    <>
                                        <div className='d-flex align-item-center'>
                                            <span className='material-icons-outlined'>search</span> Search 
                                        </div>
                                    </>
                                }
                            />
                        </div>
                        <div className="col-xl-1 col-md-2 col-sm-2 col-4">
                            <Button size='normal' variant='contained' >
                                search
                            </Button>
                        </div>    
                    </div>
                    
                    <div className="row">
                        <div className="col-xl-6">
                            <div className='card'>
                                <div className='card-header bg-info'>
                                    <div className=" col-xl-12 d-flex justify-content-between">
                                        <span style={{fontSize:'20px'}} className='mb-0 mt-0'>Acronym</span>
                                              <span 
                                                className='material-icons-outlined ' 
                                                onClick={(e) => setAnchorEl(e.currentTarget)}
                                                style={{ cursor: 'pointer' }}
                                                >
                                                menu
                                                </span>

                                                <Menu
                                                className=''
                                                anchorEl={anchorEl}
                                                open={Boolean(anchorEl)}
                                                onClose={() => setAnchorEl(null)}
                                                >
                                                <MenuItem 
                                                    data-toggle='modal' data-target='#ViewForVerification'
                                                    onClick={() => setAnchorEl(null)}>View</MenuItem>
                                                <MenuItem className='text-danger' onClick={() => setAnchorEl(null)}>Cancel</MenuItem>
                                                </Menu>
                                                <ModalViewForVerification
                                                    id={0}
                                                    data={''}
                                                    callbackFunction={() => {
                                                        setIsModalOpen(false);
                                                    }}
                                                />
                                                    
                                    </div>
                                </div>
                                <div className='card-body'>
                                    <h3 className='card-title'>this is a title</h3>
                                    <p className='card-text'>smal description of the training</p>
                                    <div className="row">
                                        <div className="col-xl-12">
                                            <p className=''>total training fee: 300</p>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-xl-6 p-0 mb-2">
                                            
                                            <Chip className='mr-2' label="12/15/2002 - 12/15/2002" size="small" variant="outlined" />
                                            <Chip className='mr-2' label="total hours" size="small" variant="outlined" />
                                            <Chip className='mr-2' label="status" size="small" variant="outlined" />
                                        </div>
                                        <div className="col-xl-6">
                                            <div className="d-flex justify-content-end">
                                                <Button size='small' variant='contained'>do something</Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>  
                        </div>
                        <div className="col-xl-6">
                            <div className='card'>
                                <div className='card-header bg-info'>
                                    <div className=" col-xl-12 d-flex justify-content-between">
                                        <h6>Acronym</h6>
                                        <span className='material-icons-outlined'>menu</span>
                                    </div>
                                </div>
                                <div className='card-body'>
                                    <h3 className='card-title'>this is a title</h3>
                                    <p className='card-text'>smal description of the training</p>
                                    <div className="row">
                                        <div className="col-xl-12">
                                            <p className=''>total training fee: 300</p>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-xl-6 p-0 mb-2">
                                            
                                            <Chip className='mr-2' label="12/15/2002 - 12/15/2002" size="small" variant="outlined" />
                                            <Chip className='mr-2' label="total hours" size="small" variant="outlined" />
                                            <Chip className='mr-2' label="status" size="small" variant="outlined" />
                                        </div>
                                        <div className="col-xl-6">
                                            <div className="d-flex justify-content-end">
                                                <Button size='small' variant='contained'>do something</Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>  
                        </div>
                        <div className="col-xl-6">
                            <div className='card'>
                                <div className='card-header bg-info'>
                                    <div className=" col-xl-12 d-flex justify-content-between">
                                        <h6>Acronym</h6>
                                        <span className='material-icons-outlined'>menu</span>
                                    </div>
                                </div>
                                <div className='card-body'>
                                    <h3 className='card-title'>this is a title</h3>
                                    <p className='card-text'>smal description of the training</p>
                                    <div className="row">
                                        <div className="col-xl-12">
                                            <p className=''>total training fee: 300</p>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-xl-6 p-0 mb-2">
                                            
                                            <Chip className='mr-2' label="12/15/2002 - 12/15/2002" size="small" variant="outlined" />
                                            <Chip className='mr-2' label="total hours" size="small" variant="outlined" />
                                            <Chip className='mr-2' label="status" size="small" variant="outlined" />
                                        </div>
                                        <div className="col-xl-6">
                                            <div className="d-flex justify-content-end">
                                                <Button size='small' variant='contained'>do something</Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>  
                        </div>
                        <div className="col-xl-6">
                            <div className='card'>
                                <div className='card-header bg-info'>
                                    <div className=" col-xl-12 d-flex justify-content-between">
                                        <h6>Acronym</h6>
                                        <span className='material-icons-outlined'>menu</span>
                                    </div>
                                </div>
                                <div className='card-body'>
                                    <h3 className='card-title'>this is a title</h3>
                                    <p className='card-text'>smal description of the training</p>
                                    <div className="row">
                                        <div className="col-xl-12">
                                            <p className=''>total training fee: 300</p>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-xl-6 p-0 mb-2">
                                            
                                            <Chip className='mr-2' label="12/15/2002 - 12/15/2002" size="small" variant="outlined" />
                                            <Chip className='mr-2' label="total hours" size="small" variant="outlined" />
                                            <Chip className='mr-2' label="status" size="small" variant="outlined" />
                                        </div>
                                        <div className="col-xl-6">
                                            <div className="d-flex justify-content-end">
                                                <Button size='small' variant='contained'>do something</Button>
                                            </div>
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
export const AlertBox = ({ type = 'info', icon, title, message, color = '#0078d4', bgColor }) => (
    <div className={`alert alert-${type} border-0 shadow-sm mb-3`} style={{ backgroundColor: bgColor, borderLeft: `3px solid ${color}`, padding: '0.75rem 1rem' }}>
        <div className="row align-items-center">
            <div className="col-auto">
                <span className={`fas fa-${icon}`} style={{ fontSize: '18px', color }}></span>
            </div>
            <div className="col" style={{ fontSize: '14px', lineHeight: '1.5', color: 'black' }}>
                <strong className="d-block mb-1" style={{ fontSize: '13px' }}>{title}</strong>
                {message}
            </div>
        </div>
    </div>
);
export default TForVerification;