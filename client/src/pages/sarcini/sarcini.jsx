import React, { useEffect, useState } from "react";
import "./sarcini.scss"
import CardSarcini from "../../components/CardSarcini/cardSarcini";
import useFetch from "../../hooks/useFetch";
import axios from "axios";
import { makeRequest } from "../../makeRequest";
import { toast } from "react-toastify";
import { Row, Col } from "react-bootstrap";
import Select from 'react-select';
import Star from "../../components/stea/stea";

const sarcina = { Task: "", receive: "", send: "", stare: "", locatie: [] };

const Sarcini = () => {

    const [users, setUsers] = useState(null);
    const [userRol, setUserRol] = useState(null);
    const [userProfesies, setUserProfesies] = useState(null);
    const [profesies, setProfesies] = useState("");

    const token = localStorage.getItem('user');
    const parsedToken = token ? JSON.parse(token) : null;
    const jwt = parsedToken?.jwt;
    const contLogat = parsedToken?.userID;

    const apiUrl = userRol === 'Angajat'
        ? `/sarcinis?filters[receive][id][$eq]=${contLogat}&populate=send&populate=receive&populate=locatie`
        : `/sarcinis?filters[send][id][$eq]=${contLogat}&populate=send&populate=receive&populate=locatie`;

    const { data, loading, error } = useFetch(apiUrl);
    //console.log(data);


    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await makeRequest.get("/profesies");
                if (res) {
                    setUserProfesies(res.data.data);
                }
            } catch (error) {
                toast.error("Eroare", {
                    hideProgressBar: true,
                });
            }
        };
        fetchData();
    }, []);


    useEffect(() => {
        const fetchData = async () => {
            try {
                if (token) {
                    const result = await axios(
                        `http://localhost:1337/api/users/me`,
                        {
                            headers: {
                                Authorization: `bearer ${jwt}`,
                            },
                        }
                    );
                    setUserRol(result.data.Rol);
                }
            } catch (error) {
                console.log(error);
            }
        };
        fetchData();
    }, []);


    useEffect(() => {
        const fetchData = async () => {
            try {
                if (token && profesies) {
                    const res = await makeRequest.get(
                        `/users?populate=sefs&filters[sefs]$contains=${contLogat}&filters[profesies]$contains=${profesies}`,
                        {
                            headers: {
                                Authorization: `bearer ${jwt}`,
                            },
                        }
                    );
                    setUsers(res.data);
                }
            } catch (error) {
                // Gestionați eroarea
            }
        };

        fetchData();
    }, [token, contLogat, profesies, jwt]);



    const [incarcareSarcina, setIncarcareSarcina] = useState(sarcina);
    // console.log(incarcareSarcina)

    const incarcaTask = async () => {
        incarcareSarcina.send = contLogat;
        try {
            if (incarcareSarcina.Task && incarcareSarcina.send && incarcareSarcina.receive && incarcareSarcina.locatie) {
                const payload = { data: incarcareSarcina };
                const res = await makeRequest.post("/sarcinis", payload);
                if (res) {
                    setIncarcareSarcina(sarcina);
                    setProfesies("");
                    setLocaties("");
                }
            } else {
                toast.error("Toate campurile trebuie completate", {
                    hideProgressBar: true,
                });
            }

        } catch (error) {
            toast.error(error.message, {
                hideProgressBar: true,
            });
        }
    };

    const handleSarciniChange = ({ target }) => {
        const { name, value } = target;
        setIncarcareSarcina((currentTask) => ({
            ...currentTask,
            [name]: value,
            stare: "Trimis"
        }));
    };

    const handleProfesieChange = ({ target }) => {
        const { value } = target;
        setProfesies(value);
    };


    const [userLocaties, setUserLocaties] = useState(null);
    const [userCamere, setUserCamere] = useState(null);
    const [locaties, setLocaties] = useState("");

    const handleLocatieChange = ({ target }) => {
        const { value } = target;
        setLocaties(value);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await makeRequest.get(`/locaties?populate=user&filters[user][id][$eq]=${contLogat}`);
                if (res) {
                    setUserLocaties(res.data.data);
                }
            } catch (error) {
                toast.error("Eroare", {
                    hideProgressBar: true,
                });
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (token && locaties) {
                    const res = await makeRequest.get(`/cameres?populate=locatie&filters[locatie][id][$eq]=${locaties}`);
                    if (res) {
                        setUserCamere(res.data.data);
                        console.log(res.data.data);
                    }
                }
            } catch (error) {
                toast.error("Eroare", {
                    hideProgressBar: true,
                });
            }
        }
        fetchData();
    }, [token, locaties]);


    const handleCamereChange = (selectedOptions) => {
        const selectedLocatie = selectedOptions.map((option) => option.value);
        setIncarcareSarcina((currentUser) => ({
            ...currentUser,
            locatie: selectedLocatie,
        }));
    };

    //console.log(incarcareSarcina.data);
    //console.log(incarcareSarcina);
    return (
        <div className="sarcini">
            <div className="sus">
            {userRol === 'Proprietar' && (
                <div className="row">
                    <div className="col-md-12 text-center">
                        <input
                            type="text"
                            name="Task"
                            value={incarcareSarcina.Task}
                            onChange={handleSarciniChange}
                            placeholder="Sarcina"
                            className="form-control"
                        />
                    </div>
                    <div className="col-md-3 mt-3">
                        <select
                            name="locatie"
                            value={locaties}
                            onChange={handleLocatieChange}
                            className="form-control"
                        >
                            <option value="" disabled hidden>Locatie</option>
                            {userLocaties?.map((item) => {
                                return (
                                    <option key={item.id} value={item.id}>
                                        {item.attributes?.Nume}
                                    </option>
                                );
                            })}
                        </select>
                    </div>
                    <div className="col-md-3 mt-3">
                        <Select
                            className="select"
                            options={userCamere?.map((item) => ({
                                label: item.attributes?.NumeCamera,
                                value: item.id
                            }))}
                            isMulti
                            closeMenuOnSelect={false}
                            labelKey="label"
                            onChange={handleCamereChange}
                        />
                    </div>
                    <div className="col-md-3 mt-3">
                        <select
                            name="profesies"
                            value={profesies}
                            onChange={handleProfesieChange}
                            className="form-control"
                        >
                            <option value="" disabled hidden>Alege</option>
                            {userProfesies?.map((item) => {
                                return (
                                    <option key={item.id} value={item.id}>
                                        {item.attributes?.nume}
                                    </option>
                                );
                            })}
                        </select>
                    </div>
                    <div className="col-md-3 mt-3">
                        <select
                            name="receive"
                            value={incarcareSarcina.receive}
                            onChange={handleSarciniChange}
                            className="form-control"
                        >
                            <option value="" disabled hidden>Cui trimiti</option>
                            {users?.map((item) => {
                                if (contLogat !== item.id) {
                                    return (
                                        <option key={item.id} value={item.id}>
                                            {item?.username}
                                        </option>
                                    );
                                }
                                return null;
                            })}
                        </select>
                    </div>
                    <div className="md-2">
                        <button className="btn btn-primary" onClick={incarcaTask}>
                            Trimite
                        </button>
                    </div>
                </div>
            )}
</div>



            <div className="jos">
            {userRol === 'Proprietar' && (
                <div className="row mt-3">
                    <div className="col-md-6">
                        <h2 className="text-center">Sarcini trimise</h2>
                        {error ? (
                            "Nu ai trimis sarcini"
                        ) : loading ? (
                            "loading"
                        ) : (
                            data?.map((item) => {
                                if (item.attributes?.stare === "Trimis") {
                                    return (
                                        <CardSarcini item={item} userRol={userRol} key={item.id} />
                                    );
                                }
                                return null;
                            })
                        )}
                    </div>
                    <div className="col-md-6">
                        <h2 className="text-center">Sarcini acceptate</h2>
                        {error ? (
                            "Nu ai sarcini acceptate"
                        ) : loading ? (
                            "loading"
                        ) : (
                            data?.map((item) => {
                                if (item.attributes?.stare === "Acceptat") {
                                    return (
                                        <CardSarcini item={item} userRol={userRol} key={item.id} />
                                    );
                                }
                                return null;
                            })
                        )}
                    </div>
                </div>
            )}

            {userRol === 'Angajat' && (
                <div className="row mt-3">
                    <div className="col-md-6">
                        <h2 className="text-center">Sarcini primite</h2>
                        {error ? (
                            "Nu ai primit sarcini"
                        ) : loading ? (
                            "loading"
                        ) : (
                            data?.map((item) => {
                                if (item.attributes?.stare === "Trimis") {
                                    return (
                                        <CardSarcini item={item} userRol={userRol} key={item.id} />
                                    );
                                }
                                return null;
                            })
                        )}
                    </div>
                    <div className="col-md-6">
                        <h2 className="text-center">Sarcini acceptate</h2>
                        {error ? (
                            "Nu ai primit sarcini"
                        ) : loading ? (
                            "loading"
                        ) : (
                            data?.map((item) => {
                                if (item.attributes?.stare === "Acceptat") {
                                    return (
                                        <CardSarcini item={item} userRol={userRol} key={item.id} />
                                    );
                                }
                                return null;
                            })
                        )}
                    </div>
                </div>
            )}
            </div>
        </div>


    )
}

export default Sarcini