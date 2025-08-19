import React, { useEffect, useState } from "react";
import "./plati.scss"
import CardPlati from "../../components/CardPlati/cardPlati";
import useFetch from "../../hooks/useFetch";
import axios from "axios";

const Plati = () => {

    const [userRol, setUserRol] = useState(null);
    const [userSef, setUserSef] = useState(null);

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
                    setUserRol(result.data.Rol);
                }
            } catch (error) {

            }
        };
        fetchData();
    }, []);



    const apiUrl = userRol === 'Angajat'
        ? `/platis?populate[0]=sarcina&populate[1]=sarcina.receive&populate[2]=sarcina.send&filters[sarcina][receive][id][$eq]=${contLogat}`
        : `/platis?populate[0]=sarcina&populate[1]=sarcina.receive&populate[2]=sarcina.send&filters[sarcina][send][id][$eq]=${contLogat}`;

    const { data, loading, error } = useFetch(apiUrl);



    //const { data, loading, error } = useFetch(`/platis?populate[0]=sarcina&populate[1]=sarcina.receive&populate[2]=sarcina.send&filters[sarcina][send][id][$eq]=${contLogat}`);



    return (
        <div className="plati">
            {userRol === 'Proprietar' && (
                <div className="row mt-3">
                    <div className="col-md-6">
                        <h2 className="text-center">Plati de facut</h2>
                        {error ? (
                            "Nu ai trimis sarcini"
                        ) : loading ? (
                            "loading"
                        ) : (
                            data?.map((item) => {
                                if (item.attributes?.Stare === "Trimis") {
                                    return (
                                        <CardPlati item={item} userRol={userRol} key={item.id} Stare="Trimis" />
                                    );
                                }
                                return null;
                            })
                        )}
                    </div>
                    <div className="col-md-6">
                        <h2 className="text-center">Plati trimise</h2>
                        {error ? (
                            "Nu ai sarcini acceptate"
                        ) : loading ? (
                            "loading"
                        ) : (
                            data?.map((item) => {
                                if (item.attributes?.Stare === "Platit") {
                                    return (
                                        <CardPlati item={item} userRol={userRol} key={item.id} Stare="Platit" />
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
                        <h2 className="text-center">Plati de incasat</h2>
                        {error ? (
                            "Nu ai primit sarcini"
                        ) : loading ? (
                            "loading"
                        ) : (
                            data?.map((item) => {
                                if (item.attributes?.Stare === "Trimis") {
                                    return (
                                        <CardPlati item={item} userRol={userRol} key={item.id} Stare="Trimis" />
                                    );
                                }
                                return null;
                            })
                        )}
                    </div>
                    <div className="col-md-6">
                        <h2 className="text-center">Plati primite</h2>
                        {error ? (
                            "Nu ai primit sarcini"
                        ) : loading ? (
                            "loading"
                        ) : (
                            data?.map((item) => {
                                if (item.attributes?.Stare === "Platit") {
                                    {console.log(item)}
                                    return (
                                        <CardPlati item={item} userRol={userRol} key={item.id} Stare="Platit" />
                                        
                                    );
                                }
                                return null;
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export default Plati