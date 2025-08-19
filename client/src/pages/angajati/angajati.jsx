import React, { useEffect, useState } from "react";
import "./angajati.scss"
import CardAngajati from "../../components/CardAngajati/cardAngajati";
import useFetch from "../../hooks/useFetch";
import { makeRequest } from "../../makeRequest";
import { toast } from "react-toastify"
import axios from "axios";
import { Row, Col } from "react-bootstrap";

const Angajati = () => {

    const [angajati, setAngajati] = useState(null);
    const [userRol, setUserRol] = useState(null);
    const [user, setUser] = useState(null);

    const token = localStorage.getItem('user');
    const parsedToken = token ? JSON.parse(token) : null;
    const jwt = parsedToken?.jwt;
    const contLogat = parsedToken?.userID;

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
                    setUserRol(result?.data.Rol);
                }
            } catch (error) {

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
                    setUser(result?.data);
                }
            } catch (error) {

            }
        };
        fetchData();
    }, []);

    //afisare angajati/proprietari
    useEffect(() => {
        const fetchData = async () => {
            try {
                if (token, userRol) {
                    let apiUrl = "";
                    if (userRol === "Proprietar") {
                        apiUrl = `http://localhost:1337/api/users?filters[sefs][id][$eq]=${contLogat}`;
                    } else if (userRol === "Angajat") {
                        apiUrl = `http://localhost:1337/api/users/me?populate=sefs`;
                    }

                    const result = await axios(apiUrl, {
                        headers: {
                            Authorization: `bearer ${jwt}`,
                        },
                    });
                    setAngajati(result.data);
                    if (userRol === "Proprietar") {
                        setAngajati(result.data);
                    } else if (userRol === "Angajat") {
                        setAngajati(result.data.sefs);
                    }
                }
            } catch (error) {
                console.error(error);
            }
        };

        fetchData();
    }, [token, userRol]);



    const apiUrl = userRol === 'Proprietar'
        ? `/cerere-angajares?filters[CerereSef][id][$eq]=${contLogat}&populate=CerereSef&populate=CerereAngajat`
        : `/cerere-angajares?filters[CerereAngajat][id][$eq]=${contLogat}&populate=CerereSef&populate=CerereAngajat`;

    const { data, loading, error } = useFetch(apiUrl);

    const cerere = { CerereSef: "", CerereAngajat: "", Stare: "" };
    const [incarcareCerere, setIncarcareCerere] = useState(cerere);
    const [users, setUsers] = useState(null);


    useEffect(() => {
        const fetchData = async () => {
            try {
                if (token) {
                    const result = await axios(
                        `http://localhost:1337/api/users?filters[Rol][$eq]=Proprietar`,
                        {
                            headers: {
                                Authorization: `bearer ${jwt}`,
                            },
                        }
                    );
                    setUsers(result.data);
                }
            } catch (error) {

            }
        };

        fetchData();

    }, []);

    const handleCerereChange = ({ target }) => {
        const { name, value } = target;
        setIncarcareCerere((currentCerere) => ({
            ...currentCerere,
            [name]: value,
        }));
    };

    const incarcaCerere = async () => {
        incarcareCerere.CerereAngajat = contLogat;
        incarcareCerere.Stare = "Trimis";
        //console.log(incarcareCerere);
        try {
            if (incarcareCerere.CerereSef && incarcareCerere.CerereAngajat && incarcareCerere.Stare) {
                const payload = { data: incarcareCerere };
                const res = await makeRequest.post("/cerere-angajares", payload);
                if (res) {
                    setIncarcareCerere(cerere);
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

    // console.log(user);
    return (
        <div className="angajati">
            <div className="sus">
                {userRol === 'Angajat' && (
                    <div className="col-md-3 mt-3">

                        <select name="CerereSef" value={incarcareCerere.CerereSef} onChange={handleCerereChange} className="form-control">
                            <option value="" disabled hidden>Cerere Angajare</option>
                            {users?.map((item) => {
                                if (contLogat !== item.id) {
                                    return <option key={item.id} value={item.id}>{item?.username}</option>;
                                }
                                return null;
                            })}
                        </select>



                        <div className="md-2">
                            <button className="btn btn-primary" onClick={incarcaCerere}>Trimite</button>
                        </div>
                        
                    </div>
                )}
            </div>
            {userRol === 'Proprietar' && (
                <Row>
                    <Col>
                    <h2 className="text-center">Cereri angajare</h2>
                        {data?.map((item) => {
                            if (item.attributes?.Stare === "Trimis") {
                                return <CardAngajati item={item} userRol={userRol} key={item.id} tip={"Trimise"}/>;
                            }
                            return null;
                        })
                        }
                    </Col>
                    <Col>
                    <h2 className="text-center">Angajati</h2>
                        {angajati?.map((item) =>
                            <div key={item.id}>
                                <CardAngajati item={item} userRol={"Angajati"} tip={"Angajati"}/>
                            </div>
                        )}
                    </Col>
                </Row>
            )}

            {userRol === 'Angajat' && (
                <Row>
                    <Col>
                    <h2 className="text-center">Cereri angajare</h2>
                        {
                            data?.map((item) => {
                                if (item.attributes?.Stare === "Trimis") {
                                    return <CardAngajati item={item} userRol={userRol} key={item.id} />;
                                }
                                return null;
                            })
                        }

                    </Col>
                    <Col>
                    <h2 className="text-center">Colaboratori</h2>
                        {angajati?.map((item) =>
                            <div key={item.id}>
                                <CardAngajati item={item} userRol={"Proprietari"} />
                            </div>
                        )}
                    </Col>
                </Row>
            )}




        </div>
    );
}

export default Angajati;
