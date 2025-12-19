/* global $ */
import { useEffect, useState } from 'react';
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import ModalTemplate from '../../../../../components/ModalTemplate';
import { FormControl, InputLabel, MenuItem, OutlinedInput, Select, TextField } from '@mui/material';
import NMPDataTable from '../../../../../components/NMPDataTable/NMPDataTable';
import NoDataFound from '../../../../../components/NoDataFound';
import axios from 'axios';
import useShowSubmitLoader from '../../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../../hooks/useShowToaster';
import { useNavigate } from 'react-router-dom';
import useGetToken from '../../../../../../../hooks/useGetToken';
import SkeletonLoader from '../../../../../components/SkeletonLoader/SkeletonLoader';

const AModalUpdateFine = ({ data, id, modalTitle, httpMethod, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const [amount, setAmount] = useState('');
    const [details, setDetails] = useState('');
    const [category, setCategory] = useState('');
    const [books, setBooks] = useState([]);
    const [booksNeedToHaveFine, setBooksNeedToHaveFine] = useState([]);
    const [feeCategory, setFeeCategory] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();

    const handleClose = () => {
        callbackFunction(false);
        $(`#update_fine_${id}`).modal('hide');
    }

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`update_fine_toast_${id}`);
            setMethod(httpMethod === "POST" ? 'POSTING...' : 'UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('amount', amount);
            formData.append('details', details);
            formData.append('book_res_id', data.mainData.libraryId);
            formData.append('user_id', data.mainData.userId);
            formData.append('httpMethod', httpMethod);
            booksNeedToHaveFine.forEach((id) => formData.append('selectedBookReservations[]', id));

            if(httpMethod === "UPDATE") {
                formData.append('documentId', id);
            }

            const response = await axios.post(`${url}/admin/books/get_book_reservation/create_fine`, formData, {
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setProgress(percent);
                    }
                },
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch(error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            setShowLoader(false);
            $(`#update_fine_${id}`).modal('hide');
        }
    }

    const GetTrainingFeeCategory = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/trainings/get_training_fees_category`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            setFeeCategory(response.data.categories);
        } catch(error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    useEffect(() => {
        const processedData = data.selected_books.map((item, index) => item.id ? { ...item, 'index': index % 10, id: item.book_reservation.id } : item);
        setBooks(processedData);
        setAmount(data.amount);
        setDetails(data.details);
        setCategory(data.training_fee_category_id);
        data.selected_books.forEach((b) => setBooksNeedToHaveFine(prev => [...prev, b.book_reservation.id]));

        GetTrainingFeeCategory();
    }, [data]);

    const tableColumns = [
        {
            name: "Book",
            selector: row => row.book_reservation.books.catalog.title,
            cell: row => <>
                { row.book_reservation.books.catalog.title }
                { !row.book_reservation.books.pdf_copy ? <><br/> {row.book_reservation.book.unique_identifier}</> : ''}
            </>,
            sortable: true
        },
        {
            name: "Status",
            selector: row => row.remarks,
            sortable: true
        }
    ];

    return (
        <>
            <Toast callbackFunction={() => handleClose()} />
            <SubmitLoadingAnim cls='loader' isLoading={true} />

            <ModalTemplate 
                id={`update_fine_${id}`}
                size={'md'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-3'}
                body={
                    isFetching
                        ? <SkeletonLoader />
                        : <>
                            <FormControl fullWidth margin='dense' variant="outlined">
                                <InputLabel htmlFor="amount">Amount <span className='text-danger'>*</span></InputLabel>
                                <OutlinedInput
                                    required
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    id="amount"
                                    type="number"
                                    label="Amount"
                                />
                            </FormControl>

                            <TextField
                                margin='dense'
                                fullWidth
                                id="outlined-multiline-static"
                                label={<>Details <span className='text-danger'>*</span></>}
                                multiline
                                value={details}
                                placeholder='Aa.'
                                onChange={(e) => setDetails(e.target.value)}
                                rows={5}
                            />

                            <FormControl margin='dense' fullWidth>
                                <InputLabel id="demo-simple-feeCategory-label">Fee Category <span className='text-danger'>*</span></InputLabel>
                                <Select
                                    required
                                    labelId="demo-simple-feeCategory-label"
                                    id="demo-simple-feeCategory"
                                    value={category}
                                    label="Fee Category"
                                    onChange={(e) => setCategory(e.target.value)}
                                >
                                    {
                                        feeCategory.map((category, index) => (
                                            <MenuItem key={index} value={category.id}>{category.name}</MenuItem>
                                        ))
                                    }
                                </Select>
                            </FormControl>

                            <div className='mt-2 text-bold text-muted'>Choose Book</div>
                            {
                                books.length > 0
                                    ? <NMPDataTable 
                                        progressPending={!books}
                                        columns={tableColumns}  
                                        data={books}
                                        isDense={true}
                                        selectableRows={true}
                                        selectedRows={booksNeedToHaveFine}
                                        isRowDisabled={(row) => {
                                            return !["PENDING"].includes(data.status)
                                        }}
                                        onSelectedRowsChange={(ids) => {
                                            const normalized = Array.isArray(ids) ? ids.map(Number) : [];
                                            setBooksNeedToHaveFine(normalized);
                                        }}
                                    /> : <NoDataFound message="No books found." />
                            }
                        </>
                }
                footer={
                    <>
                        <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-1'></i> Close
                        </button>

                        {
                            !isFetching && <button type='button' className='btn btn-warning elevation-1' disabled={
                                !data || 
                                books.length <= 0 ||
                                !amount ||
                                !details ||
                                booksNeedToHaveFine.length <= 0
                            } onClick={() => ProcessModalFunc()}>
                                <i className='fas fa-save mr-1'></i> Save Changes
                            </button>
                        }
                    </>
                }
            />
        </>
    )
}

export default AModalUpdateFine;