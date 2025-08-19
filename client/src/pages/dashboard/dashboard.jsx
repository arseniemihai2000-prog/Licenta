import React, { useEffect, useState } from "react";
import "./dashboard.scss"
import GraficeDash from "../../components/GraficeDash/graficeDash";
import axios from "axios";
import useFetch from "../../hooks/useFetch";
import Star from "../../components/stea/stea";
import { makeRequest } from "../../makeRequest";
import { toast } from "react-toastify";
import CardPlati from "../../components/CardPlati/cardPlati";
import CardSarcini from "../../components/CardSarcini/cardSarcini";




const Dashboard = () => {

  const token = localStorage.getItem('user');
  const parsedToken = token ? JSON.parse(token) : null;
  const contLogat = parsedToken?.userID;
  const jwt = parsedToken?.jwt;

  const [user, setUser] = useState(null);
  const [userRol, setUserRol] = useState(null);


  useEffect(() => {
    const fetchData = async () => {
      try {
        if (token) {
          let apiUrl;
          if (userRol === "Proprietar") {
            apiUrl = `http://localhost:1337/api/users?populate=sefs&filters[sefs]$contains=${contLogat}`;
          } else if (userRol === "Angajat") {
            apiUrl = `http://localhost:1337/api/users/me?populate=sefs`;
          }
          const result = await axios(
            apiUrl,
            {
              headers: {
                Authorization: `bearer ${jwt}`,
              },
            }
          );
          if (userRol === "Proprietar") {
            setUser(result.data);
          } else if (userRol === "Angajat") {
            setUser(result.data.sefs);
          }
        }
      } catch (error) {

      }
    };
    fetchData();
  }, [token, userRol]);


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



  let sarciniEfectuate = 0;

  let cheltuieliSaptamana = 0;
  let cheltuieliLunare = 0;
  let venituriTotale = 0;
  let dataFinalizare;

  const apiUrl = userRol === 'Proprietar'
    ? `/platis?populate=Stare&populate=sarcina&populate=sarcina.send&populate=sarcina.receive&filters[Stare][$eq}=Primit&filters[sarcina][send][id][$eq]=${contLogat}`
    : `/platis?populate=Stare&populate=sarcina&populate=sarcina.send&populate=sarcina.receive&filters[Stare][$eq}=Primit&filters[sarcina][receive][id][$eq]=${contLogat}`;


  const { data, loading, error } = useFetch(apiUrl);


  if (data && data.length > 0) {
    data?.map((item) => {
      venituriTotale += item?.attributes.Pret;
      sarciniEfectuate += 1;
      dataFinalizare = item?.attributes.updatedAt;
      const dataFinalizareISO = new Date(dataFinalizare).toISOString();

      const dataCurenta = new Date();
      const dataInapoi7Zile = new Date();
      const dataInapoi30Zile = new Date();

      dataInapoi7Zile.setDate(dataCurenta.getDate() - 7);
      dataInapoi30Zile.setDate(dataCurenta.getDate() - 30);

      const dataInapoi7ZileISO = dataInapoi7Zile.toISOString();
      const dataInapoi30ZileISO = dataInapoi30Zile.toISOString();

      if (dataFinalizareISO >= dataInapoi7ZileISO) {
        cheltuieliSaptamana += item?.attributes.Pret;
      }
      if (dataFinalizareISO >= dataInapoi30ZileISO) {
        cheltuieliLunare += item?.attributes.Pret;
      }
      return null;
    });


    //console.log(data);
  }






  const [userSarcini, setUserSarcini] = useState(null);

  useEffect(() => {
    const fetchData = async () => {

      try {
        if (token) {
          let apiUrl;
          if (userRol === "Proprietar") {
            apiUrl = `/sarcinis?populate=send&populate=receive&populate=locatie&filters[send][id][$eq]=${contLogat}`;
          } else if (userRol === "Angajat") {
            apiUrl = `/sarcinis?populate=send&populate=receive&populate=locatie&filters[receive][id][$eq]=${contLogat}`;
          }

          const res = await makeRequest.get(apiUrl);
          if (res) {
            setUserSarcini(res?.data.data);
          }
        }
      } catch (error) {

      }
    };
    fetchData();
  }, [contLogat, userRol, token]);

  // console.log("plati", data);
  //console.log("sarcini", userSarcini);




  return (
    <div className="dashboard">
      <div className="row">
        <div className="col-md-4">
          <div className="card mb-3">
            <div className="card-body">
              {userRol === 'Proprietar' && (
                <h5 className="card-title">Cheltuieli Totale</h5>
              )}
              {userRol === 'Angajat' && (
                <h5 className="card-titler">Venituri Totale</h5>
              )}
              <p className="card-text">{venituriTotale}</p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card mb-3">
            <div className="card-body">
            {userRol === 'Proprietar' && (
                <h5 className="card-title">Cheltuieli in ultima Saptamana</h5>
              )}
              {userRol === 'Angajat' && (
                <h5 className="card-titler">Venituri in ultima Saptamana</h5>
              )}
              <p className="card-text">{cheltuieliSaptamana}</p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card mb-3">
            <div className="card-body">
            {userRol === 'Proprietar' && (
                <h5 className="card-title">Cheltuieli in ultima Luna</h5>
              )}
              {userRol === 'Angajat' && (
                <h5 className="card-titler">Venituri in ultima Luna</h5>
              )}
              <p className="card-text">{cheltuieliLunare}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* <div className="col-md-4">
          {userRol === 'Proprietar' && (
            <h2 className="text-center">Angajati</h2>
          )}
          {userRol === 'Angajat' && (
            <h2 className="text-center">Colaboratori</h2>
          )}
          <div style={{ marginTop: "33px" }}>
            {user?.map((item) => {
              console.log(user);
              return <GraficeDash item={item} key={item.id} />;
            })}
          </div>
        </div> */}
        <div className="col-md-6">
          <h2 className="text-center">Ultimele 5 sarcini finalizate</h2>
          {userSarcini
            ?.filter(
              (item) =>
                (item.attributes?.stare === "Finalizat" ||
                  item.attributes?.stare === "PlataPrimita") &&
                new Date(item.attributes?.updatedAt) <= new Date() // Filtrarea după data curentă
            )
            .sort(
              (a, b) =>
                Math.abs(
                  new Date(a.attributes?.updatedAt) - new Date()
                ) -
                Math.abs(new Date(b.attributes?.updatedAt) - new Date()) // Sortarea după distanța la data curentă
            )
            .slice(0, 5) // Obține primele 5 sarcini
            .map((item) => (
              <CardSarcini item={item} userRol={userRol} key={item.id} />
            ))}
        </div>
        <div className="col-md-6">
          {userRol === 'Proprietar' && (
            <h2 className="text-center">Ultimele 5 plati trimise</h2>
          )}
          {userRol === 'Angajat' && (
            <h2 className="text-center">Ultimele 5 plati primite</h2>
          )}
          {error ? (
            "Nu ai primit plăți"
          ) : loading ? (
            "loading"
          ) : (
            data
              ?.filter((item) => item.attributes?.Stare === "Primit") // Filtrarea plăților cu stare "Primit"
              .sort(
                (a, b) =>
                  Math.abs(
                    new Date(a.attributes?.updatedAt) - new Date()
                  ) -
                  Math.abs(new Date(b.attributes?.updatedAt) - new Date()) // Sortarea după distanța la data curentă
              )
              .slice(0, 5) // Obține primele 5 plăți
              .map((item) => (
                <CardPlati item={item} userRol={userRol} key={item.id} Stare="Primit" />
              ))
          )}
        </div>
      </div>
    </div>

  );
};

export default Dashboard