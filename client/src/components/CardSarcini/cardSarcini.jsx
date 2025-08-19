import React, { useState } from "react";
import "./cardSarcini.scss"
import { toast } from "react-toastify";
import axios from "axios";
import { makeRequest } from "../../makeRequest";
import useFetch from "../../hooks/useFetch";

const plata = { Pret: "", sarcina: "", Stare: "" };

const CardSarcini = ({ item, userRol }) => {


    const token = localStorage.getItem('user');
    const parsedToken = token ? JSON.parse(token) : null;
    const jwt = parsedToken?.jwt;
    const contLogat = parsedToken?.userID;

    const stareTask = async (taskId, newStare) => {
        try {
            const payload = { data: { stare: newStare } };
            await axios.put(`http://localhost:1337/api/sarcinis/${taskId}`, payload, {
                headers: {
                    Authorization: `bearer ${jwt}`,
                },
            });

            toast.success("Taskul a fost actualizat.");
        } catch (error) {
            toast.error("Eroare la actualizarea Taskului.");
        }
    };

    const [incarcarePlata, setIncarcarePlata] = useState(plata);
    // console.log(incarcarePlata)

    const incarcaPlata = async (sarcina) => {
        incarcarePlata.sarcina = sarcina;
        incarcarePlata.Stare = "Trimis";
        try {
            if (incarcarePlata.Pret && incarcarePlata.sarcina && incarcarePlata.Stare) {
                const payload = { data: incarcarePlata };
                const res = await makeRequest.post("/platis", payload);
                if (res) {
                    setIncarcarePlata(plata);
                    stareTask(sarcina, "Finalizat");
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

    const handleSumaChange = ({ target }) => {
        const { name, value } = target;

        // Validate if the entered value is a number
        if (name === "Pret" && isNaN(value) && value > 0) {
            return; // Don't update the state if the value is not a number
        }

        // Update the state
        setIncarcarePlata((currentTask) => ({
            ...currentTask,
            [name]: value,
        }));
    };

    let camera;
    let camere;

    item.attributes?.locatie.data.map((itemCamera) => {
        camera = itemCamera.id;
        camere = item.attributes?.locatie.data.map((itemCamera) => itemCamera.attributes.NumeCamera).join(", ");
      });

    const { data, loading, error } = useFetch(`/locaties?filters[cameres]$contains=${camera}`);
    //console.log(data);

    let locatie;
    let adresa;

    data?.map((item) => {
        locatie = item.attributes?.Nume;
        adresa = item.attributes?.Adresa;
    })
    //console.log(item);

    return (
        <div className="sarcinicard">
            <div className="card shadow mb-4">
                <div className="card-header py-2">
                    {userRol === "Angajat" ? (
                        <h6 className="m-0 font-weight-bold">Primit de la: {item.attributes?.send.data.attributes.username}</h6>
                    ) : (
                        <h6 className="m-0 font-weight-bold">Trimis catre: {item.attributes?.receive.data.attributes.username}</h6>
                    )}



                    <h6 className="m-0 font-weight-bold">Nume locatie: {locatie}</h6>
                    <h6 className="m-0 font-weight-bold">Adresa: {adresa}</h6>
                    <h6 className="m-0 font-weight-bold">Camere: {camere}</h6>
                </div>
                <div className="card-body py-5">
                    {item.attributes?.Task}

                    {userRol === "Proprietar" && (
                        <>
                        {item.attributes?.stare === "Trimis" && (
                            <div className="d-flex justify-content-end">
                                <button variant="danger" onClick={() => stareTask(item.id, "Anulat")} className="accbtn">
                                    Anulare
                                </button>
                            </div>
                        )}
                        
                        </>
                    )}

                    {userRol === "Angajat" && (
                        <>
                            {item.attributes?.stare === "Trimis" && (
                                <div className="d-flex justify-content-end">
                                    <button variant="danger" onClick={() => stareTask(item.id, "Acceptat")} className="finalizarebtn">
                                        Accept
                                    </button>

                                    <button variant="danger" onClick={() => stareTask(item.id, "Anulat")} className="refuzbtn">
                                        Refuza
                                    </button>
                                </div>
                            )}
                            {item.attributes?.stare === "Acceptat" && (
                                <div className="d-flex justify-content-end">
                                    <input type="text" name="Pret" value={incarcarePlata.Pret} onChange={handleSumaChange} placeholder="Suma" />
                                    <button variant="danger" onClick={() => { incarcaPlata(item.id) }} className="finbtn">
                                        Finalizat
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>

    )
}

export default CardSarcini