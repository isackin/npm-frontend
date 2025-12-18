/* global $ */
/* global Wizard */
import { Autocomplete, Checkbox, FormControl, FormControlLabel, FormGroup, InputLabel, MenuItem, OutlinedInput, Select, TextField } from '@mui/material';
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import useGetToken from '../../../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import NoDataFound from '../../../../components/NoDataFound';
import NMPDataTable from '../../../../components/NMPDataTable/NMPDataTable';
import usePhotoToBase64 from '../../../../../../hooks/usePhotoToBase64';
import useDownloadBlob from '../../../../../../hooks/useDownloadBlob';

const ACreateOrUpdateBook = ({ data, id, httpMethod, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const [isFetching, setIsFetching] = useState(true);
    const { getToken, removeToken } = useGetToken();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, toastStatus } = useShowToaster();
    const { GenerateBase64 } = usePhotoToBase64();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [genre, setGenre] = useState('');
    const [isbn, setIsbn] = useState('');
    const [copies, setCopies] = useState('');
    const [author, setAuthor] = useState('');
    const [language, setLanguage] = useState('');
    const [edition, setEdition] = useState('');
    const [bibliography, setBibliography] = useState('');
    const [publicationYear, setPublicationYear] = useState('');
    const [type, setType] = useState(true);
    const [pdfCopy, setPdfCopy] = useState(null);
 
    const fileInputRef = useRef(null);
    const [genres, setGenres] = useState([]);
    const [trainings, setTrainings] = useState([]);
    const [selectedRow, setSelectedRow] = useState([]);
    const { Generate } = useDownloadBlob();

    useEffect(() => { 
        GetPreData(); 

        if(data) {
            setTitle(data.catalog.title);
            setGenre(data.catalog.book_genre_id);
            setIsbn(data.catalog.isbn);
            setAuthor(data.catalog.author);
            setDescription(data.catalog.description);
            setLanguage(data.catalog.language);
            setBibliography(data.catalog.bibliography);
            setPublicationYear(data.catalog.publication_year);
            setEdition(data.catalog.edition);
            setType(!data.pdf_copy);

            data.related.forEach((r, _) => setSelectedRow(row => [...row, r.training_id]));
        }

        return () => {};
    }, [data]);

    useEffect(() => {
        if($('.result') && window.initializeCropper) {
            window.initializeCropper(1);
        }

        if ($(".basicwizard").length > 0) {
            new Wizard(".basicwizard", {
                validate: true,
                progress: true
            });
        }
    }, [isFetching]);

    const GetPreData = async () => {
        try {
            setIsFetching(true);
            
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/books/get_pre_data`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            setGenres(response.data.genres);

            const processedData = response.data.trainings.map((item, index) => item.id ? { ...item, 'index': index } : item);
            setTrainings(processedData);
        } catch(error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    const FormSubmit = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setMethod(httpMethod === "POST" ? 'POSTING...' : 'UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('title', title);
            formData.append('description', description);
            formData.append('genre', genre);
            formData.append('author', author);
            formData.append('language', language);
            formData.append('edition', edition);
            formData.append('isbn', isbn);
            formData.append('bibliography', bibliography);
            formData.append('publicationYear', publicationYear);
            !type ? formData.append('pdfCopy', pdfCopy) : formData.append('copies', copies);
            selectedRow.forEach((s, _) => formData.append('training_id[]', s));
            formData.append('photo', $('#image_data').val());
            formData.append('httpMethod', httpMethod);

            if(data) {
                formData.append('catalogId', data.catalog.id);
                formData.append('documentId', id);
            }

            const response = await axios.post(`${url}/admin/books/create_or_update_book`, formData, {
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setProgress(percent);
                    }
                },
                headers: {
                    Authorization: `Bearer ${token}`
                },
                responseType: 'blob'
            }); 
            
            const contentType = response.headers['content-type'];

            if (contentType && contentType.includes('application/pdf')) {
                Generate(response.data, 'application/pdf', `BOOK-COPIES.pdf`);
            }

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(`You've ${httpMethod === "POST" ? 'created' : 'updated'} a book.`);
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
        }
    }

    const tableColumns = [
        {
            name: "Name",
            selector: row => row.module.name
        },
        {
            name: "Type",
            selector: row => row.module.module_type.name
        },
    ];

    return (
        <>
            <SubmitLoadingAnim cls="loader" />
            <Toast callbackFunction={toastStatus === 'success' ? callbackFunction : () => {}} />

            {
                isFetching 
                    ? <SkeletonLoader onViewMode='update' />
                    : <>
                        <div className="card elevation-0 border-0 m-0 rounded-0 basicwizard">
                            <div className="card-header border-0 py-0">
                                <ul className="nav nav-tabs small sr-only" id="custom-tabs-header-tab" role="tablist">
                                    <li className="nav-item">
                                        <a className="nav-link active rounded-0" id="custom-tabs-1-tab" data-toggle="pill" href="#custom-tabs-1" role="tab" aria-controls="custom-tabs-1" aria-selected="true">
                                            I.
                                        </a>
                                    </li>

                                    <li className="nav-item">
                                        <a className="nav-link rounded-0" id="custom-tabs-2-tab" data-toggle="pill" href="#custom-tabs-2" role="tab" aria-controls="custom-tabs-2" aria-selected="true">
                                            II.
                                        </a>
                                    </li>

                                    <li className="nav-item">
                                        <a className="nav-link rounded-0" id="custom-tabs-3-tab" data-toggle="pill" href="#custom-tabs-3" role="tab" aria-controls="custom-tabs-3" aria-selected="true">
                                            III.
                                        </a>
                                    </li>
                                </ul>
                            </div>

                            <div className="card-body pt-0">
                                <div className="tab-content" id="custom-tabs-four-tabContent">
                                    <div className="tab-pane fade show active" id="custom-tabs-1" role="tabpanel" aria-labelledby="custom-tabs-1-tab">
                                        <label className='form-label'>Book Catalog</label>

                                        <form>
                                            <div className='row'>
                                                <div className='col-xl-4'>
                                                    <FormControl fullWidth margin='dense' variant="outlined">
                                                        <InputLabel htmlFor="title">Title <span className='text-danger'>*</span></InputLabel>
                                                        <OutlinedInput
                                                            required
                                                            value={title}
                                                            onChange={(e) => setTitle(e.target.value)}
                                                            id="title"
                                                            type="text"
                                                            label="Title"
                                                        />
                                                    </FormControl>
                                                </div>

                                                <div className='col-xl-2'>
                                                    <FormControl fullWidth margin='dense' variant="outlined">
                                                        <Autocomplete
                                                            disablePortal
                                                            options={genres}
                                                            defaultValue={genres.find((g) => g.id === genre)}
                                                            getOptionLabel={(option) => option.name}
                                                            onChange={(e, value) => setGenre(value ? value.id : '')}
                                                            fullWidth
                                                            renderInput={(params) => <TextField {...params} label="Genre" />}
                                                        />
                                                    </FormControl>
                                                </div>

                                                <div className='col-xl-3'>
                                                    <FormControl fullWidth margin='dense' variant="outlined">
                                                        <InputLabel htmlFor="isbn">ISBN <span className='text-danger'>*</span></InputLabel>
                                                        <OutlinedInput
                                                            required
                                                            value={isbn}
                                                            onChange={(e) => setIsbn(e.target.value)}
                                                            id="isbn"
                                                            type="text"
                                                            label="ISBN"
                                                        />
                                                    </FormControl>
                                                </div>

                                                <div className='col-xl-3'>
                                                    <FormControl fullWidth margin='dense' variant="outlined">
                                                        <InputLabel htmlFor="author">Author <span className='text-danger'>*</span></InputLabel>
                                                        <OutlinedInput
                                                            required
                                                            value={author}
                                                            onChange={(e) => setAuthor(e.target.value)}
                                                            id="author"
                                                            type="text"
                                                            label="Author"
                                                        />
                                                    </FormControl>
                                                </div>

                                                <div className='col-xl-12'>
                                                    <TextField
                                                        margin='dense'
                                                        fullWidth
                                                        id="outlined-description"
                                                        label={<><span>Abstract <span className='text-danger'>*</span></span></>}
                                                        multiline
                                                        value={description}
                                                        onChange={(e) => setDescription(e.target.value)}
                                                        rows={4}
                                                    />
                                                </div>

                                                <div className='col-xl-2'>
                                                    <FormControl fullWidth margin='dense' variant="outlined">
                                                        <InputLabel htmlFor="language">Language <span className='text-danger'>*</span></InputLabel>
                                                        <OutlinedInput
                                                            required
                                                            value={language}
                                                            onChange={(e) => setLanguage(e.target.value)}
                                                            id="language"
                                                            type="text"
                                                            label="Language"
                                                        />
                                                    </FormControl>
                                                </div>

                                                <div className='col-xl-2'>
                                                    <FormControl fullWidth margin='dense' variant="outlined">
                                                        <InputLabel htmlFor="edition">Edition <span className='text-danger'>*</span></InputLabel>
                                                        <OutlinedInput
                                                            required
                                                            value={edition}
                                                            onChange={(e) => setEdition(e.target.value)}
                                                            id="edition"
                                                            type="text"
                                                            label="Edition"
                                                        />
                                                    </FormControl>
                                                </div>

                                                <div className='col-xl-6'>
                                                    <FormControl fullWidth margin='dense' variant="outlined">
                                                        <InputLabel htmlFor="publication_year">Bibliography</InputLabel>
                                                        <OutlinedInput
                                                            value={bibliography}
                                                            onChange={(e) => setBibliography(e.target.value)}
                                                            id="publication_year"
                                                            type="text"
                                                            label="Bibliography"
                                                        />
                                                    </FormControl>
                                                </div>

                                                <div className='col-xl-2'>
                                                    <FormControl fullWidth margin='dense' variant="outlined">
                                                        <InputLabel htmlFor="publication_year">Publication Year <span className='text-danger'>*</span></InputLabel>
                                                        <OutlinedInput
                                                            required
                                                            value={publicationYear}
                                                            onChange={(e) => setPublicationYear(e.target.value)}
                                                            id="publication_year"
                                                            type="number"
                                                            label="Publication Year"
                                                        />
                                                    </FormControl>
                                                </div>

                                                <div className='col-xl-12 mt-2'>
                                                    <FormGroup>
                                                        <FormControlLabel control={<Checkbox disabled={httpMethod === 'UPDATE'} checked={type} onChange={() => {
                                                            setPdfCopy(null);
                                                            fileInputRef.current = "";
                                                            setType(!type);
                                                            setCopies('');
                                                        }} />} label={<span>Physical Book</span>} />
                                                    </FormGroup>
                                                </div>
                                                
                                                {
                                                    httpMethod === 'POST' && (!type
                                                    ?  <div className='col-xl-12'>
                                                        <div className='row'>
                                                            <div className='col-xl-4'>
                                                                <label className='text-bold text-muted'><i className='fas fa-file-pdf mr-1'></i> Upload EBook</label>
                                                                <FormControl className='mb-2' fullWidth variant="outlined">
                                                                    <OutlinedInput
                                                                        required
                                                                        onChange={(e) => {
                                                                            const file = e.target.files[0];
                                                                            GenerateBase64(file).then((base64) => setPdfCopy(base64));
                                                                        }}
                                                                        id="pdf_copy"
                                                                        type="file"
                                                                        inputProps={{
                                                                            accept: 'application/pdf'
                                                                        }}
                                                                    />
                                                                </FormControl>
                                                            </div>
                                                        </div>
                                                    </div> : <div className='col-xl-2'>
                                                        <FormControl fullWidth margin='dense' variant="outlined">
                                                            <InputLabel htmlFor="copies">Copies <span className='text-danger'>*</span></InputLabel>
                                                            <OutlinedInput
                                                                required
                                                                value={copies}
                                                                onChange={(e) => setCopies(e.target.value)}
                                                                id="copies"
                                                                type="number"
                                                                label="Copies"
                                                            />
                                                        </FormControl>
                                                    </div>)
                                                }
                                            </div>
                                        </form>
                                    </div>

                                    <div className="tab-pane fade" id="custom-tabs-2" role="tabpanel" aria-labelledby="custom-tabs-2-tab">
                                        <label className='form-label'>For Trainings</label>

                                        {
                                            trainings.length > 0
                                                ?  <NMPDataTable 
                                                    progressPending={isFetching}
                                                    columns={tableColumns} 
                                                    data={trainings}
                                                    selectableRows={true}
                                                    selectedRows={selectedRow}
                                                    onSelectedRowsChange={(ids) => {
                                                        const normalized = Array.isArray(ids) ? ids.map(Number) : [];
                                                        setSelectedRow(normalized);
                                                    }}
                                                /> : <NoDataFound message="No trainings found." />
                                        }  
                                    </div>

                                    <div className="tab-pane fade" id="custom-tabs-3" role="tabpanel" aria-labelledby="custom-tabs-3-tab">
                                        <label className='form-label'>Book Image</label>

                                        <form>
                                            <div className='row'>
                                                <div className='col-xl-12'>
                                                    <div className="row">
                                                        <div className='col-xl-12 my-1 mt-2'>
                                                            <label className='form-label mb-0'>Photo { httpMethod === 'POST' && <span className='text-danger'>*</span>}</label>
                                                            <FormControl className='form-control form-control-sm' margin='dense' variant="outlined">
                                                                <OutlinedInput
                                                                    ref={fileInputRef}
                                                                    id="file-input"
                                                                    type='file'
                                                                    inputProps={{
                                                                        accept: 'image/*'
                                                                    }}
                                                                />
                                                            </FormControl>
                                                        </div>

                                                        <div className="col-xl-6">
                                                            <div className="result mt-4 border" style={{ height: "400px", width: "100%" }}>
                                                                <div className="d-flex align-items-center text-muted justify-content-center" style={{ height: "400px", width: "100%" }}>
                                                                    <small>No image chosen.</small>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="col-xl-6 mt-3">
                                                            <button type="button" id="done_adjust" disabled={fileInputRef !== null} className="btn btn-light small btn-sm elevation-1 text--fontPos13--xW8hS my-2">Done Cropping</button>
                                                            <textarea className="form-control form-control-sm sr-only" name="image_data" id="image_data" placeholder="-- Please click Done Cropping button if finish --" rows="3"></textarea>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>

                            <div className="card-footer bg-white border-top py-0">
                                <div id="bar" className="progress my-3" style={{ height: '7px' }}>
                                    <div className="bar progress-bar progress-bar-striped progress-bar-animated bg-primary"></div>
                                </div>

                                <div className="row">
                                    <div className="text-left col-4 pt-2 counter"></div>
                                    
                                    <div className="col-8 text-right">
                                        <a href="#" className="previous btn btn-default">
                                            <i className="fas fa-arrow-left mr-1"></i> Back
                                        </a>

                                        <a href="#" className="next btn btn-primary elevation-1 mx-1">
                                            Next <i className="fas fa-arrow-right ml-1"></i>
                                        </a>

                                        <button type='button' onClick={() => FormSubmit()} disabled={
                                            !title ||
                                            !description ||
                                            !genre ||
                                            (type && !copies && httpMethod === 'POST') ||
                                            !author ||
                                            !language ||
                                            !edition ||
                                            !bibliography ||
                                            !publicationYear
                                        } className={`submitRegistration ml-1 finish btn btn-primary elevation-1 sr-only`}>
                                            <i className="fas fa-save mr-1"></i> Save Book
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
            }
        </>
    )
}

export default ACreateOrUpdateBook;