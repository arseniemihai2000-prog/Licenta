import React, { useEffect, useState } from "react";
import { toast } from "react-toastify"
import { makeRequest } from "../../makeRequest";
import CardProprietati from "../../components/CardProprietati/cardProprietati";
import useFetch from "../../hooks/useFetch";
import "./proprietati.scss"
import { useNavigate } from "react-router-dom";
import axios from "axios";



const ProprietateInitiala = { Nume: "", NrCamere: "", user: "", Adresa: "" }
const CamereInitiale = { locatie: "" }

const Proprietati = () => {

    const [Camera, setCamera] = useState(CamereInitiale);
    const [Locatie, setLocatie] = useState(ProprietateInitiala);
    const [user, setUser] = useState(null);
    //const [afisareProprietati, setAfisareProprietati] = useState(null);

    const token = localStorage.getItem('user');
    const parsedToken = token ? JSON.parse(token) : null;
    const contLogat = parsedToken?.userID;
    const jwt = parsedToken?.jwt;

    const navigate = useNavigate();

    //verificare rol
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
                    setUser(result.data);
                }
            } catch (error) {

            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        if (user?.Rol !== "Proprietar" && user) {
            navigate("/");
        }
    }, [user]);

    ///////////
    
    const handleLocatieChange = ({ target }) => {
        Locatie.user = contLogat;
        const { name, value } = target;
        // Validate if the entered value is a number
        if (name === "NrCamere" && isNaN(value)) {
          return; // Don't update the state if the value is not a number
        }
        
        // Update the state
        setLocatie((locatieCurenta) => ({
          ...locatieCurenta,
          [name]: value,
        }));
      };
    console.log(Locatie);

    const insertLocatie = async () => {
        try {
            console.log(Locatie);
            if (Locatie.Nume && Locatie.NrCamere && Locatie.user && Locatie.Adresa) {
                const res = await makeRequest.post("/locaties", { data: Locatie });
                if (res) {
                    const locatieId = res.data.data.id;
                    const NumarCamere = Locatie.NrCamere
                    setLocatie(ProprietateInitiala);
                    console.log(res.data.data.id);
                    //document.location.reload(true)
                    toast.success("Locatie adaugata", {
                        hideProgressBar: true,
                    });
                    if (locatieId) {
                        const insertCamere = async () => {
                            try {
                                const camere = [];
                                for (let i = 0; i < NumarCamere; i++) {
                                    const payload2 = {
                                        NumeCamera: `Camera ${i + 1}`,
                                        locatie: locatieId,
                                        // Alte proprietăți ale camerei pe care dorești să le completezi
                                    };
                                    const ress = await makeRequest.post("/cameres", { data: payload2 });
                                    camere.push(ress.data);
                                }
                                console.log(camere);
                            } catch (error) {
                                toast.error(error.message, {
                                    hideProgressBar: true,
                                });
                            }
                        };
                        insertCamere();
                    }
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

    const { data, loading, error } = useFetch(
        `/locaties?filters[user][id][$eq]=${contLogat}`
    );


    return (
        <div>
            <div className="proprietati">
                <div>
                    <input type="text" name="Nume" value={Locatie.Nume} onChange={handleLocatieChange} placeholder="Nume" />
                    <input type="text" name="NrCamere" value={Locatie.NrCamere} onChange={handleLocatieChange} placeholder="NrCamere" />
                    <input type="text" name="Adresa" value={Locatie.Adresa} onChange={handleLocatieChange} placeholder="Adresa" />
                </div>
                <div className="md-2">
                <button className="btn btn-primary" onClick={insertLocatie}>Creare</button>
                </div>
                
                <div>
                    {error ? "Something went wrong!"
                        : loading ? "loading"
                            : data?.map((item) =>
                                <div key={item.id}> <CardProprietati item={item} /> </div>)}
                </div>
            </div>
        </div>
    )
}

export default Proprietati