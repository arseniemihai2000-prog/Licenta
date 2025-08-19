import React, { useEffect, useState } from "react";
import "./cardPlati.scss"
import axios from "axios";
import { toast } from "react-toastify";
import { makeRequest } from "../../makeRequest";
import useFetch from "../../hooks/useFetch";

const CardPlati = ({ item, userRol, Stare }) => {

    const token = localStorage.getItem('user');
    const parsedToken = token ? JSON.parse(token) : null;
    const jwt = parsedToken?.jwt;
    const contLogat = parsedToken?.userID;

    let idAngajat;
    if (userRol === "Proprietar") {
        idAngajat = item.attributes.sarcina.data.attributes.receive.data.id;
    } else {
        idAngajat = item.attributes.sarcina.data.attributes.send.data.id;
    }

    //console.log(item.attributes.sarcina.data.attributes.send.data.id);

    const rating = { rating: "", user: idAngajat };
    const [incarcareRating, setIncarcareRating] = useState(rating);


    const incarcaRating = async () => {
        incarcareRating.send = contLogat;
        try {
            if (incarcareRating.rating && incarcareRating.user) {
                const payload = { data: incarcareRating };
                const res = await makeRequest.post("/ratings", payload);
                if (res) {
                    setIncarcareRating(rating);
                }
            }

        } catch (error) {
            toast.error(error.message, {
                hideProgressBar: true,
            });
        }
    };

    const starePlata = async (taskId, newStare) => {
        if (userRol === "Proprietar") {
            try {
                if (incarcareRating.rating) {
                    const payload = { data: { Stare: newStare } };
                    await axios.put(`http://localhost:1337/api/platis/${taskId}`, payload, {
                        headers: {
                            Authorization: `bearer ${jwt}`,
                        },
                    });

                    toast.success("Plata a fost actualizat.");
                } else {
                    toast.error("Trebuie lasata o nota.");
                }
            } catch (error) {
                toast.error("Eroare la actualizarea Platii.");
            }
        } else {
            try {
                const payload = { data: { Stare: newStare } };
                await axios.put(`http://localhost:1337/api/platis/${taskId}`, payload, {
                    headers: {
                        Authorization: `bearer ${jwt}`,
                    },
                });
                toast.success("Plata a fost acceptata.");
            } catch (error) {
                toast.error("Eroare la actualizarea Platii.");
            }
        }

    };

    const handleUserChange = ({ target }) => {
        const { name, value, checked } = target;
        setIncarcareRating((currentUser) => ({
            ...currentUser,
            [name]: value, // actualizare valorii rating.rating
        }));
    };

    //console.log(incarcareRating);

    const { data, loading, error } = useFetch(`/platis/${item.id}?populate=sarcina`);
    const idSarcina = data?.attributes.sarcina.data.id;
    //console.log("idSarcina", idSarcina);

    //console.log(idDataSarcina);

    return (
        <div>
            {userRol === "Proprietar" && (
                <div className="plati" style={{width: "660px"}}>
                    <div className="card shadow mb-4">
                        <div className="card-header py-2">
                            <div className="d-flex align-items-center justify-content-between">
                                <h6 className="m-3 font-weight-bold">Angajat: {item.attributes?.sarcina.data.attributes.receive.data.attributes.username}</h6>
                                {Stare === "Trimis" && (
                                <div className="form-inline d-flex" style={{ marginBottom: '-23px' }}>
                                    <h6>Rating: </h6>
                                    <input type="checkbox" id="1" name="rating" value="1" checked={incarcareRating.rating === "1"} onChange={handleUserChange} className="form-check-input" />
                                    <label htmlFor="1" className="form-check-label">1</label>
                                    <input type="checkbox" id="2" name="rating" value="2" checked={incarcareRating.rating === "2"} onChange={handleUserChange} className="form-check-input" />
                                    <label htmlFor="2" className="form-check-label">2</label>
                                    <input type="checkbox" id="3" name="rating" value="3" checked={incarcareRating.rating === "3"} onChange={handleUserChange} className="form-check-input" />
                                    <label htmlFor="3" className="form-check-label">3</label>
                                    <input type="checkbox" id="4" name="rating" value="4" checked={incarcareRating.rating === "4"} onChange={handleUserChange} className="form-check-input" />
                                    <label htmlFor="4" className="form-check-label">4</label>
                                    <input type="checkbox" id="5" name="rating" value="5" checked={incarcareRating.rating === "5"} onChange={handleUserChange} className="form-check-input" />
                                    <label htmlFor="5" className="form-check-label">5</label>
                                </div>
                                )}
                            </div>
                        </div>
                        <div className="card-body">
                            {item.attributes?.sarcina.data.attributes.Task}
                            <div>
                                Aveti de platata: {item.attributes?.Pret}Ron
                            </div>
                            {Stare === "Trimis" && (
                                <div className="form-inline">
                                    <button variant="danger" onClick={() => { starePlata(item.id, "Platit"); incarcaRating() }} className="platitbtn">
                                        Plateste
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {userRol === "Angajat" && (
                <div className="plati">
                    <div className="card shadow mb-4">
                        <div className="card-header py-2">
                            <h6 className="m-0 font-weight-bold">{item.attributes?.sarcina.data.attributes.send.data.attributes.username}</h6>
                        </div>
                        <div className="card-body">
                            {item.attributes?.sarcina.data.attributes.Task}
                            <div>
                                Aveti de primit: {item.attributes?.Pret}Ron
                            </div>
                            {Stare === "Platit" && (
                                <>
                                    <button variant="danger" onClick={() => { starePlata(item.id, "Primit") }} className="platitbtn">
                                        Primit
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>


    )
}

export default CardPlati