import React, { useEffect } from "react";
import "./graficeDash.scss"
import Star from "../stea/stea";
import useFetch from "../../hooks/useFetch";

const GraficeDash = ({item}) => {

    const token = localStorage.getItem('user');
    const parsedToken = token ? JSON.parse(token) : null;
    const contLogat = parsedToken?.userID;
    const jwt = parsedToken?.jwt;

    let ratings;
    let average;
    let reviews;


    const { data, loading, error } = useFetch(`/ratings?populate=user&filters[user][id][$eq]=${item.id}`); 



        if (data) {
          ratings = data.map(item => item.attributes.rating);
          const sum = ratings.reduce((acc, curr) => acc + curr, 0);
          average = sum / ratings.length;
          reviews = ratings.length;
        }




    return (
        <div className="card shadow mb-4">
                    <div className="card-header py-2">
                        <h6 className="m-0 font-weight-bold">{item?.username}</h6>
                    </div>
                    <div className="card-body">
                        {item?.NrTelefon}
                        {item.Rol === "Angajat" && (
                        <Star average={average} reviews={reviews}/>
                        )}
                    </div>
                </div>
    )
}

export default GraficeDash