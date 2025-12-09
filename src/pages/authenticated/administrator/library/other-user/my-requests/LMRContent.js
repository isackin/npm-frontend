import { useNavigate } from "react-router-dom";
import useGetToken from "../../../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../../../hooks/useSystemURLCon";
import { useEffect, useState } from "react";
import useEchoBroadcast from "../../../../../../hooks/useEchoBroadCast";
import useDateFormat from "../../../../../../hooks/useDateFormat";
import useGetCurrentUser from "../../../../../../hooks/useGetCurrentUser";
import axios from "axios";
import dayjs from 'dayjs';
import { Chip, TablePagination } from "@mui/material";
import SkeletonLoader from "../../../../components/SkeletonLoader/SkeletonLoader";
import NoDataFound from "../../../../components/NoDataFound";
import { FormControl, InputLabel, OutlinedInput } from "@mui/material";

const LMRContent = ({ type }) => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const [filteredReservation, setFilteredReservation] = useState([]);
    const [bookReservation, setBookReservation] = useState([]);
    const { formatDateToReadable } = useDateFormat();
    const { echoInstance } = useEchoBroadcast();
    const { userData, refreshUser } = useGetCurrentUser();
    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        if(userData) {
            GetBookReservations(true);
            return () => {};
        } else {
            refreshUser();
        }
    }, [userData]);

    useEffect(() => {
        const channelName = "initialize-library-updates"; 
        echoInstance.private(channelName).listen('BELibrary', (_) => GetBookReservations(false));
        return () => echoInstance.leave(channelName);
    }, [echoInstance]);

    const GetBookReservations = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            // const token = getToken('csrf-token');
            // const response = await axios.post(`${url}/admin/books/get_book_reservation`, {
            //     'type' : type,
            //     'userId': userData?.id
            // }, {
            //     headers: {
            //         Authorization: `Bearer ${token}`
            //     }
            // });
                        
            // const processedData = response.data.reservations.map((item, index) => item.id ? { ...item, 'index': index % 10 } : item);
            
            const processedData = [
                {
                    "id": 30,
                    "user_id": 202500003,
                    "trace_number": "NMP142815690450",
                    "from_date": "2025-12-06",
                    "to_date": "2025-12-13",
                    "purpose": "Prepare for exams or certification tests",
                    "status": "ACTIVE",
                    "type": "ONLINE",
                    "created_at": "2025-12-06T06:28:15.000000Z",
                    "updated_at": "2025-12-06T06:28:15.000000Z",
                    "trainee": {
                        "id": 202500003,
                        "fname": "SAMPLE",
                        "lname": "SAMPLE",
                        "mname": "SAMPLE",
                        "suffix": "JR.",
                        "email": "allenalfred.beato4@gmail.com",
                        "gender": "FEMALE",
                        "email_verified_at": "2025-11-22 15:52:40",
                        "birthdate": "2002-12-15",
                        "role": "TRAINER",
                        "credit_amount": "0.00",
                        "isSocial": "YES",
                        "dark_mode": "light",
                        "status": "ACTIVE",
                        "profile_picture": "default-avatar.png",
                        "created_at": "2025-11-24T00:09:07.000000Z",
                        "updated_at": "2025-12-06T07:48:48.000000Z"
                    },
                    "borrowed_books": [
                        {
                            "id": 48,
                            "book_res_id": 30,
                            "book_id": 8,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:28:15.000000Z",
                            "updated_at": "2025-12-06T06:28:15.000000Z",
                            "book": null,
                            "books": {
                                "id": 8,
                                "book_catalog_id": 8,
                                "status": "ACTIVE",
                                "photo": "5155b403-adf6-4189-8230-1c0e1cd017e7.png",
                                "pdf_copy": "796feb71-e0e7-4e0d-a236-e7c1d574194a.pdf",
                                "created_at": "2025-12-03T05:18:13.000000Z",
                                "updated_at": "2025-12-05T05:26:17.000000Z",
                                "catalog": {
                                    "id": 8,
                                    "book_genre_id": 2,
                                    "title": "Officia neque facere",
                                    "author": "Eveniet vel distinc",
                                    "language": "Enim tenetur sed sed",
                                    "isbn": "Distinctio Eos aut",
                                    "edition": "Aut temporibus alias",
                                    "bibliography": "1989",
                                    "description": "Aut vitae cupiditate",
                                    "publication_year": "1994",
                                    "created_at": "2025-12-03T05:18:12.000000Z",
                                    "updated_at": "2025-12-05T05:27:01.000000Z",
                                    "genre": {
                                        "id": 2,
                                        "name": "Fiction",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:42.000000Z",
                                        "updated_at": "2025-11-28T05:24:42.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 49,
                            "book_res_id": 30,
                            "book_id": 9,
                            "book_copy_id": 102,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:28:15.000000Z",
                            "updated_at": "2025-12-06T06:28:15.000000Z",
                            "book": {
                                "id": 102,
                                "book_id": 9,
                                "unique_identifier": "NMP-BOOK-15592847",
                                "status": "AVAILABLE",
                                "created_at": "2025-12-04T07:59:28.000000Z",
                                "updated_at": "2025-12-04T07:59:28.000000Z"
                            },
                            "books": {
                                "id": 9,
                                "book_catalog_id": 10,
                                "status": "ACTIVE",
                                "photo": "65126050-da33-45af-874e-a8df0dcc5060.png",
                                "pdf_copy": null,
                                "created_at": "2025-12-04T07:59:28.000000Z",
                                "updated_at": "2025-12-04T07:59:28.000000Z",
                                "catalog": {
                                    "id": 10,
                                    "book_genre_id": 1,
                                    "title": "Aut ex doloribus mag",
                                    "author": "Est enim eveniet re",
                                    "language": "Sunt sunt sit iste",
                                    "isbn": "Consequatur sit pra",
                                    "edition": "Assumenda qui perfer",
                                    "bibliography": "1984",
                                    "description": "Non at quisquam dese",
                                    "publication_year": "2004",
                                    "created_at": "2025-12-04T07:59:27.000000Z",
                                    "updated_at": "2025-12-04T07:59:27.000000Z",
                                    "genre": {
                                        "id": 1,
                                        "name": "Horror",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-24T03:38:31.000000Z",
                                        "updated_at": "2025-11-24T03:38:31.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 50,
                            "book_res_id": 30,
                            "book_id": 10,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:28:15.000000Z",
                            "updated_at": "2025-12-06T06:28:15.000000Z",
                            "book": null,
                            "books": {
                                "id": 10,
                                "book_catalog_id": 11,
                                "status": "ACTIVE",
                                "photo": "86c4dc19-6eb5-4fe1-a232-52cfa9feebe9.png",
                                "pdf_copy": "e317adec-8f67-4e1f-bcfe-facbed1b1bc1.pdf",
                                "created_at": "2025-12-04T08:00:05.000000Z",
                                "updated_at": "2025-12-04T08:00:05.000000Z",
                                "catalog": {
                                    "id": 11,
                                    "book_genre_id": 4,
                                    "title": "Nobis necessitatibus",
                                    "author": "Rerum eos rem tempo",
                                    "language": "Odio magna accusamus",
                                    "isbn": "Sit a dolor cupidata",
                                    "edition": "Facilis dolore earum",
                                    "bibliography": "1984",
                                    "description": "Error incididunt lab",
                                    "publication_year": "1992",
                                    "created_at": "2025-12-04T08:00:04.000000Z",
                                    "updated_at": "2025-12-04T08:00:04.000000Z",
                                    "genre": {
                                        "id": 4,
                                        "name": "Science Fiction",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:25:04.000000Z",
                                        "updated_at": "2025-11-28T05:25:18.000000Z"
                                    }
                                }
                            }
                        }
                    ],
                    "csm": null
                },
                {
                    "id": 32,
                    "user_id": 202500003,
                    "trace_number": "NMP144423394985",
                    "from_date": "2025-12-06",
                    "to_date": "2025-12-13",
                    "purpose": "Access required training materials that aren't online",
                    "status": "ACTIVE",
                    "type": "ONLINE",
                    "created_at": "2025-12-06T06:44:23.000000Z",
                    "updated_at": "2025-12-06T06:44:23.000000Z",
                    "trainee": {
                        "id": 202500003,
                        "fname": "SAMPLE",
                        "lname": "SAMPLE",
                        "mname": "SAMPLE",
                        "suffix": "JR.",
                        "email": "allenalfred.beato4@gmail.com",
                        "gender": "FEMALE",
                        "email_verified_at": "2025-11-22 15:52:40",
                        "birthdate": "2002-12-15",
                        "role": "TRAINER",
                        "credit_amount": "0.00",
                        "isSocial": "YES",
                        "dark_mode": "light",
                        "status": "ACTIVE",
                        "profile_picture": "default-avatar.png",
                        "created_at": "2025-11-24T00:09:07.000000Z",
                        "updated_at": "2025-12-06T07:48:48.000000Z"
                    },
                    "borrowed_books": [
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 54,
                            "book_res_id": 32,
                            "book_id": 6,
                            "book_copy_id": 96,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": {
                                "id": 96,
                                "book_id": 6,
                                "unique_identifier": "NMP-BOOK-13063481",
                                "status": "AVAILABLE",
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-12-05T02:30:46.000000Z"
                            },
                            "books": {
                                "id": 6,
                                "book_catalog_id": 6,
                                "status": "ACTIVE",
                                "photo": "cd9bc86a-e887-47d4-ab3c-880cef6679ba.png",
                                "pdf_copy": null,
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-11-29T05:06:34.000000Z",
                                "catalog": {
                                    "id": 6,
                                    "book_genre_id": 1,
                                    "title": "Ut cupidatat cumque",
                                    "author": "Quo blanditiis beata",
                                    "language": "Aperiam est vitae d",
                                    "isbn": "Dolorem magnam perfe",
                                    "edition": "Quibusdam officiis s",
                                    "bibliography": "2002",
                                    "description": "Quo Nam fuga Sed el.. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "1985",
                                    "created_at": "2025-11-29T05:06:34.000000Z",
                                    "updated_at": "2025-11-29T05:06:34.000000Z",
                                    "genre": {
                                        "id": 1,
                                        "name": "Horror",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-24T03:38:31.000000Z",
                                        "updated_at": "2025-11-24T03:38:31.000000Z"
                                    }
                                }
                            }
                        }
                    ],
                    "csm": null
                },
                {
                    "id": 32,
                    "user_id": 202500003,
                    "trace_number": "NMP144423394985",
                    "from_date": "2025-12-06",
                    "to_date": "2025-12-13",
                    "purpose": "Access required training materials that aren't online",
                    "status": "ACTIVE",
                    "type": "ONLINE",
                    "created_at": "2025-12-06T06:44:23.000000Z",
                    "updated_at": "2025-12-06T06:44:23.000000Z",
                    "trainee": {
                        "id": 202500003,
                        "fname": "SAMPLE",
                        "lname": "SAMPLE",
                        "mname": "SAMPLE",
                        "suffix": "JR.",
                        "email": "allenalfred.beato4@gmail.com",
                        "gender": "FEMALE",
                        "email_verified_at": "2025-11-22 15:52:40",
                        "birthdate": "2002-12-15",
                        "role": "TRAINER",
                        "credit_amount": "0.00",
                        "isSocial": "YES",
                        "dark_mode": "light",
                        "status": "ACTIVE",
                        "profile_picture": "default-avatar.png",
                        "created_at": "2025-11-24T00:09:07.000000Z",
                        "updated_at": "2025-12-06T07:48:48.000000Z"
                    },
                    "borrowed_books": [
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 54,
                            "book_res_id": 32,
                            "book_id": 6,
                            "book_copy_id": 96,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": {
                                "id": 96,
                                "book_id": 6,
                                "unique_identifier": "NMP-BOOK-13063481",
                                "status": "AVAILABLE",
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-12-05T02:30:46.000000Z"
                            },
                            "books": {
                                "id": 6,
                                "book_catalog_id": 6,
                                "status": "ACTIVE",
                                "photo": "cd9bc86a-e887-47d4-ab3c-880cef6679ba.png",
                                "pdf_copy": null,
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-11-29T05:06:34.000000Z",
                                "catalog": {
                                    "id": 6,
                                    "book_genre_id": 1,
                                    "title": "Ut cupidatat cumque",
                                    "author": "Quo blanditiis beata",
                                    "language": "Aperiam est vitae d",
                                    "isbn": "Dolorem magnam perfe",
                                    "edition": "Quibusdam officiis s",
                                    "bibliography": "2002",
                                    "description": "Quo Nam fuga Sed el.. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "1985",
                                    "created_at": "2025-11-29T05:06:34.000000Z",
                                    "updated_at": "2025-11-29T05:06:34.000000Z",
                                    "genre": {
                                        "id": 1,
                                        "name": "Horror",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-24T03:38:31.000000Z",
                                        "updated_at": "2025-11-24T03:38:31.000000Z"
                                    }
                                }
                            }
                        }
                    ],
                    "csm": null
                },
                {
                    "id": 32,
                    "user_id": 202500003,
                    "trace_number": "NMP144423394985",
                    "from_date": "2025-12-06",
                    "to_date": "2025-12-13",
                    "purpose": "Access required training materials that aren't online",
                    "status": "ACTIVE",
                    "type": "ONLINE",
                    "created_at": "2025-12-06T06:44:23.000000Z",
                    "updated_at": "2025-12-06T06:44:23.000000Z",
                    "trainee": {
                        "id": 202500003,
                        "fname": "SAMPLE",
                        "lname": "SAMPLE",
                        "mname": "SAMPLE",
                        "suffix": "JR.",
                        "email": "allenalfred.beato4@gmail.com",
                        "gender": "FEMALE",
                        "email_verified_at": "2025-11-22 15:52:40",
                        "birthdate": "2002-12-15",
                        "role": "TRAINER",
                        "credit_amount": "0.00",
                        "isSocial": "YES",
                        "dark_mode": "light",
                        "status": "ACTIVE",
                        "profile_picture": "default-avatar.png",
                        "created_at": "2025-11-24T00:09:07.000000Z",
                        "updated_at": "2025-12-06T07:48:48.000000Z"
                    },
                    "borrowed_books": [
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 54,
                            "book_res_id": 32,
                            "book_id": 6,
                            "book_copy_id": 96,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": {
                                "id": 96,
                                "book_id": 6,
                                "unique_identifier": "NMP-BOOK-13063481",
                                "status": "AVAILABLE",
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-12-05T02:30:46.000000Z"
                            },
                            "books": {
                                "id": 6,
                                "book_catalog_id": 6,
                                "status": "ACTIVE",
                                "photo": "cd9bc86a-e887-47d4-ab3c-880cef6679ba.png",
                                "pdf_copy": null,
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-11-29T05:06:34.000000Z",
                                "catalog": {
                                    "id": 6,
                                    "book_genre_id": 1,
                                    "title": "Ut cupidatat cumque",
                                    "author": "Quo blanditiis beata",
                                    "language": "Aperiam est vitae d",
                                    "isbn": "Dolorem magnam perfe",
                                    "edition": "Quibusdam officiis s",
                                    "bibliography": "2002",
                                    "description": "Quo Nam fuga Sed el.. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "1985",
                                    "created_at": "2025-11-29T05:06:34.000000Z",
                                    "updated_at": "2025-11-29T05:06:34.000000Z",
                                    "genre": {
                                        "id": 1,
                                        "name": "Horror",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-24T03:38:31.000000Z",
                                        "updated_at": "2025-11-24T03:38:31.000000Z"
                                    }
                                }
                            }
                        }
                    ],
                    "csm": null
                },
                {
                    "id": 32,
                    "user_id": 202500003,
                    "trace_number": "NMP144423394985",
                    "from_date": "2025-12-06",
                    "to_date": "2025-12-13",
                    "purpose": "Access required training materials that aren't online",
                    "status": "ACTIVE",
                    "type": "ONLINE",
                    "created_at": "2025-12-06T06:44:23.000000Z",
                    "updated_at": "2025-12-06T06:44:23.000000Z",
                    "trainee": {
                        "id": 202500003,
                        "fname": "SAMPLE",
                        "lname": "SAMPLE",
                        "mname": "SAMPLE",
                        "suffix": "JR.",
                        "email": "allenalfred.beato4@gmail.com",
                        "gender": "FEMALE",
                        "email_verified_at": "2025-11-22 15:52:40",
                        "birthdate": "2002-12-15",
                        "role": "TRAINER",
                        "credit_amount": "0.00",
                        "isSocial": "YES",
                        "dark_mode": "light",
                        "status": "ACTIVE",
                        "profile_picture": "default-avatar.png",
                        "created_at": "2025-11-24T00:09:07.000000Z",
                        "updated_at": "2025-12-06T07:48:48.000000Z"
                    },
                    "borrowed_books": [
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 54,
                            "book_res_id": 32,
                            "book_id": 6,
                            "book_copy_id": 96,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": {
                                "id": 96,
                                "book_id": 6,
                                "unique_identifier": "NMP-BOOK-13063481",
                                "status": "AVAILABLE",
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-12-05T02:30:46.000000Z"
                            },
                            "books": {
                                "id": 6,
                                "book_catalog_id": 6,
                                "status": "ACTIVE",
                                "photo": "cd9bc86a-e887-47d4-ab3c-880cef6679ba.png",
                                "pdf_copy": null,
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-11-29T05:06:34.000000Z",
                                "catalog": {
                                    "id": 6,
                                    "book_genre_id": 1,
                                    "title": "Ut cupidatat cumque",
                                    "author": "Quo blanditiis beata",
                                    "language": "Aperiam est vitae d",
                                    "isbn": "Dolorem magnam perfe",
                                    "edition": "Quibusdam officiis s",
                                    "bibliography": "2002",
                                    "description": "Quo Nam fuga Sed el.. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "1985",
                                    "created_at": "2025-11-29T05:06:34.000000Z",
                                    "updated_at": "2025-11-29T05:06:34.000000Z",
                                    "genre": {
                                        "id": 1,
                                        "name": "Horror",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-24T03:38:31.000000Z",
                                        "updated_at": "2025-11-24T03:38:31.000000Z"
                                    }
                                }
                            }
                        }
                    ],
                    "csm": null
                },
                {
                    "id": 32,
                    "user_id": 202500003,
                    "trace_number": "NMP144423394985",
                    "from_date": "2025-12-06",
                    "to_date": "2025-12-13",
                    "purpose": "Access required training materials that aren't online",
                    "status": "ACTIVE",
                    "type": "ONLINE",
                    "created_at": "2025-12-06T06:44:23.000000Z",
                    "updated_at": "2025-12-06T06:44:23.000000Z",
                    "trainee": {
                        "id": 202500003,
                        "fname": "SAMPLE",
                        "lname": "SAMPLE",
                        "mname": "SAMPLE",
                        "suffix": "JR.",
                        "email": "allenalfred.beato4@gmail.com",
                        "gender": "FEMALE",
                        "email_verified_at": "2025-11-22 15:52:40",
                        "birthdate": "2002-12-15",
                        "role": "TRAINER",
                        "credit_amount": "0.00",
                        "isSocial": "YES",
                        "dark_mode": "light",
                        "status": "ACTIVE",
                        "profile_picture": "default-avatar.png",
                        "created_at": "2025-11-24T00:09:07.000000Z",
                        "updated_at": "2025-12-06T07:48:48.000000Z"
                    },
                    "borrowed_books": [
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 54,
                            "book_res_id": 32,
                            "book_id": 6,
                            "book_copy_id": 96,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": {
                                "id": 96,
                                "book_id": 6,
                                "unique_identifier": "NMP-BOOK-13063481",
                                "status": "AVAILABLE",
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-12-05T02:30:46.000000Z"
                            },
                            "books": {
                                "id": 6,
                                "book_catalog_id": 6,
                                "status": "ACTIVE",
                                "photo": "cd9bc86a-e887-47d4-ab3c-880cef6679ba.png",
                                "pdf_copy": null,
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-11-29T05:06:34.000000Z",
                                "catalog": {
                                    "id": 6,
                                    "book_genre_id": 1,
                                    "title": "Ut cupidatat cumque",
                                    "author": "Quo blanditiis beata",
                                    "language": "Aperiam est vitae d",
                                    "isbn": "Dolorem magnam perfe",
                                    "edition": "Quibusdam officiis s",
                                    "bibliography": "2002",
                                    "description": "Quo Nam fuga Sed el.. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "1985",
                                    "created_at": "2025-11-29T05:06:34.000000Z",
                                    "updated_at": "2025-11-29T05:06:34.000000Z",
                                    "genre": {
                                        "id": 1,
                                        "name": "Horror",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-24T03:38:31.000000Z",
                                        "updated_at": "2025-11-24T03:38:31.000000Z"
                                    }
                                }
                            }
                        }
                    ],
                    "csm": null
                },
                {
                    "id": 32,
                    "user_id": 202500003,
                    "trace_number": "NMP144423394985",
                    "from_date": "2025-12-06",
                    "to_date": "2025-12-13",
                    "purpose": "Access required training materials that aren't online",
                    "status": "ACTIVE",
                    "type": "ONLINE",
                    "created_at": "2025-12-06T06:44:23.000000Z",
                    "updated_at": "2025-12-06T06:44:23.000000Z",
                    "trainee": {
                        "id": 202500003,
                        "fname": "SAMPLE",
                        "lname": "SAMPLE",
                        "mname": "SAMPLE",
                        "suffix": "JR.",
                        "email": "allenalfred.beato4@gmail.com",
                        "gender": "FEMALE",
                        "email_verified_at": "2025-11-22 15:52:40",
                        "birthdate": "2002-12-15",
                        "role": "TRAINER",
                        "credit_amount": "0.00",
                        "isSocial": "YES",
                        "dark_mode": "light",
                        "status": "ACTIVE",
                        "profile_picture": "default-avatar.png",
                        "created_at": "2025-11-24T00:09:07.000000Z",
                        "updated_at": "2025-12-06T07:48:48.000000Z"
                    },
                    "borrowed_books": [
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 54,
                            "book_res_id": 32,
                            "book_id": 6,
                            "book_copy_id": 96,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": {
                                "id": 96,
                                "book_id": 6,
                                "unique_identifier": "NMP-BOOK-13063481",
                                "status": "AVAILABLE",
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-12-05T02:30:46.000000Z"
                            },
                            "books": {
                                "id": 6,
                                "book_catalog_id": 6,
                                "status": "ACTIVE",
                                "photo": "cd9bc86a-e887-47d4-ab3c-880cef6679ba.png",
                                "pdf_copy": null,
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-11-29T05:06:34.000000Z",
                                "catalog": {
                                    "id": 6,
                                    "book_genre_id": 1,
                                    "title": "Ut cupidatat cumque",
                                    "author": "Quo blanditiis beata",
                                    "language": "Aperiam est vitae d",
                                    "isbn": "Dolorem magnam perfe",
                                    "edition": "Quibusdam officiis s",
                                    "bibliography": "2002",
                                    "description": "Quo Nam fuga Sed el.. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "1985",
                                    "created_at": "2025-11-29T05:06:34.000000Z",
                                    "updated_at": "2025-11-29T05:06:34.000000Z",
                                    "genre": {
                                        "id": 1,
                                        "name": "Horror",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-24T03:38:31.000000Z",
                                        "updated_at": "2025-11-24T03:38:31.000000Z"
                                    }
                                }
                            }
                        }
                    ],
                    "csm": null
                },
                {
                    "id": 32,
                    "user_id": 202500003,
                    "trace_number": "NMP144423394985",
                    "from_date": "2025-12-06",
                    "to_date": "2025-12-13",
                    "purpose": "Access required training materials that aren't online",
                    "status": "ACTIVE",
                    "type": "ONLINE",
                    "created_at": "2025-12-06T06:44:23.000000Z",
                    "updated_at": "2025-12-06T06:44:23.000000Z",
                    "trainee": {
                        "id": 202500003,
                        "fname": "SAMPLE",
                        "lname": "SAMPLE",
                        "mname": "SAMPLE",
                        "suffix": "JR.",
                        "email": "allenalfred.beato4@gmail.com",
                        "gender": "FEMALE",
                        "email_verified_at": "2025-11-22 15:52:40",
                        "birthdate": "2002-12-15",
                        "role": "TRAINER",
                        "credit_amount": "0.00",
                        "isSocial": "YES",
                        "dark_mode": "light",
                        "status": "ACTIVE",
                        "profile_picture": "default-avatar.png",
                        "created_at": "2025-11-24T00:09:07.000000Z",
                        "updated_at": "2025-12-06T07:48:48.000000Z"
                    },
                    "borrowed_books": [
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 54,
                            "book_res_id": 32,
                            "book_id": 6,
                            "book_copy_id": 96,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": {
                                "id": 96,
                                "book_id": 6,
                                "unique_identifier": "NMP-BOOK-13063481",
                                "status": "AVAILABLE",
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-12-05T02:30:46.000000Z"
                            },
                            "books": {
                                "id": 6,
                                "book_catalog_id": 6,
                                "status": "ACTIVE",
                                "photo": "cd9bc86a-e887-47d4-ab3c-880cef6679ba.png",
                                "pdf_copy": null,
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-11-29T05:06:34.000000Z",
                                "catalog": {
                                    "id": 6,
                                    "book_genre_id": 1,
                                    "title": "Ut cupidatat cumque",
                                    "author": "Quo blanditiis beata",
                                    "language": "Aperiam est vitae d",
                                    "isbn": "Dolorem magnam perfe",
                                    "edition": "Quibusdam officiis s",
                                    "bibliography": "2002",
                                    "description": "Quo Nam fuga Sed el.. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "1985",
                                    "created_at": "2025-11-29T05:06:34.000000Z",
                                    "updated_at": "2025-11-29T05:06:34.000000Z",
                                    "genre": {
                                        "id": 1,
                                        "name": "Horror",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-24T03:38:31.000000Z",
                                        "updated_at": "2025-11-24T03:38:31.000000Z"
                                    }
                                }
                            }
                        }
                    ],
                    "csm": null
                },
                {
                    "id": 32,
                    "user_id": 202500003,
                    "trace_number": "NMP144423394985",
                    "from_date": "2025-12-06",
                    "to_date": "2025-12-13",
                    "purpose": "Access required training materials that aren't online",
                    "status": "ACTIVE",
                    "type": "ONLINE",
                    "created_at": "2025-12-06T06:44:23.000000Z",
                    "updated_at": "2025-12-06T06:44:23.000000Z",
                    "trainee": {
                        "id": 202500003,
                        "fname": "SAMPLE",
                        "lname": "SAMPLE",
                        "mname": "SAMPLE",
                        "suffix": "JR.",
                        "email": "allenalfred.beato4@gmail.com",
                        "gender": "FEMALE",
                        "email_verified_at": "2025-11-22 15:52:40",
                        "birthdate": "2002-12-15",
                        "role": "TRAINER",
                        "credit_amount": "0.00",
                        "isSocial": "YES",
                        "dark_mode": "light",
                        "status": "ACTIVE",
                        "profile_picture": "default-avatar.png",
                        "created_at": "2025-11-24T00:09:07.000000Z",
                        "updated_at": "2025-12-06T07:48:48.000000Z"
                    },
                    "borrowed_books": [
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 54,
                            "book_res_id": 32,
                            "book_id": 6,
                            "book_copy_id": 96,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": {
                                "id": 96,
                                "book_id": 6,
                                "unique_identifier": "NMP-BOOK-13063481",
                                "status": "AVAILABLE",
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-12-05T02:30:46.000000Z"
                            },
                            "books": {
                                "id": 6,
                                "book_catalog_id": 6,
                                "status": "ACTIVE",
                                "photo": "cd9bc86a-e887-47d4-ab3c-880cef6679ba.png",
                                "pdf_copy": null,
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-11-29T05:06:34.000000Z",
                                "catalog": {
                                    "id": 6,
                                    "book_genre_id": 1,
                                    "title": "Ut cupidatat cumque",
                                    "author": "Quo blanditiis beata",
                                    "language": "Aperiam est vitae d",
                                    "isbn": "Dolorem magnam perfe",
                                    "edition": "Quibusdam officiis s",
                                    "bibliography": "2002",
                                    "description": "Quo Nam fuga Sed el.. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "1985",
                                    "created_at": "2025-11-29T05:06:34.000000Z",
                                    "updated_at": "2025-11-29T05:06:34.000000Z",
                                    "genre": {
                                        "id": 1,
                                        "name": "Horror",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-24T03:38:31.000000Z",
                                        "updated_at": "2025-11-24T03:38:31.000000Z"
                                    }
                                }
                            }
                        }
                    ],
                    "csm": null
                },
                {
                    "id": 32,
                    "user_id": 202500003,
                    "trace_number": "NMP144423394985",
                    "from_date": "2025-12-06",
                    "to_date": "2025-12-13",
                    "purpose": "Access required training materials that aren't online",
                    "status": "ACTIVE",
                    "type": "ONLINE",
                    "created_at": "2025-12-06T06:44:23.000000Z",
                    "updated_at": "2025-12-06T06:44:23.000000Z",
                    "trainee": {
                        "id": 202500003,
                        "fname": "SAMPLE",
                        "lname": "SAMPLE",
                        "mname": "SAMPLE",
                        "suffix": "JR.",
                        "email": "allenalfred.beato4@gmail.com",
                        "gender": "FEMALE",
                        "email_verified_at": "2025-11-22 15:52:40",
                        "birthdate": "2002-12-15",
                        "role": "TRAINER",
                        "credit_amount": "0.00",
                        "isSocial": "YES",
                        "dark_mode": "light",
                        "status": "ACTIVE",
                        "profile_picture": "default-avatar.png",
                        "created_at": "2025-11-24T00:09:07.000000Z",
                        "updated_at": "2025-12-06T07:48:48.000000Z"
                    },
                    "borrowed_books": [
                        {
                            "id": 53,
                            "book_res_id": 32,
                            "book_id": 7,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": null,
                            "books": {
                                "id": 7,
                                "book_catalog_id": 7,
                                "status": "ACTIVE",
                                "photo": "a373331e-c373-4996-9f65-6e548eedb4f6.png",
                                "pdf_copy": "913ffb74-e49a-4757-8863-82e918ea3ac5.pdf",
                                "created_at": "2025-11-29T05:20:47.000000Z",
                                "updated_at": "2025-11-29T05:20:47.000000Z",
                                "catalog": {
                                    "id": 7,
                                    "book_genre_id": 3,
                                    "title": "Die Ewige Stadt",
                                    "author": "Klaus Richter",
                                    "language": "German",
                                    "isbn": "978-3832194600",
                                    "edition": "Pocket",
                                    "bibliography": "Further Reading",
                                    "description": "A richly detailed cultural guide focusing on the lesser-known archaeological sites and modern art districts of Rome. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "2016",
                                    "created_at": "2025-11-29T05:20:47.000000Z",
                                    "updated_at": "2025-11-29T05:20:47.000000Z",
                                    "genre": {
                                        "id": 3,
                                        "name": "Novel",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:24:52.000000Z",
                                        "updated_at": "2025-11-28T05:24:52.000000Z"
                                    }
                                }
                            }
                        },
                        {
                            "id": 54,
                            "book_res_id": 32,
                            "book_id": 6,
                            "book_copy_id": 96,
                            "status": "PENDING",
                            "created_at": "2025-12-06T06:44:23.000000Z",
                            "updated_at": "2025-12-06T06:44:23.000000Z",
                            "book": {
                                "id": 96,
                                "book_id": 6,
                                "unique_identifier": "NMP-BOOK-13063481",
                                "status": "AVAILABLE",
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-12-05T02:30:46.000000Z"
                            },
                            "books": {
                                "id": 6,
                                "book_catalog_id": 6,
                                "status": "ACTIVE",
                                "photo": "cd9bc86a-e887-47d4-ab3c-880cef6679ba.png",
                                "pdf_copy": null,
                                "created_at": "2025-11-29T05:06:34.000000Z",
                                "updated_at": "2025-11-29T05:06:34.000000Z",
                                "catalog": {
                                    "id": 6,
                                    "book_genre_id": 1,
                                    "title": "Ut cupidatat cumque",
                                    "author": "Quo blanditiis beata",
                                    "language": "Aperiam est vitae d",
                                    "isbn": "Dolorem magnam perfe",
                                    "edition": "Quibusdam officiis s",
                                    "bibliography": "2002",
                                    "description": "Quo Nam fuga Sed el.. t looks like the provided JSON data is an object containing information about a reservation and the books borrowed under it, and you're asking to process the borrowed books part of the data, specifically to add an index property to each item based on its position modulo 10.\r\n\r\nHowever, the provided JSON structure uses the key borrowed_books which contains the array of books. The request seems to be based on an assumption of a structure like",
                                    "publication_year": "1985",
                                    "created_at": "2025-11-29T05:06:34.000000Z",
                                    "updated_at": "2025-11-29T05:06:34.000000Z",
                                    "genre": {
                                        "id": 1,
                                        "name": "Horror",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-24T03:38:31.000000Z",
                                        "updated_at": "2025-11-24T03:38:31.000000Z"
                                    }
                                }
                            }
                        }
                    ],
                    "csm": null
                },
                {
                    "id": 33,
                    "user_id": 202500003,
                    "trace_number": "NMP151903297365",
                    "from_date": "2025-12-06",
                    "to_date": "2025-12-06",
                    "purpose": "😁😁😁😁😁😁😁😁😁😁😁👌💕",
                    "status": "ACTIVE",
                    "type": "ONLINE",
                    "created_at": "2025-12-06T07:19:03.000000Z",
                    "updated_at": "2025-12-06T07:19:03.000000Z",
                    "trainee": {
                        "id": 202500003,
                        "fname": "SAMPLE",
                        "lname": "SAMPLE",
                        "mname": "SAMPLE",
                        "suffix": "JR.",
                        "email": "allenalfred.beato4@gmail.com",
                        "gender": "FEMALE",
                        "email_verified_at": "2025-11-22 15:52:40",
                        "birthdate": "2002-12-15",
                        "role": "TRAINER",
                        "credit_amount": "0.00",
                        "isSocial": "YES",
                        "dark_mode": "light",
                        "status": "ACTIVE",
                        "profile_picture": "default-avatar.png",
                        "created_at": "2025-11-24T00:09:07.000000Z",
                        "updated_at": "2025-12-06T07:48:48.000000Z"
                    },
                    "borrowed_books": [
                        {
                            "id": 55,
                            "book_res_id": 33,
                            "book_id": 11,
                            "book_copy_id": null,
                            "status": "PENDING",
                            "created_at": "2025-12-06T07:19:03.000000Z",
                            "updated_at": "2025-12-06T07:19:03.000000Z",
                            "book": null,
                            "books": {
                                "id": 11,
                                "book_catalog_id": 11,
                                "status": "ACTIVE",
                                "photo": "cd9bc86a-e887-47d4-ab3c-880cef6679ba.png",
                                "pdf_copy": "e317adec-8f67-4e1f-bcfe-facbed1b1bc1.pdf",
                                "created_at": "2025-12-04T07:59:28.000000Z",
                                "updated_at": "2025-12-04T07:59:28.000000Z",
                                "catalog": {
                                    "id": 11,
                                    "book_genre_id": 4,
                                    "title": "Nobis necessitatibus",
                                    "author": "Rerum eos rem tempo",
                                    "language": "Odio magna accusamus",
                                    "isbn": "Sit a dolor cupidata",
                                    "edition": "Facilis dolore earum",
                                    "bibliography": "1984",
                                    "description": "Error incididunt lab",
                                    "publication_year": "1992",
                                    "created_at": "2025-12-04T08:00:04.000000Z",
                                    "updated_at": "2025-12-04T08:00:04.000000Z",
                                    "genre": {
                                        "id": 4,
                                        "name": "Science Fiction",
                                        "status": "ACTIVE",
                                        "created_at": "2025-11-28T05:25:04.000000Z",
                                        "updated_at": "2025-11-28T05:25:18.000000Z"
                                    }
                                }
                            }
                        }
                    ],
                    "csm": null
                }
            ];

            setBookReservation(processedData);
            setFilteredReservation(processedData);
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(12);

    const handleChangePage = (_, newPage) => setPage(newPage);

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(event.target.value);
        setPage(0);
    };

    const handleSearch = (e) => {
        // Handle input change: 'e' can be a synthetic event or a direct string value
        const newSearchText = typeof e === 'string' ? e : e.target.value;
        setSearchText(newSearchText);

        const value = String(newSearchText).trim().toLowerCase();

        const excludedKeys = [
            'trainee', 'csm', 'user_id', 'id', 'photo', 'created_at', 'updated_at',
            'book_res_id', 'book_id', 'book_copy_id', 'book', 'books', 'book_catalog_id', 'book_genre_id',
            'reservation_id', 'reservation_trace_number', 'reservation_purpose'
        ];

        if (value.length > 0) {
            const filtered = filteredReservation.filter((bookItem) => {
                const catalog = bookItem.books.catalog;
                const bookType = bookItem.books.pdf_copy !== null ? 'EBOOK' : 'PHYSICAL';

                // Combine all properties we want to search over
                const searchableProperties = {
                    ...catalog,
                    type: bookType,
                    status: bookItem.status,
                };

                for (const key in searchableProperties) {
                    if (!excludedKeys.includes(key) && Object.prototype.hasOwnProperty.call(searchableProperties, key)) {
                        let propertyValue = searchableProperties[key];

                        if (key === 'genre' && propertyValue && propertyValue.name) {
                            propertyValue = propertyValue.name;
                        }

                        if (String(propertyValue).toLowerCase().includes(value)) {
                            return true;
                        }
                    }
                }

                return false;
            });

            setFilteredReservation(filtered);
        } else {
            setFilteredReservation(bookReservation);
        }
    };


    return (
        <>
            {
                isFetching 
                    ? <SkeletonLoader onViewMode="update" />
                    : bookReservation.length > 0
                        ? <>
                            <div className="card border-none shadow-0 mt-0 shadow-sm rounded-bottom bg-white">
                                <div className="card-body pt-2 pb-3">
                                    <FormControl fullWidth size='small' margin='dense' variant="outlined">
                                        <InputLabel htmlFor="requestBookSearch">Search</InputLabel>
                                        <OutlinedInput
                                            value={searchText}
                                            onChange={(e) => handleSearch(e.target.value)}
                                            id="requestBookSearch"
                                            type="text"
                                            label={<p>Search</p>}
                                        />
                                    </FormControl>
                                </div>
                            </div>

                            <div className="row">
                                {
                                    filteredReservation.map((book, index) => (
                                        <div key={index} className="col-xl-3">
                                            <div className="card bookCard border-none shadow-0 mt-0 shadow-sm rounded-bottom bg-white">
                                                <div className="card-header">
                                                    <div className="d-flex align-items-center justify-content-between">
                                                        <span>{ book.trace_number }</span>
                                                        <span className="material-icons-outlined">launch</span>
                                                    </div>
                                                </div>

                                                <div className="card-body">
                                                    <div className="row mb-2">
                                                        {
                                                            book.borrowed_books.slice(0, 3).map((book, index) => (
                                                                <div className="col-3 px-1">
                                                                    <img className="img-fluid rounded" key={index} src={`${urlWithoutToken}/book-uploaded-files/image/${book.books.photo}`} />
                                                                </div>
                                                            ))
                                                        }

                                                        {
                                                            book.borrowed_books.length > 3 &&
                                                            <div className="col-3 d-flex justify-content-center align-items-center bg-light rounded" style={{  userSelect: 'none' }}>
                                                                +{book.borrowed_books.length - 3} more
                                                            </div>
                                                        }
                                                    </div>

                                                    Requested on: { formatDateToReadable(book.created_at) }<br />
                                                    Status: { book.status }<br />
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                }
                            </div>

                            <TablePagination
                                component="div"
                                count={filteredReservation.length}
                                page={page}
                                sx={{
                                    '& .MuiTablePagination-displayedRows': {
                                        display: 'flex',
                                        alignItems: 'center',
                                        margin: '0 0px', 
                                        userSelect: 'none'
                                    },
                                    '& .MuiTablePagination-toolbar': {
                                        display: 'flex',
                                        alignItems: 'center',
                                    },
                                    '& .MuiTablePagination-selectLabel': {
                                        display: 'flex',
                                        alignItems: 'center',
                                        paddingTop: '12px !important',
                                        marginTop: '0px !important'
                                    },
                                    '& .MuiTablePagination-select': {
                                        marginRight: '10px'
                                    }
                                }}
                                className='text-muted small'
                                onPageChange={handleChangePage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                                rowsPerPage={rowsPerPage}
                                rowsPerPageOptions={[12, 24, 36, 60]}
                                labelRowsPerPage={"Books per page:"}
                            />
                        </> : <NoDataFound message="No data found." />
            }
            
        </>
    )
}

export default LMRContent;