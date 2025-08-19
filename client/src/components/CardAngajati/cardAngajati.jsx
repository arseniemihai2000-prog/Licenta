import React, { useEffect, useState } from "react";
import "./cardAngajati.scss"
import axios from "axios";
import { toast } from "react-toastify";
import { Button } from "react-bootstrap";
import useFetch from "../../hooks/useFetch";
import Star from "../stea/stea";

const CardAngajati = ({ item, userRol, tip }) => {


    const token = localStorage.getItem('user');
    const parsedToken = JSON.parse(token);
    const jwt = parsedToken.jwt;
    const contLogat = parsedToken.userID;


    const [userSefi, setUserSefi] = useState([]);


    //sterge user///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // const deleteUser = async (userId) => {
    //     try {
    //         axios.delete(
    //             `http://localhost:1337/api/users/${userId}`,
    //             {
    //                 headers: {
    //                     Authorization: `bearer ${jwt}`,
    //                 },
    //             }
    //         );
    //         toast.success("Utilizatorul a fost șters cu succes.");
    //     } catch (error) {
    //         toast.error("Eroare la ștergerea utilizatorului.");
    //     }
    // };


    const angajeaza = async (cerereId, newStare) => {
        try {
            const payload = { data: { Stare: newStare } };
            await axios.put(`http://localhost:1337/api/cerere-angajares/${cerereId}`, payload, {
                headers: {
                    Authorization: `bearer ${jwt}`,
                },
            });
            toast.success("Taskul a fost actualizat.");
        } catch (error) {
            toast.error("Eroare la actualizarea Taskului.");
        }
    };

    const Sterge = async (sefId, angajat) => {
        try {
            // Obține lista de sefi actualizată
            let ids = [];
            const fetchData = async () => {
                try {
                    if (token) {
                        const result = await axios(`http://localhost:1337/api/users/${angajat}?populate=sefs`, {
                            headers: {
                                Authorization: `bearer ${jwt}`,
                            },
                        });
                        ids = result.data?.sefs?.map((sef) => sef.id);
                    }
                } catch (error) {
                    console.error(error);
                }
            };

            // Așteaptă finalizarea apelului fetchData și actualizarea valorii ids
            await fetchData();

            // Obține lista de sefi actualizată din starea userSefi
            const updatedSefi = ids.filter((sefs) => sefs !== sefId);
            const payload2 = { sefs: updatedSefi };

            await axios.put(`http://localhost:1337/api/users/${angajat}`, payload2, {
                headers: {
                    Authorization: `bearer ${jwt}`,
                },
            });

            toast.success("Taskul a fost actualizat.");
        } catch (error) {
            toast.error("Eroare la actualizarea Taskului.");
        }
    };


    useEffect(() => {
        const fetchData = async () => {
            try {
                if (token) {
                    const result = await axios(`http://localhost:1337/api/users/${item.attributes?.CerereAngajat?.data?.id}?populate=sefs`, {
                        headers: {
                            Authorization: `bearer ${jwt}`,
                        },
                    });
                    //setUserSefi(result.data.sefs);
                    const ids = result.data?.sefs?.map((sef) => sef.id);
                    setUserSefi(ids);
                }
            } catch (error) {
                console.error(error);
            }
        };
        fetchData();
    }, []);

    const seteazaSef = async (sefId, angajat) => {
        try {
            //aici vreau sa adaug
            const sefiUser = [...userSefi, sefId]
            const payload2 = { sefs: sefiUser };// sau  asa pentru cum am in poza si cica merge     const payload2 = { data: { sefs: sefId } };   ///////// asa nu merge const payload2 = { data: { sefs: [...item.attributes?.sefs, sefId] } }

            await axios.put(`http://localhost:1337/api/users/${angajat}`, payload2, {
                headers: {
                    Authorization: `bearer ${jwt}`,
                },
            });

            toast.success("Taskul a fost actualizat.");
        } catch (error) {
            toast.error("Eroare la actualizarea Taskului.");
        }
    };



    let ratings;
    let average;
    let reviews;

    const apiUrl = tip === 'Trimise'
        ? `/ratings?populate=user&filters[user][id][$eq]=${item.attributes?.CerereAngajat.data.id}`
        : tip === 'Angajati'
            ? `/ratings?populate=user&filters[user][id][$eq]=${item.id}`
            : 'URL-ul-dorit-pentru-else';


    const { data, loading, error } = useFetch(apiUrl);


    if (data) {
        ratings = data.map(item => item.attributes.rating);
        const sum = ratings.reduce((acc, curr) => acc + curr, 0);
        average = sum / ratings.length;
        reviews = ratings.length;
    }



    // if (item.id !== contLogat) {
    //console.log(item);
    return (
        <div className="angajati" style={{width: "660px"}}>

            {userRol === "Angajati" && (
                <div className="card shadow mb-4">
                    <div className="card-header py-2">
                        <h6 className="m-0 font-weight-bold">{item?.username}</h6>
                    </div>
                    <div className="card-body py-0">
                        {item?.NrTelefon}
                        <Star average={average} reviews={reviews} />
                        <button variant="danger" onClick={() => Sterge(contLogat, item.id)} className="delbtnan">
                            Șterge
                        </button>
                    </div>
                </div>
            )}

            {userRol === "Proprietari" && (
                <div className="card shadow mb-4">
                    <div className="card-header py-2">
                        <h6 className="m-0 font-weight-bold">{item?.username}</h6>
                    </div>
                    <div className="card-body">
                        {item?.NrTelefon}
                        
                        <button variant="danger" onClick={() => Sterge(item.id, contLogat)} className="delbtn">
                            Șterge
                        </button>
                    </div>
                </div>
            )}


            {userRol === "Proprietar" && (
                <div className="card shadow mb-4">
                    <div className="card-header py-2">
                        <h6 className="m-0 font-weight-bold">{item.attributes?.CerereAngajat.data.attributes.username}</h6>
                    </div>
                    <div className="card-body py-0">
                        {/* {console.log(item)} */}
                        {item.attributes?.CerereAngajat.data.attributes.NrTelefon}
                        <Star average={average} reviews={reviews} />
                        <div className="d-flex justify-content-end">
                            <button variant="danger" onClick={() => { angajeaza(item.id, "Acceptat"); seteazaSef(item.attributes?.CerereSef?.data?.id, item.attributes?.CerereAngajat?.data?.id); }} className="finalizarebtn">
                                Angajeaza
                            </button>

                            <button variant="danger" onClick={() => { angajeaza(item.id, "Refuzat") }} className="refuzbtn">
                                Refuza
                            </button>
                        </div>

                    </div>
                </div>

            )}

            {userRol === "Angajat" && (

                <div className="card shadow mb-4">
                    <div className="card-header py-2">
                        <h6 className="m-0 font-weight-bold">{item.attributes?.CerereSef.data.attributes.username}</h6>
                    </div>
                    <div className="card-body">
                        {item.attributes?.CerereSef.data.attributes.NrTelefon}
                        <button variant="danger" onClick={() => { angajeaza(item.id, "Refuzat") }} className="Anuleazabtn">
                            Anuleaza
                        </button>
                    </div>
                </div>
            )}


        </div>
    )
    // }
}

export default CardAngajati