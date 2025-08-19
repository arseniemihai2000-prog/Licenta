import React from "react";
import "./cardProprietati.scss"
import axios from "axios";
import { toast } from "react-toastify";
import { Button } from "react-bootstrap";

const CardProprietati = ({ item }) => {


    const token = localStorage.getItem('user');
    const parsedToken = JSON.parse(token);
    const jwt = parsedToken.jwt;

    const deleteUser = async (userId) => {
        try {
            //await makeRequest.delete(`/api/users/${userId}`);


            axios.delete(
                `http://localhost:1337/api/locaties/${userId}`,
                {
                    headers: {
                        Authorization: `bearer ${jwt}`,
                    },
                }
            );
            toast.success("Locatia a fost șters cu succes.");
        } catch (error) {
            toast.error("Eroare la ștergerea locatiei.");
        }
    };

    return (
        <div className="angajati">
            <div className="card shadow mb-2">
                <div className="card-header py-0">
                    <h6 className="m-3 font-weight-bold">{item.attributes?.Nume}  </h6>
                </div>
                <div className="card-body">
                <h6>Adresa: {item.attributes?.Adresa}</h6>
                <h6>NrCamere: {item.attributes?.NrCamere}</h6>
                <button variant="danger" onClick={() => deleteUser(item.id)} className="delbtnp">
                    Șterge
                </button>
                </div>
                {/* <div className="card-body">
                    {item?.NrTelefon}
                    
                </div> */}
            </div>
        </div>
    )
}

export default CardProprietati